import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { TeamsList } from '@/components/teams/teams-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export const metadata = {
  title: 'Teams - TaskFlow',
  description: 'Manage your teams and collaborate with members',
};

export default function TeamsPage() {
  return (
    <DashboardLayout>
      <main className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold tracking-tight text-balance">
              Teams
            </h1>
            <p className="text-lg text-muted-foreground">
              Manage your teams and collaborate with members
            </p>
          </div>
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Create Team
          </Button>
        </div>

        <TeamsList />
      </main>
    </DashboardLayout>
  );
}
