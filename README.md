# TaskFlow - Real-Time Task Collaboration Platform

A modern, professional task management and team collaboration platform built with Next.js, React, and TypeScript. Features real-time updates, team collaboration, and task tracking.

## Features

### 📋 Task Management
- Create, update, and delete tasks
- Set task priority (Low, Medium, High)
- Track task status (To Do, In Progress, Done)
- Assign tasks to team members
- Set due dates for tasks
- Add descriptions and details

### 👥 Team Collaboration
- Real-time presence indicators
- Team member management
- Role-based access (Owner, Admin, Member)
- Invite and manage team members
- View team activity

### 💬 Communication
- Task comments and discussions
- Real-time notifications
- Activity feed
- Team presence indicators
- Shared document workspace

### 📊 Dashboard
- Overview statistics
- Task board with kanban view
- Recent activity timeline
- Team member list
- Project management

### ⚙️ Settings & Configuration
- Profile management
- Appearance settings (Theme)
- Notification preferences
- Security options
- Account management

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript
- **Styling:** Tailwind CSS with shadcn/ui components
- **Real-time:** WebSocket support for live updates
- **Database:** PostgreSQL (schema provided)
- **API:** REST endpoints with Next.js API routes

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── tasks/        # Task endpoints
│   │   ├── ws/           # WebSocket endpoint
│   │   └── route.ts      # Root API
│   ├── teams/            # Teams page
│   ├── settings/         # Settings page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home/Dashboard page
│   └── globals.css       # Global styles
├── components/
│   ├── dashboard/        # Dashboard components
│   ├── task-board/       # Task management UI
│   ├── teams/            # Team management
│   ├── collaboration/    # Real-time collaboration
│   ├── activity/         # Activity tracking
│   ├── notifications/    # Notification system
│   ├── sidebar/          # Navigation sidebar
│   ├── nav/              # Top navigation
│   └── ui/               # shadcn/ui components
├── hooks/
│   ├── use-realtime.ts   # Real-time WebSocket hook
│   └── use-mobile.tsx    # Mobile detection hook
├── lib/
│   └── utils.ts          # Utility functions
├── scripts/
│   └── 01-init-schema.sql # Database schema
└── public/               # Static assets
```

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- PostgreSQL database (optional, for production)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd taskflow
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables (if needed):
```bash
cp .env.example .env.local
```

4. Run the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Key Components

### Dashboard Layout
- Responsive sidebar navigation
- Top navigation with search and notifications
- Main content area with dynamic layouts

### Task Board
- Three-column kanban view (To Do, In Progress, Done)
- Task cards with priority, assignee, and due date
- Drag-and-drop support (ready for implementation)

### Team Management
- View all team members
- Manage member roles
- Invite new members
- Team statistics

### Real-Time Features
- User presence indicators
- Live notifications
- Activity tracking
- Collaborative editing support

## Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts
- `teams` - Team information
- `team_members` - Team membership
- `projects` - Projects within teams
- `tasks` - Individual tasks
- `task_comments` - Task discussions
- `task_attachments` - File attachments
- `activity_log` - Activity tracking

Run the migration script to initialize the schema:
```bash
psql -U username -d database_name -f scripts/01-init-schema.sql
```

## API Endpoints

### Tasks
- `GET /api/tasks` - List all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/[id]` - Get task details
- `PATCH /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### WebSocket
- `WS /api/ws` - Real-time connection endpoint

## Customization

### Colors & Theme
Edit the design tokens in `app/globals.css` to customize the color scheme:
- Primary color: Cyan/Teal
- Background: Dark
- Accents: Green

### Adding New Features
1. Create new components in `components/`
2. Add API routes in `app/api/`
3. Update database schema if needed
4. Add navigation links in `components/sidebar/sidebar.tsx`

## Performance Optimization

- Server-side rendering for faster initial load
- Optimized images and assets
- Tailwind CSS for efficient styling
- Real-time updates via WebSocket
- Component-based architecture for reusability

## Security Considerations

- Input validation on all forms
- Database prepared statements (recommended for production)
- Environment variables for sensitive data
- Row-level security (RLS) for database (recommended for production)
- HTTPS enforcement (required for WebSocket in production)

## Future Enhancements

- [ ] Drag-and-drop task board
- [ ] Task filtering and sorting
- [ ] Advanced search
- [ ] Calendar view
- [ ] Time tracking
- [ ] File attachments
- [ ] Email notifications
- [ ] Integration with external services
- [ ] Mobile app
- [ ] Offline support

## Deployment

### Deploy to Vercel
```bash
vercel deploy
```

### Deploy to Other Platforms
1. Build the application:
```bash
pnpm build
```

2. Start the production server:
```bash
pnpm start
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For support, open an issue on the repository or contact the development team.

---

**Built with ❤️ using Next.js and modern web technologies**
