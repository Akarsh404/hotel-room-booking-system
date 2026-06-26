'use client';

import { use } from 'react';
import { useRoom } from '@/hooks/useRooms';
import RoomImageGallery from '@/components/rooms/RoomImageGallery';
import BookingCard from '@/components/rooms/BookingCard';
import Badge from '@/components/ui/Badge';
import Skeleton from '@/components/ui/Skeleton';
import { getRoomTypeLabel, formatCurrency } from '@/lib/utils';

export default function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { room, isLoading, error } = useRoom(id);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton variant="image" className="aspect-[16/10] rounded-2xl" />
            <Skeleton variant="text" className="h-8 w-2/3" />
            <Skeleton variant="text" className="h-4 w-1/3" />
            <Skeleton variant="text" className="h-32" />
          </div>
          <Skeleton variant="card" className="h-96" />
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Room Not Found</h1>
        <p className="text-gray-500">{error || 'The room you are looking for does not exist.'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-8">
            <RoomImageGallery images={room.images} title={room.title} />

            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="default">{getRoomTypeLabel(room.roomType)}</Badge>
                {room.rating && (
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-sm font-medium">{room.rating}</span>
                    {room.numReviews && <span className="text-xs text-gray-400">({room.numReviews} reviews)</span>}
                  </div>
                )}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{room.title}</h1>
              <p className="text-xl text-indigo-600 font-semibold mt-2">{formatCurrency(room.pricePerNight)} <span className="text-sm font-normal text-gray-400">/ night</span></p>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">About This Room</h2>
              <p className="text-gray-600 leading-relaxed">{room.description}</p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <svg className="w-6 h-6 mx-auto text-indigo-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <p className="text-sm font-medium text-gray-900">{room.capacity} {room.capacity === 1 ? 'Guest' : 'Guests'}</p>
                <p className="text-xs text-gray-500">Max Capacity</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <svg className="w-6 h-6 mx-auto text-indigo-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                </svg>
                <p className="text-sm font-medium text-gray-900">{getRoomTypeLabel(room.roomType)}</p>
                <p className="text-xs text-gray-500">Room Type</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <svg className="w-6 h-6 mx-auto text-indigo-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm font-medium text-gray-900">{room.isAvailable ? 'Available' : 'Unavailable'}</p>
                <p className="text-xs text-gray-500">Status</p>
              </div>
            </div>

            {/* Amenities */}
            {room.amenities?.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {room.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2.5 text-sm text-gray-600">
                      <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {amenity}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Booking Card */}
          <div className="lg:col-span-1">
            <BookingCard room={room} />
          </div>
        </div>
      </div>
    </div>
  );
}
