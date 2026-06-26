'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/components/ui/Toast';
import type { Booking, PaginatedResponse, BookingStatus } from '@/types';
import BookingTable from '@/components/dashboard/BookingTable';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import Skeleton from '@/components/ui/Skeleton';

export default function BookingManagement() {
  const { addToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number | boolean | undefined> = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get<Booking[]>('/api/admin/bookings', { params }) as PaginatedResponse<Booking>;
      if (res.success) {
        setBookings(res.data || []);
        if (res.pagination) setTotalPages(res.pagination.totalPages);
      }
    } catch { /* ignore */ } finally { setIsLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleStatusUpdate = async (bookingId: string, status: BookingStatus) => {
    const res = await api.put(`/api/admin/bookings/${bookingId}/status`, { status });
    if (res.success) {
      addToast('success', 'Status Updated');
      fetchBookings();
    } else {
      addToast('error', 'Update Failed', res.message);
    }
  };

  const handleCancel = async (bookingId: string) => {
    const res = await api.put(`/api/bookings/${bookingId}/cancel`);
    if (res.success) {
      addToast('success', 'Booking Cancelled');
      fetchBookings();
    } else {
      addToast('error', 'Cancel Failed', res.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Select
          label=""
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="w-48"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} variant="text" className="h-16 rounded-xl" />)}
        </div>
      ) : (
        <>
          <BookingTable bookings={bookings} onCancel={handleCancel} />
          {totalPages > 1 && <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />}
        </>
      )}
    </div>
  );
}
