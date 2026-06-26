'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Room } from '@/types';
import { formatCurrency, getRoomTypeLabel } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface RoomCardProps {
  room: Room;
}

export default function RoomCard({ room }: RoomCardProps) {
  const roomId = room.id || room._id;

  return (
    <Link href={`/rooms/${roomId}`} className="group block">
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden card-hover">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          {room.images?.[0] ? (
            <Image
              src={room.images[0]}
              alt={room.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          )}

          {/* Room type badge */}
          <div className="absolute top-3 left-3">
            <Badge variant="default" className="!bg-white/90 backdrop-blur-sm !text-gray-700 !border-0 shadow-sm text-xs">
              {getRoomTypeLabel(room.roomType)}
            </Badge>
          </div>

          {/* Featured badge */}
          {room.featured && (
            <div className="absolute top-3 right-3">
              <Badge variant="confirmed" className="!bg-amber-400/90 backdrop-blur-sm !text-amber-900 !border-0 shadow-sm text-xs">
                ★ Featured
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
              {room.title}
            </h3>
            {room.rating && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-sm font-medium text-gray-900">{room.rating}</span>
                {room.numReviews && (
                  <span className="text-xs text-gray-400">({room.numReviews})</span>
                )}
              </div>
            )}
          </div>

          {/* Amenities */}
          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-1 text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-xs">{room.capacity} {room.capacity === 1 ? 'Guest' : 'Guests'}</span>
            </div>
            <span className="text-gray-200">·</span>
            <div className="flex items-center gap-1 text-gray-400 text-xs truncate">
              {room.amenities?.slice(0, 3).join(' · ')}
            </div>
          </div>

          {/* Price */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-baseline justify-between">
            <div>
              <span className="text-xl font-bold text-gray-900">{formatCurrency(room.pricePerNight)}</span>
              <span className="text-sm text-gray-400 ml-1">/ night</span>
            </div>
            <span className="text-sm font-medium text-indigo-600 group-hover:underline">
              View Details →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
