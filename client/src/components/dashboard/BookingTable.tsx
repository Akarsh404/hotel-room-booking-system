'use client';

import type { Booking, Room } from '@/types';
import { formatCurrency, formatDateRange } from '@/lib/utils';
import BookingStatusBadge from '@/components/booking/BookingStatusBadge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

interface BookingTableProps {
  bookings: Booking[];
  onCancel?: (id: string) => void;
  showActions?: boolean;
  isLoading?: boolean;
}

export default function BookingTable({ bookings, onCancel, showActions = true, isLoading }: BookingTableProps) {
  if (!isLoading && bookings.length === 0) {
    return (
      <EmptyState
        icon={
          <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
        title="No bookings yet"
        description="Your booking history will appear here once you make a reservation."
        action={
          <a href="/rooms" className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
            Browse Rooms
          </a>
        }
      />
    );
  }

  return (
    <div className="overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Room</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Dates</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Guests</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Total</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Status</th>
              {showActions && <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {bookings.map((booking) => {
              const room = typeof booking.room === 'object' ? booking.room as Room : null;
              const bookingId = booking.id || booking._id || '';
              return (
                <tr key={bookingId} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 pr-4">
                    <p className="font-medium text-gray-900 text-sm">{room?.title || 'Room'}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{room?.roomType || ''}</p>
                  </td>
                  <td className="py-4 pr-4 text-sm text-gray-600">
                    {formatDateRange(booking.checkIn, booking.checkOut)}
                  </td>
                  <td className="py-4 pr-4 text-sm text-gray-600">{booking.guests}</td>
                  <td className="py-4 pr-4 text-sm font-medium text-gray-900">
                    {formatCurrency(booking.totalPrice)}
                  </td>
                  <td className="py-4 pr-4">
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  {showActions && (
                    <td className="py-4 text-right">
                      {(booking.status === 'pending' || booking.status === 'confirmed') && onCancel && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onCancel(bookingId)}
                          className="!text-red-600 hover:!bg-red-50"
                        >
                          Cancel
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {bookings.map((booking) => {
          const room = typeof booking.room === 'object' ? booking.room as Room : null;
          const bookingId = booking.id || booking._id || '';
          return (
            <div key={bookingId} className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{room?.title || 'Room'}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatDateRange(booking.checkIn, booking.checkOut)}</p>
                </div>
                <BookingStatusBadge status={booking.status} />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                <span className="text-sm font-semibold text-gray-900">{formatCurrency(booking.totalPrice)}</span>
                {showActions && (booking.status === 'pending' || booking.status === 'confirmed') && onCancel && (
                  <Button variant="ghost" size="sm" onClick={() => onCancel(bookingId)} className="!text-red-600">
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
