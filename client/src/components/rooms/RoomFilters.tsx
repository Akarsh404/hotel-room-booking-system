'use client';

import type { RoomFilters, RoomType } from '@/types';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import Input from '@/components/ui/Input';

interface RoomFiltersProps {
  filters: RoomFilters;
  onChange: (filters: RoomFilters) => void;
  onReset: () => void;
}

export default function RoomFiltersPanel({ filters, onChange, onReset }: RoomFiltersProps) {
  const handleChange = (key: keyof RoomFilters, value: string | number | undefined) => {
    onChange({ ...filters, [key]: value || undefined, page: 1 });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        <button
          onClick={onReset}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          Reset All
        </button>
      </div>

      <Select
        label="Room Type"
        value={filters.type || ''}
        onChange={(e) => handleChange('type', e.target.value as RoomType)}
      >
        <option value="">All Types</option>
        <option value="single">Single Room</option>
        <option value="double">Double Room</option>
        <option value="suite">Suite</option>
        <option value="deluxe">Deluxe Room</option>
        <option value="penthouse">Penthouse</option>
      </Select>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Min Price"
          type="number"
          placeholder="$0"
          value={filters.minPrice || ''}
          onChange={(e) => handleChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
        />
        <Input
          label="Max Price"
          type="number"
          placeholder="$999"
          value={filters.maxPrice || ''}
          onChange={(e) => handleChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>

      <Select
        label="Guests"
        value={filters.capacity || ''}
        onChange={(e) => handleChange('capacity', e.target.value ? Number(e.target.value) : undefined)}
      >
        <option value="">Any</option>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <option key={n} value={n}>{n}+ {n === 1 ? 'Guest' : 'Guests'}</option>
        ))}
      </Select>

      <Select
        label="Sort By"
        value={filters.sort || ''}
        onChange={(e) => handleChange('sort', e.target.value)}
      >
        <option value="">Default</option>
        <option value="pricePerNight">Price: Low to High</option>
        <option value="-pricePerNight">Price: High to Low</option>
        <option value="-rating">Highest Rated</option>
        <option value="-createdAt">Newest First</option>
      </Select>

      <Button onClick={() => onChange(filters)} fullWidth variant="primary">
        Apply Filters
      </Button>
    </div>
  );
}
