'use client';

import Badge from '@/components/ui/Badge';
import type { BookingStatus } from '@/types';

interface BookingStatusBadgeProps {
  status: BookingStatus;
}

const statusConfig: Record<BookingStatus, { variant: 'pending' | 'confirmed' | 'cancelled' | 'completed'; label: string }> = {
  pending: { variant: 'pending', label: 'Pending' },
  confirmed: { variant: 'confirmed', label: 'Confirmed' },
  cancelled: { variant: 'cancelled', label: 'Cancelled' },
  completed: { variant: 'completed', label: 'Completed' },
};

export default function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
