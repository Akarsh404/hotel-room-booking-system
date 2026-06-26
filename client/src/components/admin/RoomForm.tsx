'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { useToast } from '@/components/ui/Toast';
import type { CreateRoomData, Room } from '@/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';

interface RoomFormProps {
  room?: Room;
  isEdit?: boolean;
}

export default function RoomForm({ room, isEdit }: RoomFormProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateRoomData>({
    title: room?.title || '',
    description: room?.description || '',
    roomType: room?.roomType || 'double',
    pricePerNight: room?.pricePerNight || 0,
    capacity: room?.capacity || 2,
    amenities: room?.amenities || [],
    images: room?.images || [''],
    featured: room?.featured || false,
  });
  const [amenityInput, setAmenityInput] = useState('');

  const handleChange = (field: keyof CreateRoomData, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addAmenity = () => {
    if (amenityInput.trim() && !formData.amenities.includes(amenityInput.trim())) {
      setFormData(prev => ({ ...prev, amenities: [...prev.amenities, amenityInput.trim()] }));
      setAmenityInput('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({ ...prev, amenities: prev.amenities.filter(a => a !== amenity) }));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  const addImageField = () => {
    setFormData(prev => ({ ...prev, images: [...prev.images, ''] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = { ...formData, images: formData.images.filter(Boolean) };
      const res = isEdit && room
        ? await api.put<Room>(`/api/rooms/${room.id || room._id}`, data)
        : await api.post<Room>('/api/rooms', data);

      if (res.success) {
        addToast('success', isEdit ? 'Room Updated' : 'Room Created', `"${formData.title}" has been ${isEdit ? 'updated' : 'created'}.`);
        router.push('/admin/rooms');
      } else {
        addToast('error', 'Error', res.message || 'Failed to save room.');
      }
    } catch {
      addToast('error', 'Error', 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <Input label="Title" required value={formData.title} onChange={e => handleChange('title', e.target.value)} placeholder="e.g. Ocean View Suite" />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
        <textarea
          value={formData.description}
          onChange={e => handleChange('description', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
          placeholder="Describe the room..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select label="Room Type" value={formData.roomType} onChange={e => handleChange('roomType', e.target.value)}>
          <option value="single">Single</option>
          <option value="double">Double</option>
          <option value="suite">Suite</option>
          <option value="deluxe">Deluxe</option>
          <option value="penthouse">Penthouse</option>
        </Select>
        <Input label="Capacity" type="number" min={1} max={10} value={formData.capacity} onChange={e => handleChange('capacity', Number(e.target.value))} />
      </div>

      <Input label="Price Per Night ($)" type="number" min={1} value={formData.pricePerNight} onChange={e => handleChange('pricePerNight', Number(e.target.value))} />

      {/* Amenities */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Amenities</label>
        <div className="flex gap-2 mb-2">
          <input
            value={amenityInput}
            onChange={e => setAmenityInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
            placeholder="Add amenity..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
          <Button type="button" variant="outline" size="md" onClick={addAmenity}>Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.amenities.map(a => (
            <span key={a} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-sm">
              {a}
              <button type="button" onClick={() => removeAmenity(a)} className="text-indigo-400 hover:text-indigo-600">×</button>
            </span>
          ))}
        </div>
      </div>

      {/* Images */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URLs</label>
        <div className="space-y-2">
          {formData.images.map((img, i) => (
            <input key={i} value={img} onChange={e => handleImageChange(i, e.target.value)} placeholder="https://images.unsplash.com/..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
          ))}
        </div>
        <button type="button" onClick={addImageField} className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium">+ Add another image</button>
      </div>

      {/* Featured */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={formData.featured} onChange={e => handleChange('featured', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
        <span className="text-sm text-gray-700">Featured Room</span>
      </label>

      <div className="flex gap-3 pt-4">
        <Button type="submit" loading={loading}>{isEdit ? 'Update Room' : 'Create Room'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
