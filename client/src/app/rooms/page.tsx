'use client';

import { useState, useCallback } from 'react';
import { useRooms } from '@/hooks/useRooms';
import type { RoomFilters } from '@/types';
import RoomGrid from '@/components/rooms/RoomGrid';
import RoomFiltersPanel from '@/components/rooms/RoomFilters';
import SearchBar from '@/components/rooms/SearchBar';
import Pagination from '@/components/ui/Pagination';

export default function RoomsPage() {
  const [filters, setFilters] = useState<RoomFilters>({ page: 1, limit: 9 });
  const { rooms, pagination, isLoading, fetchRooms } = useRooms(filters);
  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = useCallback((newFilters: RoomFilters) => {
    setFilters(newFilters);
    fetchRooms(newFilters);
  }, [fetchRooms]);

  const handleReset = useCallback(() => {
    const resetFilters = { page: 1, limit: 9 };
    setFilters(resetFilters);
    fetchRooms(resetFilters);
  }, [fetchRooms]);

  const handleSearch = useCallback((search: string) => {
    const newFilters = { ...filters, search, page: 1 };
    setFilters(newFilters);
    fetchRooms(newFilters);
  }, [filters, fetchRooms]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Browse Rooms</h1>
          <p className="text-gray-500 mt-1">Find the perfect room for your stay</p>
        </div>

        {/* Search + Filter Toggle */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1">
            <SearchBar value={filters.search || ''} onChange={handleSearch} />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden p-3 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          </button>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className={`w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
            <RoomFiltersPanel filters={filters} onChange={handleFilterChange} onReset={handleReset} />
          </aside>

          {/* Room Grid */}
          <div className="flex-1">
            <RoomGrid rooms={rooms} isLoading={isLoading} />
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(page) => handleFilterChange({ ...filters, page })}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
