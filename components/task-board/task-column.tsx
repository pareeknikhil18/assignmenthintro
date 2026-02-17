'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Calendar } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  assignee: { name: string; initials: string };
  dueDate: string;
}

interface TaskColumnProps {
  label: string;
  tasks: Task[];
  color: string;
}

export function TaskColumn({ label, tasks, color }: TaskColumnProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div>
      <div className={cn('rounded-lg p-4 mb-4', color)}>
        <h3 className="font-semibold text-foreground">
          {label}
          <span className="ml-2 text-sm text-muted-foreground">
            ({tasks.length})
          </span>
        </h3>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {tasks.map((task) => (
          <Card
            key={task.id}
            className="border-border bg-secondary p-4 cursor-move hover:shadow-lg transition-shadow"
          >
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-foreground text-sm line-clamp-2">
                  {task.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {task.description}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <Badge
                  className={cn(
                    'text-xs font-medium border',
                    getPriorityColor(task.priority)
                  )}
                  variant="outline"
                >
                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                </Badge>
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                  {task.assignee.initials}
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {new Date(task.dueDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
