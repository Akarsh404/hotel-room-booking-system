import StatsOverview from '@/components/admin/StatsOverview';

export default function AdminDashboardPage() {
  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
      <StatsOverview />
    </div>
  );
}
