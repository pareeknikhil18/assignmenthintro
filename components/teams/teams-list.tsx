'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, ArrowRight, Settings } from 'lucide-react';

interface Team {
  id: number;
  name: string;
  description: string;
  memberCount: number;
  projectCount: number;
  color: string;
}

export function TeamsList() {
  const teams: Team[] = [
    {
      id: 1,
      name: 'Design Team',
      description: 'Working on UI/UX designs and brand guidelines',
      memberCount: 5,
      projectCount: 3,
      color: 'bg-blue-500/20',
    },
    {
      id: 2,
      name: 'Backend Team',
      description: 'Building APIs and database infrastructure',
      memberCount: 8,
      projectCount: 4,
      color: 'bg-green-500/20',
    },
    {
      id: 3,
      name: 'Frontend Team',
      description: 'Creating responsive web interfaces',
      memberCount: 6,
      projectCount: 3,
      color: 'bg-purple-500/20',
    },
    {
      id: 4,
      name: 'QA Team',
      description: 'Testing and quality assurance',
      memberCount: 4,
      projectCount: 2,
      color: 'bg-orange-500/20',
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {teams.map((team) => (
        <Card
          key={team.id}
          className="border-border bg-card hover:shadow-lg transition-all duration-200"
        >
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div
                  className={`${team.color} flex h-12 w-12 items-center justify-center rounded-lg`}
                >
                  <Users className="h-6 w-6 text-foreground" />
                </div>
                <div>
                  <CardTitle className="text-foreground">
                    {team.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {team.description}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Members</p>
                <p className="text-xl font-semibold text-foreground">
                  {team.memberCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Projects</p>
                <p className="text-xl font-semibold text-foreground">
                  {team.projectCount}
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-border text-foreground hover:bg-secondary"
              >
                View Team
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-primary hover:bg-primary/90"
              >
                View Projects
                <ArrowRight className="ml-2 h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
