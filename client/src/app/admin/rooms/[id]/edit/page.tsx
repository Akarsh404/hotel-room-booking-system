'use client';

import { use } from 'react';
import { useRoom } from '@/hooks/useRooms';
import RoomForm from '@/components/admin/RoomForm';
import Skeleton from '@/components/ui/Skeleton';

export default function EditRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { room, isLoading } = useRoom(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton variant="text" className="h-8 w-48" />
        <Skeleton variant="card" className="h-96" />
      </div>
    );
  }

  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Room</h1>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        {room ? <RoomForm room={room} isEdit /> : <p className="text-gray-500">Room not found.</p>}
      </div>
    </div>
  );
}
