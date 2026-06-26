'use client';

import { useBookings } from '@/hooks/useBookings';
import { useToast } from '@/components/ui/Toast';
import BookingTable from '@/components/dashboard/BookingTable';
import Pagination from '@/components/ui/Pagination';
import Skeleton from '@/components/ui/Skeleton';

export default function BookingsPage() {
  const { bookings, pagination, isLoading, cancelBooking, fetchBookings } = useBookings();
  const { addToast } = useToast();

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    const result = await cancelBooking(bookingId);
    if (result.success) {
      addToast('success', 'Booking Cancelled', 'Your booking has been cancelled.');
    } else {
      addToast('error', 'Cancel Failed', result.message || 'Unable to cancel booking.');
    }
  };

  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h1>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="text" className="h-16 rounded-xl" />)}
          </div>
        ) : (
          <>
            <BookingTable bookings={bookings} onCancel={handleCancel} />
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(page) => fetchBookings({ page })}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
