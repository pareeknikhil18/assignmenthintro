# Database Setup Guide - TaskFlow

## Prerequisites

- PostgreSQL 13+ installed
- `psql` command-line tool
- Node.js 18+
- Prisma CLI

## Local Development Setup

### 1. Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE taskflow;
CREATE USER taskflow_user WITH PASSWORD 'secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE taskflow TO taskflow_user;

# Exit psql
\q
```

### 2. Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env.local

# Update DATABASE_URL in .env.local
DATABASE_URL="postgresql://taskflow_user:secure_password_here@localhost:5432/taskflow"
```

### 3. Install Prisma Dependencies

```bash
npm install @prisma/client prisma
# or with pnpm
pnpm install @prisma/client prisma
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migrations

```bash
# Create initial schema
npx prisma migrate dev --name init

# This command will:
# - Create tables based on schema.prisma
# - Generate migration files in prisma/migrations/
# - Create .env.local with DATABASE_URL if not exists
```

### 6. Verify Setup

```bash
# Open Prisma Studio to inspect database
npx prisma studio

# This opens http://localhost:5555 where you can:
# - View all tables and records
# - Add/edit/delete data
# - Test queries
```

## Database Schema Overview

### Core Tables

```
users              # User accounts
├── id (PK)
├── email (UNIQUE)
├── name
├── password (hashed)
└── avatar (optional)

teams              # Workspaces/Organizations
├── id (PK)
├── name
├── slug (UNIQUE)
└── description

team_members       # Join table with roles
├── id (PK)
├── userId (FK)
├── teamId (FK)
└── role (owner|admin|member)

boards             # Kanban boards
├── id (PK)
├── teamId (FK)
├── name
└── description

lists              # Board columns
├── id (PK)
├── boardId (FK)
├── name
└── position

tasks              # Cards
├── id (PK)
├── listId (FK)
├── title
├── priority
├── assignedTo (FK to users)
└── position

comments           # Task comments
├── id (PK)
├── taskId (FK)
├── userId (FK)
└── content

activities         # Audit trail
├── id (PK)
├── teamId (FK)
├── userId (FK)
├── action
└── details (JSON)

notifications      # User notifications
├── id (PK)
├── userId (FK)
├── title
├── message
└── read (boolean)
```

## Key Indexes

```sql
-- Performance critical indexes

-- Task lookups by list
CREATE INDEX idx_tasks_list_id ON tasks(list_id);
CREATE INDEX idx_tasks_list_position ON tasks(list_id, position);

-- List ordering within board
CREATE INDEX idx_lists_board_position ON lists(board_id, position);

-- Team member queries
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE UNIQUE INDEX idx_team_members_unique ON team_members(user_id, team_id);

-- Activity feed
CREATE INDEX idx_activities_team_created ON activities(team_id, created_at DESC);

-- Notification queries
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);
```

## Seeding the Database

### Create Seed File

```bash
npx prisma db seed
```

### Example Seed Script (prisma/seed.ts)

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create test user
  const user = await prisma.user.create({
    data: {
      email: 'nikhil@gmail.com',
      name: 'Nikhil Vyas',
      password: 'hashed_password_here',
    },
  });

  // Create team
  const team = await prisma.team.create({
    data: {
      name: 'My First Team',
      slug: 'my-first-team',
      members: {
        create: {
          userId: user.id,
          role: 'owner',
        },
      },
    },
  });

  // Create board
  const board = await prisma.board.create({
    data: {
      teamId: team.id,
      name: 'Product Launch',
    },
  });

  // Create lists
  const todoList = await prisma.list.create({
    data: {
      boardId: board.id,
      name: 'To Do',
      position: 0,
    },
  });

  const inProgressList = await prisma.list.create({
    data: {
      boardId: board.id,
      name: 'In Progress',
      position: 1,
    },
  });

  // Create tasks
  await prisma.task.create({
    data: {
      listId: todoList.id,
      title: 'Design new landing page',
      description: 'Create mockups and designs',
      position: 0,
      priority: 'high',
      assignedTo: user.id,
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## Production Deployment

### Neon (Recommended - PostgreSQL as a Service)

1. Create account at https://neon.tech
2. Create a project and database
3. Copy connection string
4. Set `DATABASE_URL` environment variable

```bash
DATABASE_URL="postgresql://user:password@host.neon.tech/dbname"
```

5. Run migrations:
```bash
npx prisma migrate deploy
```

### AWS RDS PostgreSQL

1. Create RDS instance
2. Set security groups to allow inbound traffic
3. Get connection string

```bash
DATABASE_URL="postgresql://user:password@rds-host:5432/taskflow"
```

4. Run migrations:
```bash
npx prisma migrate deploy
```

### Vercel PostgreSQL (Coming Soon)

When available, use:
```bash
vercel postgres connect
```

## Backup and Restore

### Backup Database

```bash
# Create backup
pg_dump taskflow > backup_$(date +%Y%m%d_%H%M%S).sql

# Or with compression
pg_dump taskflow | gzip > backup_$(date +%Y%m%d_%H%M%S).sql.gz
```

### Restore Database

```bash
# From uncompressed backup
psql taskflow < backup_20240101_120000.sql

# From compressed backup
gunzip -c backup_20240101_120000.sql.gz | psql taskflow
```

## Database Maintenance

### Analyze Query Performance

```bash
# Enable query logging
SET log_statement = 'all';

# Analyze table
ANALYZE tasks;

# Check index usage
SELECT schemaname, tablename, indexname 
FROM pg_indexes 
WHERE schemaname NOT IN ('pg_catalog', 'information_schema');
```

### Vacuum and Analyze

```bash
# Regular maintenance
VACUUM ANALYZE;

# Full maintenance (locks table)
VACUUM FULL ANALYZE tasks;
```

### Check Database Size

```sql
-- Total database size
SELECT pg_size_pretty(pg_database_size('taskflow'));

-- Table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Index sizes
SELECT 
  tablename,
  indexname,
  pg_size_pretty(pg_relation_size(indexname)) AS size
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY pg_relation_size(indexname) DESC;
```

## Troubleshooting

### Connection Issues

```bash
# Test connection
psql "postgresql://user:password@host:5432/database"

# If fails, check:
# 1. PostgreSQL is running: systemctl status postgresql
# 2. Firewall allows port 5432
# 3. Credentials are correct
```

### Migration Issues

```bash
# Check migration status
npx prisma migrate status

# Reset database (careful! removes all data)
npx prisma migrate reset

# Manually mark migration as applied
npx prisma migrate resolve --rolled-back "20240101120000_init"
```

### Slow Queries

```bash
# Analyze query plan
EXPLAIN ANALYZE SELECT * FROM tasks WHERE list_id = 'xyz';

# If index needed:
CREATE INDEX idx_tasks_list_id ON tasks(list_id);
```

## Performance Tips

1. **Connection Pooling**: Use PgBouncer for production
   ```
   DATABASE_URL="postgresql://...?schema=public&max_pool_size=20"
   ```

2. **Index Strategy**: Index on frequently filtered columns
   - listId for task queries
   - boardId for board queries
   - userId for user queries

3. **Query Optimization**: Use Prisma includes carefully
   ```typescript
   // Bad - N+1 query
   const tasks = await prisma.task.findMany();
   for (const task of tasks) {
     const assignee = await prisma.user.findUnique(...);
   }

   // Good - Single query with includes
   const tasks = await prisma.task.findMany({
     include: { assignee: true }
   });
   ```

4. **Pagination**: For large datasets
   ```typescript
   const tasks = await prisma.task.findMany({
     skip: (page - 1) * pageSize,
     take: pageSize,
     orderBy: { createdAt: 'desc' }
   });
   ```

## Monitoring

### Useful Queries

```sql
-- Active connections
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

-- Long-running queries
SELECT query, query_start, now() - query_start AS duration 
FROM pg_stat_activity 
WHERE query NOT LIKE '%pg_stat_activity%' 
ORDER BY query_start DESC;

-- Cache hit ratio
SELECT 
  sum(heap_blks_read) as heap_read, 
  sum(heap_blks_hit) as heap_hit, 
  sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) as ratio 
FROM pg_statio_user_tables;
```

## Next Steps

1. ✅ Database created and configured
2. ✅ Schema applied via migrations
3. Next: Implement API routes that use Prisma
4. Next: Set up WebSocket handlers
5. Next: Create React components to consume APIs
