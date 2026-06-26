import { Booking, IBooking } from '../models/Booking';
import { Room } from '../models/Room';
import { AppError } from '../utils/AppError';
import { BookingStatus, PaginatedResult } from '../types';
import { CreateBookingInput, BookingQueryInput } from '../validators/booking.validator';

const checkOverlap = async (
  roomId: string,
  checkIn: Date,
  checkOut: Date,
  excludeBookingId?: string
): Promise<boolean> => {
  const filter: Record<string, unknown> = {
    room: roomId,
    status: { $in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };

  if (excludeBookingId) {
    filter._id = { $ne: excludeBookingId };
  }

  const overlapping = await Booking.findOne(filter);
  return !!overlapping;
};

export const bookingService = {
  async createBooking(
    userId: string,
    data: CreateBookingInput
  ): Promise<IBooking> {
    const room = await Room.findById(data.roomId);
    if (!room) {
      throw new AppError('Room not found.', 404);
    }

    if (!room.isAvailable) {
      throw new AppError('This room is not available for booking.', 400);
    }

    if (data.guests > room.capacity) {
      throw new AppError(
        `This room has a maximum capacity of ${room.capacity} guests.`,
        400
      );
    }

    const checkIn = new Date(data.checkIn);
    const checkOut = new Date(data.checkOut);

    const hasOverlap = await checkOverlap(data.roomId, checkIn, checkOut);
    if (hasOverlap) {
      throw new AppError(
        'Room is already booked for the selected dates.',
        409
      );
    }

    // Calculate total price
    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = room.pricePerNight * nights;

    const booking = await Booking.create({
      user: userId,
      room: data.roomId,
      checkIn,
      checkOut,
      guests: data.guests,
      totalPrice,
      status: BookingStatus.PENDING,
      specialRequests: data.specialRequests,
    });

    return booking.populate(['room', 'user']);
  },

  async getUserBookings(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResult<IBooking>> {
    const total = await Booking.countDocuments({ user: userId });
    const bookings = await Booking.find({ user: userId })
      .populate('room')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: bookings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getBookingById(id: string): Promise<IBooking> {
    const booking = await Booking.findById(id)
      .populate('room')
      .populate('user', 'name email phone');

    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }

    return booking;
  },

  async cancelBooking(id: string, userId: string): Promise<IBooking> {
    const booking = await Booking.findById(id);
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }

    // Verify ownership
    if (booking.user.toString() !== userId) {
      throw new AppError('You can only cancel your own bookings.', 403);
    }

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.CONFIRMED
    ) {
      throw new AppError(
        `Cannot cancel a booking with status '${booking.status}'.`,
        400
      );
    }

    booking.status = BookingStatus.CANCELLED;
    await booking.save();

    return booking.populate('room');
  },

  async getAllBookings(
    query: BookingQueryInput
  ): Promise<PaginatedResult<IBooking>> {
    const { status, page, limit } = query;

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate('room')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: bookings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async updateBookingStatus(
    id: string,
    status: BookingStatus
  ): Promise<IBooking> {
    const booking = await Booking.findById(id);
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }

    // Validate status transitions
    const validTransitions: Record<string, BookingStatus[]> = {
      [BookingStatus.PENDING]: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
      [BookingStatus.CONFIRMED]: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
      [BookingStatus.CANCELLED]: [],
      [BookingStatus.COMPLETED]: [],
    };

    const allowed = validTransitions[booking.status];
    if (!allowed || !allowed.includes(status)) {
      throw new AppError(
        `Cannot transition from '${booking.status}' to '${status}'.`,
        400
      );
    }

    booking.status = status;
    await booking.save();

    return booking.populate(['room', 'user']);
  },

  async checkAvailability(
    roomId: string,
    checkIn: Date,
    checkOut: Date
  ): Promise<{ available: boolean }> {
    const room = await Room.findById(roomId);
    if (!room) {
      throw new AppError('Room not found.', 404);
    }

    if (!room.isAvailable) {
      return { available: false };
    }

    const hasOverlap = await checkOverlap(roomId, checkIn, checkOut);
    return { available: !hasOverlap };
  },

  async getBookingStats(): Promise<{
    totalBookings: number;
    totalRevenue: number;
    statusCounts: Record<string, number>;
    recentBookings: IBooking[];
  }> {
    const [totalBookings, totalRevenueResult, statusCounts, recentBookings] =
      await Promise.all([
        Booking.countDocuments(),
        Booking.aggregate([
          {
            $match: {
              status: {
                $in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
              },
            },
          },
          { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]),
        Booking.aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Booking.find()
          .populate('room', 'title roomType')
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

    const statusMap: Record<string, number> = {};
    statusCounts.forEach(
      (item: { _id: string; count: number }) =>
        (statusMap[item._id] = item.count)
    );

    return {
      totalBookings,
      totalRevenue: totalRevenueResult[0]?.total || 0,
      statusCounts: statusMap,
      recentBookings,
    };
  },
};
