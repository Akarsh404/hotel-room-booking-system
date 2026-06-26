import { Room, IRoom } from '../models/Room';
import { Booking } from '../models/Booking';
import { AppError } from '../utils/AppError';
import { BookingStatus } from '../types';
import {
  CreateRoomInput,
  UpdateRoomInput,
  RoomQueryInput,
} from '../validators/room.validator';
import { PaginatedResult } from '../types';

export const roomService = {
  async getAllRooms(query: RoomQueryInput): Promise<PaginatedResult<IRoom>> {
    const {
      roomType,
      minPrice,
      maxPrice,
      capacity,
      search,
      featured,
      isAvailable,
      page,
      limit,
      sort,
    } = query;

    const filter: Record<string, unknown> = {};

    if (roomType) filter.roomType = roomType;
    if (capacity) filter.capacity = { $gte: capacity };
    if (featured) filter.featured = true;
    if (isAvailable !== undefined) filter.isAvailable = isAvailable;

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerNight = {};
      if (minPrice !== undefined)
        (filter.pricePerNight as Record<string, number>).$gte = minPrice;
      if (maxPrice !== undefined)
        (filter.pricePerNight as Record<string, number>).$lte = maxPrice;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort string for Mongoose
    const sortStr = sort || '-createdAt';

    const total = await Room.countDocuments(filter);
    const rooms = await Room.find(filter)
      .sort(sortStr)
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: rooms,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getRoomById(id: string): Promise<IRoom> {
    const room = await Room.findById(id);
    if (!room) {
      throw new AppError('Room not found.', 404);
    }
    return room;
  },

  async createRoom(data: CreateRoomInput): Promise<IRoom> {
    const room = await Room.create(data);
    return room;
  },

  async updateRoom(id: string, data: UpdateRoomInput): Promise<IRoom> {
    const room = await Room.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!room) {
      throw new AppError('Room not found.', 404);
    }

    return room;
  },

  async deleteRoom(id: string): Promise<void> {
    const room = await Room.findById(id);
    if (!room) {
      throw new AppError('Room not found.', 404);
    }

    // Check for active bookings
    const activeBookings = await Booking.countDocuments({
      room: id,
      status: { $in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      checkOut: { $gte: new Date() },
    });

    if (activeBookings > 0) {
      throw new AppError(
        'Cannot delete room with active bookings. Cancel or complete them first.',
        400
      );
    }

    await Room.findByIdAndDelete(id);
  },

  async getFeaturedRooms(): Promise<IRoom[]> {
    const rooms = await Room.find({ featured: true, isAvailable: true })
      .sort({ rating: -1 })
      .limit(6);
    return rooms;
  },
};
