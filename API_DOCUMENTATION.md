# API Documentation - TaskFlow

## Base URL

```
Development: http://localhost:3000/api
Production: https://taskflow.com/api
```

## Authentication

All endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

All API responses follow this format:

### Success Response (200, 201)
```json
{
  "success": true,
  "data": { /* actual data */ },
  "timestamp": "2024-02-17T12:00:00Z"
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  },
  "timestamp": "2024-02-17T12:00:00Z"
}
```

## Endpoints

### Tasks

#### Get Task Details
```
GET /tasks/:taskId
```

**Parameters:**
- `taskId` (path) - Task ID

**Response:**
```json
{
  "id": "task-123",
  "title": "Design landing page",
  "description": "Create mockups for new landing page",
  "listId": "list-456",
  "priority": "high",
  "status": "in_progress",
  "assignedTo": "user-789",
  "dueDate": "2024-03-01T00:00:00Z",
  "position": 0,
  "createdAt": "2024-02-17T10:00:00Z",
  "updatedAt": "2024-02-17T11:00:00Z",
  "assignee": {
    "id": "user-789",
    "name": "Nikhil Vyas",
    "email": "nikhil@gmail.com"
  },
  "comments": [
    {
      "id": "comment-1",
      "content": "Please add more details",
      "author": {
        "id": "user-790",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdAt": "2024-02-17T10:30:00Z"
    }
  ]
}
```

#### Create Task
```
POST /tasks
```

**Request Body:**
```json
{
  "listId": "list-456",
  "title": "Design landing page",
  "description": "Create mockups for new landing page",
  "priority": "high",
  "assignedTo": "user-789",
  "dueDate": "2024-03-01T00:00:00Z",
  "position": 0
}
```

**Validation:**
- `title` - Required, max 255 characters
- `listId` - Required, must exist
- `priority` - Optional, must be "low", "medium", "high", or "urgent"
- `assignedTo` - Optional, must be valid user ID
- `position` - Optional, default 0
- `dueDate` - Optional, must be valid ISO8601 date

**Response:** Created task object (201)

#### Update Task
```
PUT /tasks/:taskId
```

**Request Body:**
```json
{
  "title": "Updated title",
  "priority": "medium",
  "status": "done",
  "assignedTo": "user-790"
}
```

**Updateable Fields:**
- `title`
- `description`
- `priority`
- `status`
- `assignedTo`
- `dueDate`

**Response:** Updated task object (200)

#### Delete Task
```
DELETE /tasks/:taskId
```

**Response:**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

#### Get Tasks by List
```
GET /lists/:listId/tasks
```

**Query Parameters:**
- `status` - Filter by status (optional)
- `priority` - Filter by priority (optional)
- `assignedTo` - Filter by assignee (optional)
- `sort` - Sort by field: "position", "createdAt", "dueDate" (default: "position")
- `order` - "asc" or "desc" (default: "asc")

**Response:**
```json
{
  "data": [
    { /* task objects */ }
  ],
  "total": 10,
  "page": 1,
  "pageSize": 20
}
```

#### Move Task
```
POST /tasks/:taskId/move
```

**Request Body:**
```json
{
  "targetListId": "list-789",
  "targetPosition": 2
}
```

**Response:** Updated task object with new listId and position (200)

#### Search Tasks
```
GET /tasks/search
```

**Query Parameters:**
- `q` - Search query (required)
- `limit` - Max results (default: 10)

**Response:**
```json
{
  "data": [
    { /* task objects matching search */ }
  ],
  "total": 5
}
```

#### Add Comment to Task
```
POST /tasks/:taskId/comments
```

**Request Body:**
```json
{
  "content": "Great progress! Please ensure to test thoroughly."
}
```

**Validation:**
- `content` - Required, 1-1000 characters

**Response:**
```json
{
  "id": "comment-123",
  "taskId": "task-123",
  "content": "Great progress! Please ensure to test thoroughly.",
  "author": {
    "id": "user-456",
    "name": "Nikhil Vyas",
    "email": "nikhil@gmail.com"
  },
  "createdAt": "2024-02-17T12:00:00Z"
}
```

#### Assign Task
```
POST /tasks/:taskId/assign
```

**Request Body:**
```json
{
  "userId": "user-789"
}
```

**Response:** Updated task with new assignee (200)

### Boards

#### Get Board
```
GET /boards/:boardId
```

**Response:**
```json
{
  "id": "board-123",
  "name": "Product Launch",
  "description": "Main board for product launch",
  "teamId": "team-456",
  "createdAt": "2024-02-01T00:00:00Z",
  "lists": [
    {
      "id": "list-1",
      "name": "To Do",
      "position": 0,
      "tasks": [
        { /* task objects */ }
      ]
    }
  ]
}
```

#### Create Board
```
POST /boards
```

**Request Body:**
```json
{
  "teamId": "team-456",
  "name": "Product Launch",
  "description": "Main board for product launch"
}
```

**Response:** Created board object (201)

#### Update Board
```
PUT /boards/:boardId
```

**Request Body:**
```json
{
  "name": "Updated name",
  "description": "Updated description"
}
```

**Response:** Updated board object (200)

#### Delete Board
```
DELETE /boards/:boardId
```

**Response:** Success message (200)

### Teams

#### Get Team
```
GET /teams/:teamId
```

**Response:**
```json
{
  "id": "team-456",
  "name": "My Team",
  "slug": "my-team",
  "description": "Team description",
  "members": [
    {
      "id": "member-1",
      "userId": "user-789",
      "role": "owner",
      "joinedAt": "2024-02-01T00:00:00Z",
      "user": {
        "id": "user-789",
        "name": "Nikhil Vyas",
        "email": "nikhil@gmail.com"
      }
    }
  ]
}
```

#### Create Team
```
POST /teams
```

**Request Body:**
```json
{
  "name": "My Team",
  "description": "Team description"
}
```

**Response:** Created team object (201)

#### Update Team
```
PUT /teams/:teamId
```

**Request Body:**
```json
{
  "name": "Updated name",
  "description": "Updated description"
}
```

**Response:** Updated team object (200)

#### Add Team Member
```
POST /teams/:teamId/members
```

**Request Body:**
```json
{
  "userId": "user-789",
  "role": "member"
}
```

**Roles:** "owner", "admin", "member"

**Response:** Created team member object (201)

#### Remove Team Member
```
DELETE /teams/:teamId/members/:userId
```

**Response:** Success message (200)

#### Update Team Member Role
```
PUT /teams/:teamId/members/:userId
```

**Request Body:**
```json
{
  "role": "admin"
}
```

**Response:** Updated team member object (200)

### Activity

#### Get Activity Feed
```
GET /teams/:teamId/activity
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 20)
- `filter` - Filter by action type (optional)

**Response:**
```json
{
  "data": [
    {
      "id": "activity-1",
      "action": "task_moved",
      "user": {
        "id": "user-789",
        "name": "Nikhil Vyas"
      },
      "task": {
        "id": "task-123",
        "title": "Design landing page"
      },
      "details": {
        "sourceListId": "list-1",
        "targetListId": "list-2"
      },
      "createdAt": "2024-02-17T12:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "pageSize": 20
}
```

### Notifications

#### Get Notifications
```
GET /notifications
```

**Query Parameters:**
- `unread` - Show only unread (boolean, optional)
- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 20)

**Response:**
```json
{
  "data": [
    {
      "id": "notif-1",
      "title": "Task Assigned",
      "message": "A task has been assigned to you",
      "type": "task_assigned",
      "read": false,
      "createdAt": "2024-02-17T12:00:00Z"
    }
  ],
  "total": 5,
  "unreadCount": 3
}
```

#### Mark Notification as Read
```
PUT /notifications/:notificationId/read
```

**Response:** Updated notification object (200)

#### Mark All as Read
```
PUT /notifications/read-all
```

**Response:** Success message (200)

## Error Codes

| Code | HTTP | Message |
|------|------|---------|
| `UNAUTHORIZED` | 401 | Missing or invalid authentication token |
| `FORBIDDEN` | 403 | User doesn't have permission for this action |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid request parameters |
| `CONFLICT` | 409 | Resource already exists or operation conflicts |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Internal server error |

## Rate Limiting

Rate limits are applied per user:

- **General endpoints**: 100 requests per minute
- **Search endpoints**: 30 requests per minute
- **WebSocket**: 1000 messages per minute

Response headers include:
- `X-RateLimit-Limit`: Max requests allowed
- `X-RateLimit-Remaining`: Requests remaining
- `X-RateLimit-Reset`: Unix timestamp when limit resets

## Pagination

Endpoints that return lists support pagination:

```
GET /endpoint?page=1&pageSize=20
```

Response includes:
- `data`: Array of items
- `total`: Total count of items
- `page`: Current page
- `pageSize`: Items per page
- `totalPages`: Total number of pages

## Filtering

Example with multiple filters:

```
GET /tasks?status=in_progress&priority=high&assignedTo=user-789
```

## Sorting

```
GET /tasks?sort=-createdAt
```

Use `-` prefix for descending order, no prefix for ascending.

## Webhooks

Setup webhooks to receive real-time notifications:

```
POST /webhooks
```

**Request Body:**
```json
{
  "url": "https://your-domain.com/webhook",
  "events": ["task_created", "task_updated", "task_deleted"],
  "secret": "your-webhook-secret"
}
```

**Webhook Payload:**
```json
{
  "event": "task_updated",
  "timestamp": "2024-02-17T12:00:00Z",
  "signature": "sha256-hash",
  "data": {
    "task": { /* task object */ }
  }
}
```

## Rate Limit Recovery

If rate limited, retry with exponential backoff:

```javascript
async function makeRequest(url, options = {}, retries = 0) {
  const response = await fetch(url, options);
  
  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    const delay = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, retries) * 1000;
    
    if (retries < 3) {
      await new Promise(r => setTimeout(r, delay));
      return makeRequest(url, options, retries + 1);
    }
  }
  
  return response;
}
```

## SDK/Client Libraries

### JavaScript/TypeScript

```typescript
import { TaskFlowClient } from '@taskflow/sdk';

const client = new TaskFlowClient({
  baseURL: 'https://taskflow.com/api',
  token: 'your-jwt-token'
});

// Get task
const task = await client.tasks.get('task-123');

// Update task
await client.tasks.update('task-123', {
  status: 'done',
  priority: 'high'
});

// Real-time updates
client.onTaskUpdated((task) => {
  console.log('Task updated:', task);
});
```

## Testing

### Using cURL

```bash
# Get task
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/tasks/task-123

# Create task
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "listId": "list-456",
    "title": "New task"
  }'

# Update task
curl -X PUT http://localhost:3000/api/tasks/task-123 \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

### Using Postman

1. Set up environment variable: `token` = your JWT token
2. Add Authorization header: `Bearer {{token}}`
3. Import collection from `./postman-collection.json`

### Using TypeScript Tests

```typescript
describe('Tasks API', () => {
  it('should get task details', async () => {
    const response = await fetch('/api/tasks/task-123', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data.title).toBeDefined();
  });
});
```

## Versioning

Current API version: **v1**

All endpoints are prefixed with `/api/v1/`

New versions will be released with breaking changes. Current version (v1) is supported indefinitely.

## Deprecation Policy

Deprecated endpoints will:
1. Return `X-Deprecated` header
2. Include deprecation notice in response
3. Continue working for 6 months
4. Be removed in next major version

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for API updates and changes.
