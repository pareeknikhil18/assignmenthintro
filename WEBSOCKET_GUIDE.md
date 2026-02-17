# WebSocket Implementation Guide - TaskFlow

## Overview

This guide explains how the real-time WebSocket system works and how to integrate it with your frontend.

## Architecture

The WebSocket system consists of three layers:

1. **WebSocket Server** (`server/socket.ts`) - Main connection handler
2. **Board Rooms** (`server/sockets/board-room.ts`) - Per-board state management
3. **Client Hook** (`hooks/use-realtime.ts`) - Frontend integration

## Connection Lifecycle

### 1. Client Connects

```typescript
// Client-side
const ws = new WebSocket('ws://localhost:3000/api/ws');

ws.onopen = () => {
  // Connection established
  console.log('Connected to WebSocket');
};
```

### 2. Join Board

```typescript
// Send join message
ws.send(JSON.stringify({
  type: 'join_board',
  boardId: 'board-123',
  userId: 'user-456'
}));
```

### 3. Server Processes

```
1. WebSocket Server receives message
2. Verifies user has access to board
3. Gets/creates BoardRoom instance
4. Adds user to room
5. Broadcasts presence update
```

### 4. Receive Presence Update

```typescript
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  
  if (message.type === 'presence_update') {
    // Update UI with active users
    const users = message.users;
  }
};
```

## Message Protocol

### Client → Server Messages

#### Join Board
```typescript
{
  type: 'join_board',
  boardId: string,
  userId: string
}
```

**Response**: `presence_update` message with all active users

#### Leave Board
```typescript
{
  type: 'leave_board'
}
```

**Response**: `presence_update` message (without leaving user)

#### Move Task
```typescript
{
  type: 'task_move',
  userId: string,
  data: {
    taskId: string,
    sourceListId: string,
    targetListId: string,
    sourcePosition: number,
    targetPosition: number
  }
}
```

**Response**: `task_moved` message broadcast to all users

#### Update Task
```typescript
{
  type: 'task_update',
  userId: string,
  data: {
    taskId: string,
    updates: {
      title?: string,
      description?: string,
      priority?: 'low' | 'medium' | 'high' | 'urgent',
      status?: string,
      dueDate?: ISO8601 | null,
      assignedTo?: string | null
    }
  }
}
```

**Response**: `task_updated` message broadcast to all users

#### Heartbeat
```typescript
{
  type: 'ping'
}
```

**Response**: `pong` message

### Server → Client Messages

#### Presence Update
```typescript
{
  type: 'presence_update',
  users: [
    {
      id: string,           // Connection ID
      userId: string,       // User ID
      name: string,
      email: string,
      joinedAt: ISO8601
    }
  ]
}
```

#### Task Moved
```typescript
{
  type: 'task_moved',
  data: {
    taskId: string,
    sourceListId: string,
    targetListId: string,
    sourcePosition: number,
    targetPosition: number,
    userId: string          // Who moved it
  }
}
```

#### Task Updated
```typescript
{
  type: 'task_updated',
  data: {
    taskId: string,
    updates: {
      // Only includes fields that changed
    }
  }
}
```

#### Error
```typescript
{
  type: 'error',
  message: string
}
```

#### Heartbeat Response
```typescript
{
  type: 'pong'
}
```

## Frontend Integration

### Using the useRealtime Hook

```typescript
import { useRealtime } from '@/hooks/use-realtime';

export function TaskBoard() {
  const {
    connected,
    activeUsers,
    error,
    joinBoard,
    leaveBoard,
    moveTask,
    updateTask
  } = useRealtime();

  useEffect(() => {
    // Join board when component mounts
    joinBoard('board-123', 'user-456');

    return () => {
      // Leave board when component unmounts
      leaveBoard();
    };
  }, []);

  const handleTaskDrop = (taskId, newListId, newPosition) => {
    moveTask({
      taskId,
      sourceListId: oldListId,
      targetListId: newListId,
      sourcePosition: oldPosition,
      targetPosition: newPosition
    });
  };

  const handleTaskEdit = (taskId, updates) => {
    updateTask(taskId, updates);
  };

  return (
    <div>
      <div>Active Users: {activeUsers.length}</div>
      {activeUsers.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
      {error && <div className="error">{error}</div>}
      {/* Task board UI */}
    </div>
  );
}
```

### Manual WebSocket Usage

```typescript
function MyComponent() {
  const [ws, setWs] = useState<WebSocket | null>(null);

  useEffect(() => {
    // Create connection
    const webSocket = new WebSocket(
      process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000/api/ws'
    );

    webSocket.onopen = () => {
      console.log('WebSocket connected');
      
      // Join board
      webSocket.send(JSON.stringify({
        type: 'join_board',
        boardId: 'board-123',
        userId: 'user-456'
      }));
    };

    webSocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case 'presence_update':
          console.log('Active users:', message.users);
          break;
        
        case 'task_moved':
          console.log('Task moved:', message.data);
          // Update UI
          break;
        
        case 'error':
          console.error('Server error:', message.message);
          break;
      }
    };

    webSocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    webSocket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWs(webSocket);

    return () => {
      webSocket.close();
    };
  }, []);

  const moveTask = (taskId, listId, position) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'task_move',
        userId: 'user-456',
        data: {
          taskId,
          sourceListId: 'old-list',
          targetListId: listId,
          sourcePosition: 0,
          targetPosition: position
        }
      }));
    }
  };

  return (
    <button onClick={() => moveTask('task-1', 'list-2', 0)}>
      Move Task
    </button>
  );
}
```

## Concurrency Handling

### Update Queue Strategy

All updates to a board are queued and processed sequentially to prevent race conditions:

```
┌─────────────────────┐
│ User A: Task Move   │ → Queue
└─────────────────────┘
         ↓
┌─────────────────────┐
│ Update Queue        │
│ 1. Task Move (A)    │ → Processing
│ 2. Task Update (B)  │
└─────────────────────┘
         ↓
┌─────────────────────┐
│ Database            │
│ Transaction 1 OK    │ → Broadcast to A & B
└─────────────────────┘
         ↓
┌─────────────────────┐
│ Update Queue        │
│ 1. Task Move (A) ✓  │ → Processing
│ 2. Task Update (B)  │ → Current
└─────────────────────┘
         ↓
┌─────────────────────┐
│ Database            │
│ Transaction 2 OK    │ → Broadcast to A & B
└─────────────────────┘
```

### Optimistic Updates

For better UX, update UI immediately, then sync with server:

```typescript
// Client
const [tasks, setTasks] = useState([]);

const moveTask = async (taskId, newListId, newPosition) => {
  // 1. Optimistic update
  setTasks(prevTasks => {
    const updated = [...prevTasks];
    const taskIndex = updated.findIndex(t => t.id === taskId);
    if (taskIndex >= 0) {
      updated[taskIndex] = {
        ...updated[taskIndex],
        listId: newListId,
        position: newPosition
      };
    }
    return updated;
  });

  // 2. Send to server
  ws.send(JSON.stringify({
    type: 'task_move',
    data: { taskId, targetListId: newListId, targetPosition: newPosition }
  }));

  // 3. If error, revert
  // (handled by error message from server)
};
```

### Conflict Resolution

If two users try to move the same task:

```
User A: Move Task 1 from List A to List B
  → Queue entry 1: Task Move (User A)
  → Processing...
  → Task 1 now in List B at position 0

User B: Move Task 1 from List B to List C
  → Queue entry 2: Task Move (User B)
  → Waiting...
  → Task 1 in List B so move to List C succeeds
  → Final result: Task 1 in List C
```

Both operations succeed because they're processed sequentially.

## Error Handling

### Connection Errors

```typescript
// Auto-reconnect with exponential backoff
function createWebSocket(url: string, maxRetries = 5) {
  let retries = 0;
  
  function connect() {
    const ws = new WebSocket(url);
    
    ws.onerror = () => {
      if (retries < maxRetries) {
        const delay = Math.pow(2, retries) * 1000;
        retries++;
        setTimeout(connect, delay);
      }
    };
    
    return ws;
  }
  
  return connect();
}
```

### Message Validation

```typescript
// Validate message format
function validateMessage(message: any) {
  if (!message.type) {
    throw new Error('Message missing type field');
  }

  switch (message.type) {
    case 'join_board':
      if (!message.boardId || !message.userId) {
        throw new Error('Missing required fields');
      }
      break;
    // ... other validations
  }
}
```

### Server Error Recovery

```typescript
// Handle server errors and retry
function handleTaskMove(taskId, listId, position) {
  ws.send(JSON.stringify({
    type: 'task_move',
    data: { taskId, targetListId: listId, targetPosition: position }
  }));

  // Set timeout to detect no response
  const timeout = setTimeout(() => {
    console.warn('Task move timed out, retrying...');
    handleTaskMove(taskId, listId, position); // Retry
  }, 5000);

  // Clear timeout when response received
  ws.onmessage = (event) => {
    clearTimeout(timeout);
    // Handle message
  };
}
```

## Performance Optimization

### 1. Message Batching

Instead of sending each update individually:

```typescript
// Batch multiple updates
const updates = [];

// Collect updates
updates.push({ type: 'task_move', data: {...} });
updates.push({ type: 'task_update', data: {...} });

// Send batch
ws.send(JSON.stringify({
  type: 'batch',
  messages: updates
}));
```

### 2. Debouncing Updates

For frequent updates like drag operations:

```typescript
import { debounce } from 'lodash';

const debouncedTaskMove = debounce((taskId, listId, position) => {
  moveTask(taskId, listId, position);
}, 300);

// In drag handler
onDragEnd = (result) => {
  debouncedTaskMove(
    result.draggableId,
    result.destination.droppableId,
    result.destination.index
  );
};
```

### 3. Throttling Presence Updates

Don't broadcast presence on every keystroke:

```typescript
// In BoardRoom
private presenceUpdateThrottle = 0;

private broadcastPresenceUpdate() {
  const now = Date.now();
  if (now - this.presenceUpdateThrottle < 1000) {
    return; // Skip if less than 1 second since last update
  }
  
  this.presenceUpdateThrottle = now;
  // Broadcast...
}
```

## Monitoring

### Server Metrics

```typescript
// In socket.ts
app.get('/api/ws/stats', (req, res) => {
  const stats = {
    activeConnections: wsServer.connections.size,
    activeBoardRooms: wsServer.boardRooms.size,
    totalMessagesProcessed: wsServer.messageCount,
    uptime: process.uptime()
  };
  res.json(stats);
});
```

### Client Debugging

```typescript
function enableWebSocketDebug() {
  const originalSend = WebSocket.prototype.send;
  
  WebSocket.prototype.send = function(data) {
    console.log('[WS] Sending:', data);
    originalSend.call(this, data);
  };

  // Monitor messages
  ws.onmessage = (event) => {
    console.log('[WS] Received:', event.data);
  };
}
```

## Testing

### Unit Tests

```typescript
// server/sockets/__tests__/board-room.test.ts
import { BoardRoom } from '../board-room';

describe('BoardRoom', () => {
  it('should handle task move with reordering', async () => {
    const room = new BoardRoom('board-1', mockPrisma);
    
    await room.addUser('conn-1', 'user-1', mockSocket);
    await room.handleTaskMove({
      taskId: 'task-1',
      sourceListId: 'list-1',
      targetListId: 'list-2',
      sourcePosition: 0,
      targetPosition: 1,
      userId: 'user-1'
    });

    expect(mockPrisma.task.update).toHaveBeenCalled();
  });
});
```

### Integration Tests

```typescript
// __tests__/websocket.integration.test.ts
describe('WebSocket Integration', () => {
  it('should sync task move between two clients', async () => {
    const client1 = new WebSocketClient('ws://localhost:3000/api/ws');
    const client2 = new WebSocketClient('ws://localhost:3000/api/ws');

    await client1.joinBoard('board-1', 'user-1');
    await client2.joinBoard('board-1', 'user-2');

    client1.moveTask('task-1', 'list-2', 0);

    // Both should receive update
    const update1 = await client1.waitForMessage('task_moved');
    const update2 = await client2.waitForMessage('task_moved');

    expect(update1).toEqual(update2);
  });
});
```

## Deployment

### Environment Variables

```bash
# Production
NEXT_PUBLIC_WS_URL=wss://taskflow.com/api/ws  # WSS for HTTPS
WS_PORT=3000
NODE_ENV=production
```

### HTTPS/WSS

For production, use WSS (WebSocket Secure):

```typescript
// With SSL certificate
const server = https.createServer({
  cert: fs.readFileSync('/path/to/cert.pem'),
  key: fs.readFileSync('/path/to/key.pem')
});

// WebSocket with WSS
const wss = new WebSocket.Server({ server });
```

### Load Balancing

For multiple servers, use Redis adapter:

```typescript
// server/adapters/redis-adapter.ts
export class RedisAdapter {
  private redis: Redis;

  async broadcastToRoom(boardId: string, message: any) {
    // Publish to all servers via Redis
    await this.redis.publish(`board:${boardId}`, JSON.stringify(message));
  }
}
```

## Troubleshooting

### Connection Issues

```
Problem: WebSocket connection fails
Solution:
1. Check WS_URL environment variable
2. Verify server is running
3. Check firewall/CORS settings
4. Look for errors in console
```

### Message Not Received

```
Problem: Client sends message but no response
Solution:
1. Check message format (console.log)
2. Verify user has access to board
3. Check server logs for errors
4. Ensure connection is open (ws.readyState === WebSocket.OPEN)
```

### Duplicate Messages

```
Problem: Receiving duplicate task_moved events
Solution:
1. Check for duplicate send calls
2. Verify connection is not re-established
3. Check batch processing logic
```

## Best Practices

1. **Always validate messages** on both client and server
2. **Handle disconnections** gracefully with reconnect logic
3. **Use optimistic updates** for perceived responsiveness
4. **Batch updates** for high-frequency operations
5. **Log important events** for debugging
6. **Monitor memory usage** for active connections
7. **Set connection timeouts** to detect dead connections
8. **Use compression** for large messages in production
