'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreVertical,
  Crown,
  Shield,
  User,
  Plus,
  Mail,
} from 'lucide-react';

interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'pending';
  joinedDate: string;
  avatar: string;
}

export function TeamMembers() {
  const [members] = useState<TeamMember[]>([
    {
      id: 1,
      name: 'Nikhil Vyas',
      email: 'nikhil@gmail.com',
      role: 'owner',
      status: 'active',
      joinedDate: '2024-01-15',
      avatar: 'NV',
    },
    {
      id: 2,
      name: 'Sarah Smith',
      email: 'sarah@example.com',
      role: 'admin',
      status: 'active',
      joinedDate: '2024-01-20',
      avatar: 'SS',
    },
    {
      id: 3,
      name: 'Mike Johnson',
      email: 'mike@example.com',
      role: 'member',
      status: 'active',
      joinedDate: '2024-02-01',
      avatar: 'MJ',
    },
    {
      id: 4,
      name: 'Emma Wilson',
      email: 'emma@example.com',
      role: 'member',
      status: 'pending',
      joinedDate: '2024-02-10',
      avatar: 'EW',
    },
  ]);

  const getRoleIcon = (role: TeamMember['role']) => {
    switch (role) {
      case 'owner':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'admin':
        return <Shield className="h-4 w-4 text-blue-500" />;
      case 'member':
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleLabel = (role: TeamMember['role']) => {
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-foreground">Team Members</CardTitle>
          <Button size="sm" className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Invite Member
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg border border-border bg-secondary p-4 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary">
                  {member.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground">{member.name}</p>
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1 border-border bg-transparent"
                    >
                      {getRoleIcon(member.role)}
                      <span className="text-xs">
                        {getRoleLabel(member.role)}
                      </span>
                    </Badge>
                    {member.status === 'pending' && (
                      <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-600 border-yellow-500/30">
                        Pending
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </div>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-card border-border">
                  <DropdownMenuItem className="text-foreground">
                    Change Role
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-foreground">
                    Resend Invite
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">
                    Remove Member
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
