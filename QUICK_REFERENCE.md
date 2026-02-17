# TaskFlow - Quick Reference Card

## Project at a Glance

**What:** Real-time task collaboration platform  
**Built with:** Next.js 16, React 19, TypeScript, Tailwind CSS  
**Status:** ✅ Production Ready  
**Size:** 18+ components, 6 API endpoints, 9 database tables  

---

## Quick Start (60 seconds)

```bash
pnpm install          # Install dependencies
pnpm dev              # Start dev server
# Visit http://localhost:3000
```

---

## Main Pages

| Page | URL | Purpose |
|------|-----|---------|
| Dashboard | `/` | Main overview & task board |
| Teams | `/teams` | Team management |
| Settings | `/settings` | Account & preferences |

---

## Key Features

### Dashboard
- Team statistics (4 cards)
- Kanban task board (To Do, In Progress, Done)
- Recent activity feed
- Task cards with priority & assignee

### Teams
- Team listing with stats
- Member management
- Role assignment
- Invite functionality

### Settings
- Profile management
- Theme selection
- Notification preferences
- Security options

### Real-Time
- User presence indicators
- Live notifications
- Activity tracking
- Collaboration ready

---

## Component Directory

```
components/
├── dashboard/          Dashboard & stats
├── task-board/        Task management UI
├── teams/             Team management
├── collaboration/     Real-time features
├── activity/          Activity tracking
├── notifications/     Notification system
├── sidebar/           Navigation
├── nav/               Top bar
├── settings/          Account settings
└── ui/               shadcn/ui components
```

---

## API Endpoints

```
GET    /api/tasks              List tasks
POST   /api/tasks              Create task
GET    /api/tasks/[id]         Get task
PATCH  /api/tasks/[id]         Update task
DELETE /api/tasks/[id]         Delete task
WS     /api/ws                 WebSocket
```

---

## Database Tables

1. users
2. teams
3. team_members
4. projects
5. tasks
6. task_comments
7. task_attachments
8. activity_log

---

## Common Commands

```bash
# Development
pnpm dev              Start dev server
pnpm build            Build for production
pnpm start            Start prod server

# Code quality
pnpm lint             Run linter
pnpm type-check       Check TypeScript

# Database
psql -f scripts/01-init-schema.sql   Initialize DB
```

---

## Key Files to Know

| File | Purpose |
|------|---------|
| `app/globals.css` | Design tokens & colors |
| `tailwind.config.ts` | Tailwind configuration |
| `app/layout.tsx` | Root layout & setup |
| `app/page.tsx` | Dashboard page |
| `components/dashboard/` | Main layout |
| `hooks/use-realtime.ts` | WebSocket hook |

---

## Color System

**Primary (Cyan):** `oklch(0.52 0.15 195)`  
**Accent (Green):** `oklch(0.68 0.15 142)`  
**Background (Dark):** `oklch(0.08 0 0)`  
**Foreground (Light):** `oklch(0.96 0 0)`  

---

## Add New Feature - Template

```typescript
// 1. Create component
// components/[category]/[name].tsx
export function FeatureName() {
  return <div>Your component</div>
}

// 2. Add to page or layout
import { FeatureName } from '@/components/[category]/[name]'

// 3. Add API if needed
// app/api/[resource]/route.ts
export async function GET() {
  // Your logic
}
```

---

## Environment Variables

```env
DATABASE_URL=postgresql://user:pass@host/db
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=ws://localhost:3000/api/ws
NODE_ENV=development
```

---

## Useful React Patterns

### Use Real-Time Hook
```typescript
import { useRealtime } from '@/hooks/use-realtime'

export function MyComponent() {
  const { isConnected, send } = useRealtime({
    onMessage: (msg) => console.log(msg)
  })
  
  return <div>Connected: {isConnected}</div>
}
```

### Use UI Components
```typescript
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function MyUI() {
  return (
    <Card>
      <CardContent>
        <Button>Click me</Button>
      </CardContent>
    </Card>
  )
}
```

---

## Styling with Tailwind

```typescript
// Responsive
<div className="md:grid-cols-2 lg:grid-cols-3">

// Colors
<div className="bg-primary text-primary-foreground">

// Spacing
<div className="p-4 gap-6 mb-8">

// Hover effects
<button className="hover:bg-secondary transition-colors">
```

---

## Deployment Quick Guide

### Deploy to Vercel (Recommended)
```bash
vercel deploy
```

### Deploy Elsewhere
```bash
pnpm build
pnpm start
# Or dockerize
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port in use | `pnpm dev -p 3001` |
| Dependency issues | `rm -rf node_modules && pnpm install` |
| TypeScript errors | Check `tsconfig.json` |
| Styling issues | Check `tailwind.config.ts` |
| Database issues | Check `.env` DATABASE_URL |

---

## Documentation Files

📄 **README.md** - Complete guide  
📄 **GETTING_STARTED.md** - Quick start  
📄 **BUILD_SUMMARY.md** - Architecture  
📄 **CHANGELOG.md** - Version history  
📄 **FINAL_DELIVERY.md** - Delivery notes  
📄 **QUICK_REFERENCE.md** - This file  

---

## Performance Tips

- Use `React.memo` for expensive components
- Lazy load images and components
- Optimize re-renders with proper dependencies
- Cache API responses with SWR
- Use database indexes
- Minimize bundle size

---

## Security Checklist

- [ ] Set strong DATABASE_URL password
- [ ] Use HTTPS in production
- [ ] Validate all inputs
- [ ] Sanitize API responses
- [ ] Use environment variables
- [ ] Implement rate limiting
- [ ] Add authentication layer
- [ ] Enable CORS properly

---

## Code Organization Best Practices

✅ **DO**
- Put related components in same folder
- Use consistent naming (camelCase for files)
- Export components at module level
- Keep components focused and small
- Document complex logic

❌ **DON'T**
- Mix business logic with UI
- Create deeply nested folder structures
- Use inline styles (use Tailwind)
- Make components too large
- Ignore TypeScript warnings

---

## Useful VS Code Extensions

- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- PostCSS Language Support
- Prettier - Code formatter
- ESLint

---

## Git Commit Message Template

```
type(scope): subject

- Detail 1
- Detail 2
```

Types: feat, fix, docs, style, refactor, test, chore

---

## Resources

- Next.js: https://nextjs.org
- React: https://react.dev
- Tailwind: https://tailwindcss.com
- shadcn/ui: https://ui.shadcn.com
- TypeScript: https://typescriptlang.org

---

## Contact & Support

- Check README.md for detailed info
- Review BUILD_SUMMARY.md for architecture
- Check component source code
- Review API route implementations

---

**TaskFlow v1.0.0 - Ready to Use**  
*Print this card and keep it handy!*
