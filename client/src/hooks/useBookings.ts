'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import type { Booking, BookingFilters, CreateBookingData, PaginatedResponse } from '@/types';

interface UseBookingsResult {
  bookings: Booking[];
  pagination: { page: number; limit: number; total: number; totalPages: number } | null;
  isLoading: boolean;
  error: string | null;
  fetchBookings: (filters?: BookingFilters) => Promise<void>;
  createBooking: (data: CreateBookingData) => Promise<{ success: boolean; data?: Booking; message?: string }>;
  cancelBooking: (id: string) => Promise<{ success: boolean; message?: string }>;
  updateBookingStatus: (id: string, status: string) => Promise<{ success: boolean; message?: string }>;
}

export function useBookings(initialFilters?: BookingFilters): UseBookingsResult {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<UseBookingsResult['pagination']>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async (filters?: BookingFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number | boolean | undefined> = {};
      if (filters?.status) params.status = filters.status;
      if (filters?.page) params.page = filters.page;
      if (filters?.limit) params.limit = filters.limit;

      const res = await api.get<Booking[]>('/api/bookings', { params }) as PaginatedResponse<Booking>;
      if (res.success) {
        setBookings(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } else {
        setError(res.message || 'Failed to load bookings');
      }
    } catch {
      setError('Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createBooking = useCallback(async (data: CreateBookingData) => {
    try {
      const res = await api.post<Booking>('/api/bookings', data);
      if (res.success && res.data) {
        setBookings((prev) => [res.data!, ...prev]);
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message || 'Booking failed' };
    } catch {
      return { success: false, message: 'Failed to create booking' };
    }
  }, []);

  const cancelBooking = useCallback(async (id: string) => {
    try {
      const res = await api.put<Booking>(`/api/bookings/${id}/cancel`);
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id || b._id === id ? { ...b, status: 'cancelled' as const } : b))
        );
        return { success: true };
      }
      return { success: false, message: res.message || 'Failed to cancel booking' };
    } catch {
      return { success: false, message: 'Failed to cancel booking' };
    }
  }, []);

  const updateBookingStatus = useCallback(async (id: string, status: string) => {
    try {
      const res = await api.put<Booking>(`/api/bookings/${id}/status`, { status });
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === id || b._id === id ? { ...b, status: status as Booking['status'] } : b
          )
        );
        return { success: true };
      }
      return { success: false, message: res.message || 'Failed to update status' };
    } catch {
      return { success: false, message: 'Failed to update status' };
    }
  }, []);

  return {
    bookings,
    pagination,
    isLoading,
    error,
    fetchBookings,
    createBooking,
    cancelBooking,
    updateBookingStatus,
  };
}
