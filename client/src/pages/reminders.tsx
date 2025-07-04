import RemindersDashboard from '@/components/reminders-dashboard';

export default function RemindersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">System Reminders</h1>
        <p className="text-gray-600 mt-2">
          Monitor and resolve pending actions across all system operations
        </p>
      </div>
      
      <RemindersDashboard />
    </div>
  );
}