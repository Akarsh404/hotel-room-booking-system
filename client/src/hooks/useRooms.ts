'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import type { PaginatedResponse, Room, RoomFilters } from '@/types';

interface UseRoomsResult {
  rooms: Room[];
  pagination: { page: number; limit: number; total: number; totalPages: number } | null;
  isLoading: boolean;
  error: string | null;
  fetchRooms: (filters?: RoomFilters) => Promise<void>;
}

export function useRooms(initialFilters?: RoomFilters): UseRoomsResult {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [pagination, setPagination] = useState<UseRoomsResult['pagination']>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async (filters?: RoomFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number | boolean | undefined> = {};
      if (filters?.type) params.type = filters.type;
      if (filters?.minPrice) params.minPrice = filters.minPrice;
      if (filters?.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters?.capacity) params.capacity = filters.capacity;
      if (filters?.search) params.search = filters.search;
      if (filters?.featured !== undefined) params.featured = filters.featured;
      if (filters?.page) params.page = filters.page;
      if (filters?.limit) params.limit = filters.limit;
      if (filters?.sort) params.sort = filters.sort;

      const res = await api.get<Room[]>('/api/rooms', { params }) as PaginatedResponse<Room>;
      if (res.success) {
        setRooms(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } else {
        setError(res.message || 'Failed to load rooms');
      }
    } catch {
      setError('Failed to load rooms');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { rooms, pagination, isLoading, error, fetchRooms };
}

interface UseRoomResult {
  room: Room | null;
  isLoading: boolean;
  error: string | null;
}

export function useRoom(id: string): UseRoomResult {
  const [room, setRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      setIsLoading(true);
      try {
        const res = await api.get<Room>(`/api/rooms/${id}`);
        if (!cancelled) {
          if (res.success && res.data) {
            setRoom(res.data);
          } else {
            setError(res.message || 'Room not found');
          }
        }
      } catch {
        if (!cancelled) setError('Failed to load room');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [id]);

  return { room, isLoading, error };
}
