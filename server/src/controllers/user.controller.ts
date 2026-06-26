import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { userService } from '../services/user.service';
import { AppError } from '../utils/AppError';

export const userController = {
  getProfile: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const user = await userService.getProfile(req.user._id.toString());

    res.status(200).json({
      success: true,
      data: user,
    });
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const { name, email, phone, avatar } = req.body;
    const user = await userService.updateProfile(req.user._id.toString(), {
      name,
      email,
      phone,
      avatar,
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  }),

  updatePassword: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    const { currentPassword, newPassword } = req.body;
    await userService.updatePassword(
      req.user._id.toString(),
      currentPassword,
      newPassword
    );

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  }),

  getAllUsers: asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string | undefined;

    const result = await userService.getAllUsers(page, limit, search);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  }),

  updateRole: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.updateUserRole(
      String(req.params.id),
      req.body.role
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  }),

  suspendUser: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.suspendUser(
      String(req.params.id),
      req.body.isActive
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  }),
};
