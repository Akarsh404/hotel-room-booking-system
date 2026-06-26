'use client';

import type { Booking, Room } from '@/types';
import { formatDate } from '@/lib/utils';
import BookingStatusBadge from '@/components/booking/BookingStatusBadge';

interface RecentActivityProps {
  bookings: Booking[];
}

export default function RecentActivity({ bookings }: RecentActivityProps) {
  if (bookings.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-500">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {bookings.map((booking) => {
        const room = typeof booking.room === 'object' ? booking.room as Room : null;
        return (
          <div
            key={booking.id || booking._id}
            className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 truncate">
                {room?.title || 'Room booking'}
              </p>
              <p className="text-xs text-gray-500">{formatDate(booking.createdAt)}</p>
            </div>
            <BookingStatusBadge status={booking.status} />
          </div>
        );
      })}
    </div>
  );
}
