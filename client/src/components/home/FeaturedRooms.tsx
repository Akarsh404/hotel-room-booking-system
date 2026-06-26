'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import type { Room } from '@/types';
import RoomCard from '@/components/rooms/RoomCard';
import Skeleton from '@/components/ui/Skeleton';

export default function FeaturedRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<Room[]>('/api/rooms', {
          params: { featured: true, limit: 6 },
        });
        if (res.success && res.data) {
          setRooms(res.data);
        }
      } catch {
        // Silently fail — featured rooms are non-critical
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // If no API data, use placeholder rooms for the UI demo
  const displayRooms = rooms.length > 0 ? rooms : PLACEHOLDER_ROOMS;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              Featured Rooms
            </h2>
            <p className="text-gray-500 mt-2">
              Hand-picked selections for an unforgettable stay
            </p>
          </div>
          <Link
            href="/rooms"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors group"
          >
            View All Rooms
            <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} variant="card" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayRooms.slice(0, 6).map((room) => (
              <RoomCard key={room.id || room._id} room={room} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600"
          >
            View All Rooms →
          </Link>
        </div>
      </div>
    </section>
  );
}

// Placeholder rooms for when the API is not connected
const PLACEHOLDER_ROOMS: Room[] = [
  {
    id: '1', title: 'Ocean View Suite', description: 'Wake up to stunning ocean views in this spacious suite featuring a king-size bed and private balcony.', roomType: 'suite', pricePerNight: 349, capacity: 3, amenities: ['Wi-Fi', 'Ocean View', 'Mini Bar', 'Room Service'], images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'], isAvailable: true, featured: true, rating: 4.9, numReviews: 128, createdAt: new Date().toISOString(),
  },
  {
    id: '2', title: 'Grand Deluxe King', description: 'Experience luxury in our deluxe king room with premium amenities and city skyline views.', roomType: 'deluxe', pricePerNight: 259, capacity: 2, amenities: ['Wi-Fi', 'City View', 'Spa Access', 'Breakfast'], images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'], isAvailable: true, featured: true, rating: 4.8, numReviews: 95, createdAt: new Date().toISOString(),
  },
  {
    id: '3', title: 'Royal Penthouse', description: 'The ultimate luxury experience with panoramic views, private terrace, and butler service.', roomType: 'penthouse', pricePerNight: 899, capacity: 4, amenities: ['Wi-Fi', 'Panoramic View', 'Butler Service', 'Hot Tub'], images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'], isAvailable: true, featured: true, rating: 5.0, numReviews: 42, createdAt: new Date().toISOString(),
  },
  {
    id: '4', title: 'Cozy Double Room', description: 'A comfortable and well-appointed room perfect for couples seeking a relaxing retreat.', roomType: 'double', pricePerNight: 159, capacity: 2, amenities: ['Wi-Fi', 'Garden View', 'Coffee Maker', 'Smart TV'], images: ['https://images.unsplash.com/photo-1590490360182-c33d955c4644?w=800'], isAvailable: true, featured: true, rating: 4.7, numReviews: 203, createdAt: new Date().toISOString(),
  },
  {
    id: '5', title: 'Executive Suite', description: 'Designed for the discerning business traveler with a dedicated workspace and lounge area.', roomType: 'suite', pricePerNight: 429, capacity: 2, amenities: ['Wi-Fi', 'Work Desk', 'Lounge Access', 'Mini Bar'], images: ['https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800'], isAvailable: true, featured: true, rating: 4.8, numReviews: 67, createdAt: new Date().toISOString(),
  },
  {
    id: '6', title: 'Classic Single Room', description: 'Everything you need for a comfortable solo stay in a thoughtfully designed space.', roomType: 'single', pricePerNight: 99, capacity: 1, amenities: ['Wi-Fi', 'Smart TV', 'Coffee Maker', 'Safe'], images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'], isAvailable: true, featured: true, rating: 4.6, numReviews: 312, createdAt: new Date().toISOString(),
  },
];
