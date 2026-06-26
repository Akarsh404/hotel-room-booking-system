import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { bookingService } from '../services/booking.service';
import { AppError } from '../utils/AppError';

export const bookingController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const booking = await bookingService.createBooking(
      req.user._id.toString(),
      req.body
    );

    res.status(201).json({
      success: true,
      data: booking,
    });
  }),

  getUserBookings: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await bookingService.getUserBookings(
      req.user._id.toString(),
      page,
      limit
    );

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const booking = await bookingService.getBookingById(String(req.params.id));

    // Non-admin users can only view their own bookings
    if (
      req.user.role !== 'admin' &&
      booking.user.toString() !== req.user._id.toString()
    ) {
      throw new AppError('You can only view your own bookings.', 403);
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  }),

  cancel: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const booking = await bookingService.cancelBooking(
      String(req.params.id),
      req.user._id.toString()
    );

    res.status(200).json({
      success: true,
      data: booking,
    });
  }),

  getAllBookings: asyncHandler(async (req: Request, res: Response) => {
    const result = await bookingService.getAllBookings(req.query as never);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  }),

  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const booking = await bookingService.updateBookingStatus(
      String(req.params.id),
      req.body.status
    );

    res.status(200).json({
      success: true,
      data: booking,
    });
  }),

  checkAvailability: asyncHandler(async (req: Request, res: Response) => {
    const { roomId, checkIn, checkOut } = req.query;

    const result = await bookingService.checkAvailability(
      roomId as string,
      new Date(checkIn as string),
      new Date(checkOut as string)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  }),

  getStats: asyncHandler(async (_req: Request, res: Response) => {
    const stats = await bookingService.getBookingStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  }),
};
