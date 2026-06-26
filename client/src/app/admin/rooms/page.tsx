'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api-client';
import { useToast } from '@/components/ui/Toast';
import type { Room, PaginatedResponse } from '@/types';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Skeleton from '@/components/ui/Skeleton';
import { formatCurrency, getRoomTypeLabel } from '@/lib/utils';

export default function AdminRoomsPage() {
  const { addToast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRooms = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get<Room[]>('/api/rooms', { params: { limit: 50 } }) as PaginatedResponse<Room>;
      if (res.success) setRooms(res.data || []);
    } catch { /* ignore */ } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const handleDelete = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    const res = await api.del(`/api/rooms/${roomId}`);
    if (res.success) {
      addToast('success', 'Room Deleted');
      fetchRooms();
    } else {
      addToast('error', 'Delete Failed', res.message);
    }
  };

  return (
    <div className="page-enter">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Rooms</h1>
        <Link href="/admin/rooms/new">
          <Button>+ Add Room</Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} variant="text" className="h-16 rounded-xl" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider p-4">Room</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider p-4">Type</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider p-4">Price</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider p-4">Capacity</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider p-4">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rooms.map((room) => (
                  <tr key={room.id || room._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-gray-900 text-sm">{room.title}</p>
                    </td>
                    <td className="p-4">
                      <Badge variant="default">{getRoomTypeLabel(room.roomType)}</Badge>
                    </td>
                    <td className="p-4 text-sm font-medium text-gray-900">{formatCurrency(room.pricePerNight)}</td>
                    <td className="p-4 text-sm text-gray-600">{room.capacity}</td>
                    <td className="p-4">
                      <Badge variant={room.isAvailable ? 'confirmed' : 'cancelled'}>
                        {room.isAvailable ? 'Available' : 'Unavailable'}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/rooms/${room.id || room._id}/edit`}>
                          <Button variant="ghost" size="sm">Edit</Button>
                        </Link>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(room.id || room._id || '')} className="!text-red-600 hover:!bg-red-50">Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
