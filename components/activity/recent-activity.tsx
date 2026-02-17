'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CheckCircle2,
  MessageSquare,
  UserPlus,
  FileText,
  Clock,
} from 'lucide-react';

interface Activity {
  id: number;
  type: 'completed' | 'comment' | 'member' | 'created' | 'updated';
  title: string;
  description: string;
  timestamp: string;
  user: {
    name: string;
    initials: string;
  };
}

export function RecentActivity() {
  const activities: Activity[] = [
    {
      id: 1,
      type: 'completed',
      title: 'Task completed',
      description: 'John marked "Setup database" as done',
      timestamp: '2 hours ago',
      user: { name: 'John', initials: 'J' },
    },
    {
      id: 2,
      type: 'comment',
      title: 'New comment',
      description: 'Sarah commented on "API endpoints"',
      timestamp: '4 hours ago',
      user: { name: 'Sarah', initials: 'S' },
    },
    {
      id: 3,
      type: 'member',
      title: 'Team member added',
      description: 'Mike joined the Development team',
      timestamp: '1 day ago',
      user: { name: 'Mike', initials: 'M' },
    },
    {
      id: 4,
      type: 'created',
      title: 'Task created',
      description: 'Emma created "User authentication"',
      timestamp: '2 days ago',
      user: { name: 'Emma', initials: 'E' },
    },
  ];

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
      case 'member':
        return <UserPlus className="h-4 w-4 text-purple-500" />;
      case 'created':
        return <FileText className="h-4 w-4 text-orange-500" />;
      case 'updated':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border">
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-4 border-b border-border pb-4 last:border-0 last:pb-0"
            >
              <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {activity.title}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activity.description}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  {activity.timestamp}
                </p>
              </div>
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary flex-shrink-0">
                {activity.user.initials}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
