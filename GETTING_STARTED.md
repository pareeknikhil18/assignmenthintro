# Getting Started with TaskFlow

## Quick Start Guide

Welcome to TaskFlow! This guide will help you get up and running with the application in just a few steps.

## Prerequisites

- Node.js 18 or higher
- pnpm (recommended) or npm
- A code editor (VS Code recommended)

## Installation

### Step 1: Install Dependencies
```bash
pnpm install
```

### Step 2: Run Development Server
```bash
pnpm dev
```

### Step 3: Open in Browser
Navigate to [http://localhost:3000](http://localhost:3000)

## Exploring the Application

### Main Dashboard (Home)
- **URL:** `/`
- **Features:**
  - Welcome message
  - Team statistics cards
  - Project board with kanban view
  - Recent activity timeline

### Teams Page
- **URL:** `/teams`
- **Features:**
  - View all teams
  - Team statistics
  - Create new team
  - Manage team members

### Settings Page
- **URL:** `/settings`
- **Features:**
  - Update profile information
  - Change theme
  - Manage notification preferences
  - Security settings

## Key Components Overview

### Dashboard Layout
The main layout with:
- Responsive sidebar navigation
- Top navigation with search and notifications
- Main content area
- Notification system

### Task Management
Create and manage tasks with:
- Title and description
- Priority levels (Low, Medium, High)
- Status tracking (To Do, In Progress, Done)
- Due dates
- Assignee selection

### Team Collaboration
Work together with:
- Team member management
- Role-based permissions
- Activity tracking
- Real-time presence

## Navigation

### Sidebar Menu
- **Dashboard** - Main dashboard with overview
- **Teams** - Team management
- **Settings** - Account and app settings
- **New Project** - Quick button to create projects
- **User Profile** - Profile dropdown (bottom)

### Top Navigation
- **Search** - Find tasks and projects
- **Notifications** - View recent notifications
- **Help** - Get assistance

## Using Key Features

### Creating a Task
1. Click the "Add Task" button on the task board
2. Fill in the task details:
   - Title (required)
   - Description
   - Priority
   - Status
   - Due date
3. Click "Create Task"

### Managing Team Members
1. Go to Teams page
2. Select a team
3. View team members list
4. Click menu icon to manage roles
5. Invite new members with the "Invite Member" button

### Updating Profile
1. Go to Settings page
2. Update your name and email
3. Click "Save Changes"

### Changing Appearance
1. Go to Settings page
2. Select your preferred theme (Light, Dark, Auto)
3. Changes apply immediately

## API Usage

### Fetch Tasks
```typescript
const response = await fetch('/api/tasks');
const { data } = await response.json();
```

### Create Task
```typescript
const response = await fetch('/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'New Task',
    description: 'Task description',
    priority: 'high',
    status: 'todo',
    dueDate: '2024-02-20'
  })
});
```

### Update Task
```typescript
const response = await fetch('/api/tasks/1', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    status: 'done',
    priority: 'medium'
  })
});
```

### Delete Task
```typescript
const response = await fetch('/api/tasks/1', {
  method: 'DELETE'
});
```

## Real-Time Features

### Using Real-Time Hook
```typescript
import { useRealtime } from '@/hooks/use-realtime';

function MyComponent() {
  const { isConnected, send } = useRealtime({
    onMessage: (message) => {
      console.log('Received:', message);
    },
  });

  const sendMessage = () => {
    send('task_update', { taskId: 1, status: 'done' });
  };

  return (
    <div>
      Status: {isConnected ? 'Connected' : 'Disconnected'}
      <button onClick={sendMessage}>Send Update</button>
    </div>
  );
}
```

## Customization

### Changing Colors
Edit design tokens in `app/globals.css`:
```css
:root {
  --primary: oklch(0.52 0.15 195);  /* Cyan color */
  --accent: oklch(0.68 0.15 142);   /* Green color */
  /* ... other tokens ... */
}
```

### Adding New Pages
1. Create file in `app/[page]/page.tsx`
2. Wrap with `<DashboardLayout>`
3. Add navigation link in `components/sidebar/sidebar.tsx`

### Creating New Components
1. Create component file in `components/[category]/`
2. Use existing UI components from `components/ui/`
3. Follow naming conventions and TypeScript patterns

## Troubleshooting

### Port Already in Use
```bash
# Use different port
pnpm dev -- -p 3001
```

### Dependency Issues
```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Database Connection Issues
- Check DATABASE_URL in .env.local
- Verify PostgreSQL is running
- Check database credentials

## Building for Production

### Build Application
```bash
pnpm build
```

### Start Production Server
```bash
pnpm start
```

### Deploy to Vercel
```bash
vercel deploy
```

## File Organization Best Practices

```
app/
├── api/              # All API routes here
├── [page]/page.tsx   # Page components
└── layout.tsx        # Root layout

components/
├── ui/               # shadcn/ui components
├── [feature]/        # Feature components
└── shared/           # Shared components

hooks/               # Custom React hooks
lib/                 # Utilities and helpers
scripts/             # Database scripts
public/              # Static assets
```

## Common Tasks

### Add New Team
```typescript
const response = await fetch('/api/teams', {
  method: 'POST',
  body: JSON.stringify({
    name: 'New Team',
    description: 'Team description'
  })
});
```

### Update User Profile
```typescript
// Use Settings form component
<SettingsForm />
```

### Join Team
```typescript
const response = await fetch('/api/teams/join', {
  method: 'POST',
  body: JSON.stringify({ teamId: 1 })
});
```

## Performance Tips

- Images are lazy-loaded
- Components use React.memo where appropriate
- API calls are optimized with caching
- Tailwind CSS is minified in production
- Use keyboard navigation for better UX

## Accessibility

- All buttons have proper labels
- Forms are properly labeled
- Color isn't the only indicator
- Keyboard navigation is supported
- ARIA attributes are used where needed

## Testing

To test locally:
1. Create test data through the UI
2. Check API responses in browser DevTools
3. Verify real-time updates work
4. Test mobile responsiveness

## Next Steps

1. Explore all pages and features
2. Create some test tasks
3. Invite team members
4. Customize settings
5. Check out the code structure
6. Add your own features

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

## Support

For issues or questions:
1. Check the README.md
2. Review the BUILD_SUMMARY.md
3. Check component source code
4. Review API route implementations

---

**Happy using TaskFlow! Build something amazing! 🚀**
