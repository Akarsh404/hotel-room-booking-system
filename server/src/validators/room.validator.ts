import { z } from 'zod';
import { RoomType } from '../types';

export const createRoomSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title cannot exceed 100 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters'),
  roomType: z.nativeEnum(RoomType, {
    errorMap: () => ({
      message: `Room type must be one of: ${Object.values(RoomType).join(', ')}`,
    }),
  }),
  pricePerNight: z
    .number()
    .positive('Price must be a positive number')
    .max(100000, 'Price cannot exceed 100,000'),
  capacity: z
    .number()
    .int('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(10, 'Capacity cannot exceed 10'),
  amenities: z.array(z.string().trim()).default([]),
  images: z.array(z.string().url('Each image must be a valid URL')).default([]),
  isAvailable: z.boolean().default(true),
  featured: z.boolean().default(false),
  rating: z.number().min(0).max(5).default(0),
  numReviews: z.number().int().min(0).default(0),
});

export const updateRoomSchema = createRoomSchema.partial();

export const roomQuerySchema = z.object({
  roomType: z.nativeEnum(RoomType).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  capacity: z.coerce.number().int().min(1).optional(),
  search: z.string().trim().optional(),
  featured: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  isAvailable: z
    .string()
    .optional()
    .transform((val) => (val === undefined ? undefined : val === 'true')),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z
    .string()
    .trim()
    .default('-createdAt'),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type RoomQueryInput = z.infer<typeof roomQuerySchema>;
