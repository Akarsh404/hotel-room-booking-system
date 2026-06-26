import { z } from 'zod';
import { BookingStatus } from '../types';

export const createBookingSchema = z
  .object({
    roomId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid room ID'),
    checkIn: z.coerce.date().refine(
      (date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
      },
      { message: 'Check-in date must be today or in the future' }
    ),
    checkOut: z.coerce.date(),
    guests: z
      .number()
      .int('Number of guests must be a whole number')
      .min(1, 'At least 1 guest is required')
      .max(10, 'Maximum 10 guests allowed'),
    specialRequests: z
      .string()
      .trim()
      .max(500, 'Special requests cannot exceed 500 characters')
      .optional(),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: 'Check-out date must be after check-in date',
    path: ['checkOut'],
  });

export const updateBookingStatusSchema = z.object({
  status: z.nativeEnum(BookingStatus, {
    errorMap: () => ({
      message: `Status must be one of: ${Object.values(BookingStatus).join(', ')}`,
    }),
  }),
});

export const checkAvailabilitySchema = z.object({
  roomId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid room ID'),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
});

export const bookingQuerySchema = z.object({
  status: z.nativeEnum(BookingStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
export type CheckAvailabilityInput = z.infer<typeof checkAvailabilitySchema>;
export type BookingQueryInput = z.infer<typeof bookingQuerySchema>;
