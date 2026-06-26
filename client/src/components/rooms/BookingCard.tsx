'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api-client';
import type { Room, Booking } from '@/types';
import { formatCurrency, calculateNights, getTodayISO, getTomorrowISO } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface BookingCardProps {
  room: Room;
}

export default function BookingCard({ room }: BookingCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [checkIn, setCheckIn] = useState(getTodayISO());
  const [checkOut, setCheckOut] = useState(getTomorrowISO());
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const totalPrice = nights * room.pricePerNight;

  const handleBook = async () => {
    if (!isAuthenticated) {
      router.push(`/login?callbackUrl=/rooms/${room.id || room._id}`);
      return;
    }

    if (!checkIn || !checkOut) {
      addToast('error', 'Please select dates', 'Both check-in and check-out dates are required.');
      return;
    }

    if (nights <= 0) {
      addToast('error', 'Invalid dates', 'Check-out must be after check-in.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<Booking>('/api/bookings', {
        roomId: room.id || room._id,
        checkIn,
        checkOut,
        guests,
      });

      if (res.success) {
        addToast('success', 'Booking Confirmed!', `Your reservation for ${room.title} has been confirmed.`);
        router.push('/bookings');
      } else {
        addToast('error', 'Booking Failed', res.message || 'Unable to complete your booking.');
      }
    } catch {
      addToast('error', 'Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm sticky top-24">
      {/* Price */}
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-3xl font-bold text-gray-900">{formatCurrency(room.pricePerNight)}</span>
        <span className="text-gray-500">/ night</span>
      </div>

      {/* Date Inputs */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Check In</label>
          <input
            type="date"
            value={checkIn}
            min={getTodayISO()}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Check Out</label>
          <input
            type="date"
            value={checkOut}
            min={checkIn || getTodayISO()}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Guests */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Guests</label>
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none bg-white"
        >
          {Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
          ))}
        </select>
      </div>

      {/* Book Button */}
      <Button onClick={handleBook} fullWidth size="lg" loading={loading}>
        {isAuthenticated ? 'Book Now' : 'Sign In to Book'}
      </Button>

      {/* Price Breakdown */}
      {nights > 0 && (
        <div className="mt-6 space-y-3 pt-6 border-t border-gray-100">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">{formatCurrency(room.pricePerNight)} × {nights} {nights === 1 ? 'night' : 'nights'}</span>
            <span className="text-gray-900">{formatCurrency(totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Service fee</span>
            <span className="text-gray-900">{formatCurrency(Math.round(totalPrice * 0.05))}</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 pt-3 border-t border-gray-100">
            <span>Total</span>
            <span>{formatCurrency(totalPrice + Math.round(totalPrice * 0.05))}</span>
          </div>
        </div>
      )}
    </div>
  );
}
