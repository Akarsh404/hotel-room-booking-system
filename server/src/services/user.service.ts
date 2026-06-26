import { User, IUser } from '../models/User';
import { AppError } from '../utils/AppError';
import { PaginatedResult, Role } from '../types';

export const userService = {
  async getProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return user;
  },

  async updateProfile(
    userId: string,
    data: { name?: string; email?: string; phone?: string; avatar?: string }
  ): Promise<IUser> {
    // If email is being updated, check for duplicates
    if (data.email) {
      const existing = await User.findOne({
        email: data.email,
        _id: { $ne: userId },
      });
      if (existing) {
        throw new AppError('This email is already in use.', 409);
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    return user;
  },

  async updatePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Current password is incorrect.', 400);
    }

    user.password = newPassword;
    await user.save();
  },

  async getAllUsers(
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Promise<PaginatedResult<IUser>> {
    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async updateUserRole(userId: string, role: Role): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.role = role;
    await user.save();

    return user;
  },

  async suspendUser(userId: string, isActive: boolean): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (user.role === Role.ADMIN) {
      throw new AppError('Cannot suspend an admin user.', 400);
    }

    user.isActive = isActive;
    await user.save();

    return user;
  },
};
