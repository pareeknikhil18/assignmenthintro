'use client';

import { useRealtime } from '@/hooks/use-realtime';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  lastSeen: number;
}

export function PresenceIndicator() {
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);

  useRealtime({
    onMessage: (message) => {
      if (message.type === 'user_presence') {
        setActiveUsers((prev) => {
          const exists = prev.find((u) => u.id === message.data.userId);
          if (exists) {
            return prev.map((u) =>
              u.id === message.data.userId
                ? { ...u, lastSeen: message.timestamp }
                : u
            );
          }
          return [
            ...prev,
            {
              id: message.data.userId,
              name: message.data.userName,
              color: message.data.color,
              lastSeen: message.timestamp,
            },
          ];
        });
      }
    },
  });

  // Remove users who haven't been seen in 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setActiveUsers((prev) =>
        prev.filter((user) => now - user.lastSeen < 30000)
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (activeUsers.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">Active users:</span>
      <div className="flex -space-x-2">
        {activeUsers.map((user) => (
          <div
            key={user.id}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full border border-card text-xs font-semibold text-white',
              user.color
            )}
            title={user.name}
          >
            {user.name.charAt(0)}
          </div>
        ))}
      </div>
    </div>
  );
}
