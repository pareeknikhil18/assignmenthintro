# Deployment and Scaling Guide - TaskFlow

## Overview

This guide covers deploying TaskFlow to production and scaling strategies for high-load scenarios.

## Pre-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrated and tested
- [ ] SSL certificates ready
- [ ] API keys secured
- [ ] Monitoring setup
- [ ] Backup strategy defined
- [ ] Load testing completed
- [ ] Security audit passed

## Single-Server Deployment

### 1. Vercel + Neon PostgreSQL (Recommended for Startups)

**Benefits:**
- Zero server management
- Automatic scaling
- Built-in CI/CD
- Pay-as-you-go pricing

**Steps:**

```bash
# 1. Create Neon database
# Go to neon.tech and create a project

# 2. Get connection string from Neon
# Copy DATABASE_URL

# 3. Deploy to Vercel
npm run build
vercel deploy --prod

# 4. Set environment variables in Vercel dashboard
# - DATABASE_URL (from Neon)
# - JWT_SECRET
# - Other API keys

# 5. Run migrations
vercel env pull
npx prisma migrate deploy
```

**Scaling limits:** ~1,000 concurrent users

### 2. AWS EC2 + RDS PostgreSQL

**Setup:**

```bash
# 1. Launch EC2 instance
# - Type: t3.medium or higher
# - OS: Ubuntu 22.04
# - Storage: 100GB SSD

# 2. Connect via SSH
ssh -i your-key.pem ubuntu@your-instance.com

# 3. Install dependencies
sudo apt update
sudo apt install -y node.js npm postgresql-client

# 4. Clone repository
git clone https://github.com/your-org/taskflow.git
cd taskflow

# 5. Install dependencies
npm install

# 6. Create .env.production
cat > .env.production << EOF
DATABASE_URL="postgresql://user:pass@rds-host:5432/taskflow"
JWT_SECRET="your-secret"
NODE_ENV=production
NEXT_PUBLIC_WS_URL=wss://taskflow.com/api/ws
EOF

# 7. Build
npm run build

# 8. Run with PM2
npm install -g pm2
pm2 start "npm start" --name "taskflow"
pm2 startup
pm2 save

# 9. Setup Nginx reverse proxy
sudo apt install -y nginx
# Configure /etc/nginx/sites-available/taskflow
sudo systemctl enable nginx
sudo systemctl start nginx
```

**Nginx Configuration:**

```nginx
upstream taskflow_app {
  server 127.0.0.1:3000;
}

# WebSocket upgrade
map $http_upgrade $connection_upgrade {
  default upgrade;
  '' close;
}

server {
  listen 443 ssl http2;
  server_name taskflow.com;

  ssl_certificate /etc/letsencrypt/live/taskflow.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/taskflow.com/privkey.pem;

  client_max_body_size 10M;

  location / {
    proxy_pass http://taskflow_app;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location /api/ws {
    proxy_pass http://taskflow_app;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_buffering off;
  }
}

server {
  listen 80;
  server_name taskflow.com;
  return 301 https://$server_name$request_uri;
}
```

**Scaling limits:** ~10,000 concurrent users (with t3.xlarge)

### 3. Railway or Render (Simple Alternative)

```bash
# 1. Deploy to Railway
railway login
railway init
railway up --detach

# 2. Or deploy to Render
# Connect GitHub repo in Render dashboard
# Set environment variables
# Deploy
```

## Multi-Server Deployment (Horizontal Scaling)

For handling 10k+ concurrent users, use multiple servers with load balancing.

### Architecture

```
                    ┌─────────────────┐
                    │  Load Balancer  │
                    │  (Nginx/HAProxy)│
                    └────────┬────────┘
                             │
            ┌────────────────┼────────────────┐
            │                │                │
       ┌────▼────┐      ┌────▼────┐      ┌────▼────┐
       │Server 1 │      │Server 2 │      │Server 3 │
       │(App)    │      │(App)    │      │(App)    │
       └────┬────┘      └────┬────┘      └────┬────┘
            │                │                │
            └────────────────┼────────────────┘
                             │
                    ┌────────▼────────┐
                    │ Redis Adapter   │
                    │ (Message Bus)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │PostgreSQL (RDS) │
                    │ (Shared DB)     │
                    └─────────────────┘
```

### Redis Adapter Setup

```typescript
// server/adapters/redis-adapter.ts
import { Redis } from 'ioredis';

export class RedisAdapter {
  private redis: Redis;
  private subscriber: Redis;
  private boardRooms: Map<string, BoardRoom>;

  constructor(boardRooms: Map<string, BoardRoom>) {
    this.redis = new Redis(process.env.REDIS_URL);
    this.subscriber = new Redis(process.env.REDIS_URL);
    this.boardRooms = boardRooms;
  }

  async initialize() {
    // Subscribe to board update channels
    await this.subscriber.psubscribe('board:*', (err) => {
      if (err) console.error('Subscription error:', err);
    });

    this.subscriber.on('message', (channel, message) => {
      const boardId = channel.replace('board:', '');
      const room = this.boardRooms.get(boardId);
      
      if (room) {
        room.broadcast(JSON.parse(message));
      }
    });
  }

  async broadcastToRoom(boardId: string, message: any) {
    // Publish to all servers
    await this.redis.publish(
      `board:${boardId}`,
      JSON.stringify(message)
    );
  }
}
```

### Docker Setup

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy app
COPY . .

# Build
RUN npm run build

# Start
CMD ["npm", "start"]

EXPOSE 3000
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  app1:
    build: .
    ports:
      - "3001:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres:5432/taskflow
      - REDIS_URL=redis://redis:6379
      - NODE_ENV=production
    depends_on:
      - postgres
      - redis

  app2:
    build: .
    ports:
      - "3002:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres:5432/taskflow
      - REDIS_URL=redis://redis:6379
      - NODE_ENV=production
    depends_on:
      - postgres
      - redis

  nginx:
    image: nginx:latest
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app1
      - app2

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=taskflow
      - POSTGRES_USER=taskflow_user
      - POSTGRES_PASSWORD=secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Kubernetes Deployment

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskflow-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: taskflow
  template:
    metadata:
      labels:
        app: taskflow
    spec:
      containers:
      - name: app
        image: your-registry/taskflow:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: taskflow-secrets
              key: database-url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: taskflow-secrets
              key: redis-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: taskflow-service
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: taskflow
```

## Database Scaling

### Read Replicas

```sql
-- AWS RDS: Create read replica
aws rds create-db-instance-read-replica \
  --db-instance-identifier taskflow-read-1 \
  --source-db-instance-identifier taskflow

-- Connection string for read operations
DATABASE_URL_READ="postgresql://user:pass@read-replica.rds.amazonaws.com:5432/taskflow"
```

### Connection Pooling

Use PgBouncer for efficient connection management:

```ini
# pgbouncer.ini
[databases]
taskflow = host=rds-host dbname=taskflow user=taskflow_user password=secure

[pgbouncer]
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
min_pool_size = 10
reserve_pool_size = 5
```

### Query Optimization

```typescript
// Use database indexes effectively
const optimizedQuery = await prisma.task.findMany({
  where: { listId },
  orderBy: { position: 'asc' },
  include: {
    assignee: true,
    comments: {
      take: 5,  // Limit related data
      orderBy: { createdAt: 'desc' }
    }
  }
});
```

## Monitoring and Logging

### Application Performance

```typescript
// Middleware to track response times
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
});
```

### Error Tracking with Sentry

```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

// Attach error handler
app.use(Sentry.Handlers.errorHandler());
```

### Metrics with StatsD

```typescript
// Track WebSocket connections
const StatsD = require('node-statsd');
const client = new StatsD();

class WebSocketServer {
  handleConnection() {
    client.gauge('websocket.connections', this.connections.size);
  }

  handleDisconnect() {
    client.gauge('websocket.connections', this.connections.size);
  }
}
```

### Logging

```typescript
// Winston logger
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

## Performance Optimization

### Caching Strategy

```typescript
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

// Cache board data
async function getBoard(boardId) {
  const cached = cache.get(`board:${boardId}`);
  if (cached) return cached;

  const board = await prisma.board.findUnique({ where: { id: boardId } });
  cache.set(`board:${boardId}`, board);
  return board;
}

// Invalidate on update
async function updateBoard(boardId, data) {
  const updated = await prisma.board.update({ where: { id: boardId }, data });
  cache.del(`board:${boardId}`);
  return updated;
}
```

### CDN for Static Assets

```typescript
// Serve static files from CDN
app.use((req, res, next) => {
  if (req.path.startsWith('/static/')) {
    res.set('Cache-Control', 'public, max-age=31536000');
  }
  next();
});
```

### Request Compression

```typescript
import compression from 'compression';

app.use(compression());
```

## Security Hardening

### HTTPS/TLS

```bash
# Get free SSL certificate from Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d taskflow.com
```

### Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### Environment Variables

Never commit `.env.production`. Use:
- Vercel: Environment Variables dashboard
- AWS: Secrets Manager
- Kubernetes: Secrets

## Backup and Disaster Recovery

### Automated Backups

```bash
# Daily backup to S3
#!/bin/bash
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL | gzip > /tmp/backup_$TIMESTAMP.sql.gz
aws s3 cp /tmp/backup_$TIMESTAMP.sql.gz s3://taskflow-backups/
rm /tmp/backup_$TIMESTAMP.sql.gz
```

### Disaster Recovery Plan

1. **RTO** (Recovery Time Objective): 1 hour
2. **RPO** (Recovery Point Objective): 6 hours
3. **Process**:
   - Restore database from latest backup
   - Redeploy application
   - Verify data integrity

## Load Testing

```bash
# Using Apache Bench
ab -n 10000 -c 100 http://localhost:3000/api/tasks

# Using k6
import http from 'k6/http';
import { check } from 'k6';

export let options = {
  stages: [
    { duration: '5m', target: 100 },
    { duration: '10m', target: 100 },
    { duration: '5m', target: 0 },
  ],
};

export default function () {
  let res = http.get('http://localhost:3000/api/tasks');
  check(res, { 'status is 200': (r) => r.status === 200 });
}
```

## Troubleshooting

### High Memory Usage

```bash
# Check Node process memory
ps aux | grep node

# Analyze heap dump
node --inspect app.js
# Use Chrome DevTools to profile
```

### Database Connection Issues

```bash
# Check connection limit
SELECT count(*) FROM pg_stat_activity;

# Increase if needed
ALTER SYSTEM SET max_connections = 200;
```

### WebSocket Timeout Issues

Increase timeout in reverse proxy:

```nginx
proxy_read_timeout 86400;
proxy_send_timeout 86400;
```

## Cost Optimization

### Strategies

1. **Database**: Use RDS reserved instances (40% savings)
2. **Compute**: Use spot instances (70% savings)
3. **Storage**: Archive old data to S3
4. **Bandwidth**: Use CloudFront CDN
5. **Monitoring**: Use CloudWatch instead of third-party tools

### Estimated Monthly Costs (1000 active users)

| Component | Cost |
|-----------|------|
| App Servers (3x t3.medium) | $90 |
| RDS PostgreSQL | $150 |
| Redis (cache) | $50 |
| Bandwidth | $30 |
| **Total** | **$320/month** |

## Checklist for Production

- [ ] HTTPS/SSL configured
- [ ] Database backups automated
- [ ] Monitoring alerts setup
- [ ] Error tracking enabled
- [ ] Performance metrics tracked
- [ ] Rate limiting configured
- [ ] Secrets securely stored
- [ ] Load balancer setup
- [ ] Auto-scaling configured
- [ ] Disaster recovery tested
