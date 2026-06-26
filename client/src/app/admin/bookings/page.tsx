import BookingManagement from '@/components/admin/BookingManagement';

export default function AdminBookingsPage() {
  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Bookings</h1>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <BookingManagement />
      </div>
    </div>
  );
}
