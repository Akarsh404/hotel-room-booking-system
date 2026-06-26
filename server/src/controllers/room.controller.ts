import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { roomService } from '../services/room.service';

export const roomController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const result = await roomService.getAllRooms(req.query as never);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const room = await roomService.getRoomById(String(req.params.id));

    res.status(200).json({
      success: true,
      data: room,
    });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const room = await roomService.createRoom(req.body);

    res.status(201).json({
      success: true,
      data: room,
    });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const room = await roomService.updateRoom(String(req.params.id), req.body);

    res.status(200).json({
      success: true,
      data: room,
    });
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    await roomService.deleteRoom(String(req.params.id));

    res.status(200).json({
      success: true,
      message: 'Room deleted successfully.',
    });
  }),

  getFeatured: asyncHandler(async (_req: Request, res: Response) => {
    const rooms = await roomService.getFeaturedRooms();

    res.status(200).json({
      success: true,
      data: rooms,
    });
  }),
};
