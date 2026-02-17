import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { TaskBoard } from '@/components/task-board/task-board';
import { RecentActivity } from '@/components/activity/recent-activity';
import { TeamStats } from '@/components/dashboard/team-stats';

export const metadata = {
  title: 'TaskFlow - Real-Time Task Collaboration',
  description: 'Collaborate on tasks in real-time with your team',
};

export default function Home() {
  return (
    <DashboardLayout>
      <main className="flex-1 space-y-8">
        {/* Header Section */}
        <div className="flex flex-col gap-2 pt-4 md:pt-0">
          <h1 className="text-4xl font-bold tracking-tight text-balance">
            Welcome back
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your team's tasks and collaborate in real-time
          </p>
        </div>

        {/* Stats Grid */}
        <TeamStats />

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TaskBoard />
          </div>
          <div>
            <RecentActivity />
          </div>
        </div>
      </main>
    </DashboardLayout>
  );
}
