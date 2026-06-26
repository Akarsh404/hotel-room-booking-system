import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { RefreshToken } from '../models/RefreshToken';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';
import { RegisterInput } from '../validators/auth.validator';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface AuthResponse {
  user: IUser;
  accessToken: string;
  refreshToken: string;
}

const generateAccessToken = (userId: string, role: string): string => {
  return jwt.sign({ userId, role }, env.ACCESS_TOKEN_SECRET, {
    expiresIn: '15m',
  });
};

const generateAndStoreRefreshToken = async (
  userId: string
): Promise<string> => {
  const rawToken = crypto.randomBytes(40).toString('hex');
  const hashedToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await RefreshToken.create({
    token: hashedToken,
    user: userId,
    expiresAt,
  });

  return rawToken;
};

const generateTokenPair = async (
  userId: string,
  role: string
): Promise<TokenPair> => {
  const accessToken = generateAccessToken(userId, role);
  const refreshToken = await generateAndStoreRefreshToken(userId);
  return { accessToken, refreshToken };
};

export const authService = {
  async register(
    data: Omit<RegisterInput, 'confirmPassword'>
  ): Promise<AuthResponse> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    const { accessToken, refreshToken } = await generateTokenPair(
      user._id.toString(),
      user.role
    );

    return { user, accessToken, refreshToken };
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (!user.isActive) {
      throw new AppError('Your account has been suspended.', 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const { accessToken, refreshToken } = await generateTokenPair(
      user._id.toString(),
      user.role
    );

    // Remove password from response
    user.password = undefined as unknown as string;

    return { user, accessToken, refreshToken };
  },

  async refreshToken(
    rawToken: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    if (!rawToken) {
      throw new AppError('Refresh token is required.', 400);
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const storedToken = await RefreshToken.findOne({ token: hashedToken });

    if (!storedToken) {
      throw new AppError('Invalid or expired refresh token.', 401);
    }

    if (storedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw new AppError('Refresh token has expired.', 401);
    }

    const user = await User.findById(storedToken.user);
    if (!user) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw new AppError('User not found.', 401);
    }

    if (!user.isActive) {
      await RefreshToken.deleteMany({ user: user._id });
      throw new AppError('Your account has been suspended.', 403);
    }

    // Rotate: delete old token, create new one
    await RefreshToken.deleteOne({ _id: storedToken._id });

    const { accessToken, refreshToken } = await generateTokenPair(
      user._id.toString(),
      user.role
    );

    return { accessToken, refreshToken };
  },

  async logout(rawToken: string): Promise<void> {
    if (!rawToken) return;

    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    await RefreshToken.deleteOne({ token: hashedToken });
  },

  async logoutAll(userId: string): Promise<void> {
    await RefreshToken.deleteMany({ user: userId });
  },
};
