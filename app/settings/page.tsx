import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { SettingsForm } from '@/components/settings/settings-form';

export const metadata = {
  title: 'Settings - TaskFlow',
  description: 'Manage your account settings and preferences',
};

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <main className="max-w-3xl space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-bold tracking-tight text-balance">
            Settings
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>

        <SettingsForm />
      </main>
    </DashboardLayout>
  );
}
