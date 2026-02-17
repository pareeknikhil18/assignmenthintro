'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TaskColumn } from '@/components/task-board/task-column';
import { Plus } from 'lucide-react';

export function TaskBoard() {
  const [tasks, setTasks] = useState({
    todo: [
      {
        id: 1,
        title: 'Design new landing page',
        description: 'Create modern landing page design',
        priority: 'high',
        assignee: { name: 'Alice', initials: 'A' },
        dueDate: '2024-02-20',
      },
      {
        id: 2,
        title: 'Setup database migrations',
        description: 'Create initial schema',
        priority: 'medium',
        assignee: { name: 'Bob', initials: 'B' },
        dueDate: '2024-02-22',
      },
    ],
    inProgress: [
      {
        id: 3,
        title: 'Implement authentication',
        description: 'Add user login and signup',
        priority: 'high',
        assignee: { name: 'Charlie', initials: 'C' },
        dueDate: '2024-02-19',
      },
      {
        id: 4,
        title: 'Build API endpoints',
        description: 'Create REST API',
        priority: 'medium',
        assignee: { name: 'Diana', initials: 'D' },
        dueDate: '2024-02-21',
      },
    ],
    done: [
      {
        id: 5,
        title: 'Project setup',
        description: 'Initialize repository',
        priority: 'low',
        assignee: { name: 'Eve', initials: 'E' },
        dueDate: '2024-02-15',
      },
      {
        id: 6,
        title: 'Team kickoff',
        description: 'Initial team meeting',
        priority: 'low',
        assignee: { name: 'Frank', initials: 'F' },
        dueDate: '2024-02-16',
      },
    ],
  });

  const columns = [
    { key: 'todo', label: 'To Do', color: 'bg-slate-500/10' },
    { key: 'inProgress', label: 'In Progress', color: 'bg-yellow-500/10' },
    { key: 'done', label: 'Done', color: 'bg-green-500/10' },
  ];

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle>Project Board</CardTitle>
          <Button size="sm" className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {columns.map((column) => (
            <TaskColumn
              key={column.key}
              label={column.label}
              tasks={tasks[column.key as keyof typeof tasks]}
              color={column.color}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
