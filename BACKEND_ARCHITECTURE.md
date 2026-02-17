# Backend Architecture - TaskFlow

## Overview

TaskFlow backend is built with a modular, scalable architecture designed for real-time collaboration. This document explains the architecture, database design, WebSocket implementation, and concurrency handling.

## Folder Structure

```
server/
├── sockets/
│   └── board-room.ts          # WebSocket room management
├── services/
│   └── task-service.ts        # Business logic layer
├── middleware/
│   └── auth.ts                # Authentication middleware
├── lib/
│   └── db.ts                  # Database connection utility
└── socket.ts                  # Main WebSocket server

prisma/
├── schema.prisma              # Database schema
└── migrations/                # Migration files
```

## Database Schema

### Users Table
- Stores user information (email, name, password hash)
- Used for authentication and profile management
- Indexed on email for fast lookups

### Teams Table
- Represents workspaces/organizations
- Contains team metadata (name, slug, avatar)
- Slug is unique for URL-friendly team identification

### TeamMembers Table
- Join table connecting Users to Teams with roles
- Supports role-based access control (owner, admin, member)
- Composite unique index on (userId, teamId)

### Boards Table
- Represents kanban boards within teams
- Each board belongs to one team
- Indexed on teamId for efficient queries

### Lists Table
- Represents columns in a kanban board
- Includes position field for ordering
- Composite index on (boardId, position) for efficient sorting

### Tasks Table
- Represents cards/tasks in a list
- Includes priority, due date, and status fields
- Position field maintains order within a list
- Composite index on (listId, position) for drag-and-drop operations
- Foreign key to assignee (User)

### Comments Table
- Stores task comments for collaboration
- Links tasks to users with timestamps
- Indexed on taskId and userId for fast lookups

### Activities Table
- Audit trail for all user actions
- Stores action type and JSON details
- Composite index on (teamId, createdAt) for activity feeds

### Notifications Table
- User notifications for real-time updates
- Includes read/unread status
- Indexed on (userId, read) for efficient notification queries

## WebSocket Architecture

### Connection Flow

```
1. Client connects to WebSocket server
2. Client sends "join_board" message with boardId and userId
3. Server verifies user has access to board (via Prisma query)
4. Server creates/gets BoardRoom instance
5. User added to room's connected users
6. Presence update broadcast to all users in room
```

### Message Types

#### Client → Server

```typescript
// Join board
{
  type: "join_board",
  boardId: "...",
  userId: "..."
}

// Leave board
{
  type: "leave_board"
}

// Move task
{
  type: "task_move",
  data: {
    taskId: "...",
    sourceListId: "...",
    targetListId: "...",
    sourcePosition: 0,
    targetPosition: 1
  }
}

// Update task
{
  type: "task_update",
  data: {
    taskId: "...",
    updates: {
      title: "New Title",
      priority: "high"
    }
  }
}

// Ping (heartbeat)
{
  type: "ping"
}
```

#### Server → Client

```typescript
// Presence update
{
  type: "presence_update",
  users: [
    { id, userId, name, email, joinedAt },
    ...
  ]
}

// Task moved
{
  type: "task_moved",
  data: {
    taskId: "...",
    sourceListId: "...",
    targetListId: "...",
    ...
  }
}

// Task updated
{
  type: "task_updated",
  data: {
    taskId: "...",
    updates: { ... }
  }
}

// Error
{
  type: "error",
  message: "Error description"
}

// Pong (heartbeat response)
{
  type: "pong"
}
```

## Concurrency Handling

### Race Condition Prevention

The system uses multiple strategies to prevent race conditions:

#### 1. Database Transactions
All multi-step operations are wrapped in Prisma transactions:
```typescript
await prisma.$transaction(async (tx) => {
  // Multiple operations treated as atomic
  await tx.task.update(...);
  await tx.activity.create(...);
  // Either all succeed or all fail
});
```

#### 2. Update Queue
Each BoardRoom has a sequential update queue to prevent concurrent modifications:
```typescript
private updateQueue: Array<() => Promise<void>> = [];
private isProcessing = false;

private async processQueue() {
  if (this.isProcessing) return;
  this.isProcessing = true;
  
  while (this.updateQueue.length > 0) {
    const update = this.updateQueue.shift();
    await update();
  }
  
  this.isProcessing = false;
}
```

#### 3. Database Indexes
Strategic indexes prevent N+1 queries and improve transaction performance:
```prisma
@@index([listId])                    // Fast list lookups
@@index([boardId, position])         // Efficient position queries
@@index([teamId])                    // Team scope queries
@@index([createdAt])                 // Activity feed ordering
```

#### 4. Optimistic Locking (Future Enhancement)
Can be implemented using version fields:
```prisma
model Task {
  version Int @default(0)
}

// Update only if version matches
UPDATE tasks SET version = version + 1 
WHERE id = $1 AND version = $2
```

## Event Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ Client Application                                          │
└────────────────┬────────────────────────────────────────────┘
                 │ WebSocket Message
                 │ (JSON)
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ WebSocket Server (socket.ts)                                │
│ - Route message to handler                                  │
│ - Verify user has access                                    │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ BoardRoom Instance                                          │
│ - Queue update for processing                               │
│ - Maintain update order                                     │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ Database Transaction                                        │
│ - Update task position/data                                 │
│ - Log activity                                              │
│ - Atomic operation                                          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ Broadcast to All Users in Room                              │
│ - Send updated state                                        │
│ - Update presence if needed                                 │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ Client Applications (All Connected)                         │
│ - Receive real-time update                                  │
│ - Update local state                                        │
│ - Re-render UI                                              │
└─────────────────────────────────────────────────────────────┘
```

## Scaling Considerations

### Current Implementation (Single Server)
- Works well for teams up to ~1000 concurrent users
- All connections in-memory
- Database as single bottleneck

### Redis Adapter (Production Ready)
For scaling across multiple servers:

```typescript
// Pseudo-code for Redis adapter
class RedisAdapter {
  private redis: Redis;
  private pubsub: PubSub;

  async broadcastToRoom(roomId: string, message: any) {
    // Publish to Redis channel
    await this.pubsub.publish(`room:${roomId}`, message);
  }

  async handleCrossServerMessage(message: any) {
    // Handle messages from other servers
    this.boardRooms.get(message.roomId)?.broadcast(message);
  }
}
```

### Database Scaling
- Read replicas for activity feeds
- Connection pooling (PgBouncer)
- Composite indexes for frequent queries

## Performance Optimizations

### 1. Query Optimization
```typescript
// Use includes efficiently
const task = await prisma.task.findUnique({
  where: { id: taskId },
  include: {
    assignee: true,          // Load assignee
    comments: {
      include: { author: true },  // Nested include
      orderBy: { createdAt: 'desc' },
      take: 10                // Limit comments
    }
  }
});
```

### 2. Connection Pooling
Configure in DATABASE_URL:
```
postgresql://user:pass@host/db?schema=public&max_pool_size=20
```

### 3. Caching Strategy
- Cache board layouts in memory
- Cache user permissions
- Invalidate on updates via transactions

### 4. Batch Operations
```typescript
// Update many tasks efficiently
await prisma.task.updateMany({
  where: { listId: listId },
  data: { status: 'done' }
});
```

## Trade-offs

### 1. Real-Time vs Consistency
- **Choice**: Eventual consistency with transactions
- **Trade-off**: Users see updates immediately, but there's a small window where states could diverge
- **Mitigation**: Client-side optimistic updates + server validation

### 2. Memory vs Performance
- **Choice**: Keep board state in-memory for fast access
- **Trade-off**: Memory usage grows with active connections
- **Mitigation**: Auto-cleanup of empty rooms, connection limits

### 3. Simplicity vs Features
- **Choice**: Sequential update queue
- **Trade-off**: Cannot process updates in parallel (slightly slower for high concurrency)
- **Mitigation**: Sufficient for most use cases, can migrate to Redis Streams if needed

## Security Considerations

### 1. Access Control
```typescript
// Verify user has access to board
const hasMemberAccess = board.team.members.some(
  (m) => m.userId === userId
);
```

### 2. Input Validation
```typescript
const taskSchema = z.object({
  title: z.string().min(1).max(255),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  position: z.number().nonnegative()
});
```

### 3. Rate Limiting
```typescript
// Implement per-user rate limiting
const rateLimiter = new Map<string, number[]>();
```

### 4. Activity Audit Trail
All actions logged with user, timestamp, and details for compliance.

## Monitoring and Debugging

### Key Metrics
- Active connections per board
- Message throughput
- Database query times
- Error rate by type

### Logging Strategy
```typescript
console.log(`[BoardRoom ${boardId}] Task ${taskId} moved by ${userId}`);
console.error(`[WebSocket] Error handling message:`, error);
```

### Health Checks
```typescript
// Monitor board stats
wsServer.getBoardStats(boardId);
// Returns: { boardId, activeUsers, totalConnections, totalRooms }
```

## Future Enhancements

1. **Conflict Resolution** - Implement CRDT or OT for simultaneous edits
2. **Offline Support** - Queue local changes, sync when online
3. **Activity Streams** - Real-time activity feed with pagination
4. **Notifications** - Push notifications for important events
5. **Search** - Full-text search with Elasticsearch
6. **Analytics** - Board usage analytics and reporting
7. **File Attachments** - Support for file uploads to tasks
8. **Webhooks** - Outbound webhooks for integrations
