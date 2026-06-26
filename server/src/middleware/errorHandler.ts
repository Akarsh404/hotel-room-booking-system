import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

interface MongooseValidationError {
  name: string;
  errors: Record<string, { message: string }>;
}

interface MongooseCastError {
  name: string;
  kind: string;
  value: unknown;
  path: string;
}

interface MongooseDuplicateKeyError {
  code: number;
  keyValue: Record<string, unknown>;
}

const handleMongooseValidationError = (
  err: MongooseValidationError
): AppError => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('. ')}`, 400);
};

const handleCastError = (err: MongooseCastError): AppError => {
  return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
};

const handleDuplicateKeyError = (
  err: MongooseDuplicateKeyError
): AppError => {
  const field = Object.keys(err.keyValue)[0];
  return new AppError(
    `Duplicate value for '${field}'. This ${field} is already in use.`,
    409
  );
};

const handleJWTError = (): AppError =>
  new AppError('Invalid token. Please log in again.', 401);

const handleJWTExpiredError = (): AppError =>
  new AppError('Token has expired. Please log in again.', 401);

export const errorHandler = (
  err: Error & Partial<AppError & MongooseCastError & MongooseDuplicateKeyError & MongooseValidationError>,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;

  // Mongoose Validation Error
  if (err.name === 'ValidationError' && err.errors) {
    error = handleMongooseValidationError(err as MongooseValidationError) as typeof err;
  }

  // Mongoose Cast Error (invalid ObjectId)
  if (err.name === 'CastError') {
    error = handleCastError(err as unknown as MongooseCastError) as typeof err;
  }

  // MongoDB Duplicate Key Error
  if (err.code === 11000) {
    error = handleDuplicateKeyError(err as MongooseDuplicateKeyError) as typeof err;
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    error = handleJWTError() as typeof err;
  }

  if (err.name === 'TokenExpiredError') {
    error = handleJWTExpiredError() as typeof err;
  }

  const statusCode = (error as AppError).statusCode || 500;
  const status = (error as AppError).status || 'error';
  const isOperational = (error as AppError).isOperational || false;

  // Log non-operational errors
  if (!isOperational) {
    console.error('💥 UNEXPECTED ERROR:', err);
  }

  if (env.NODE_ENV === 'development') {
    res.status(statusCode).json({
      success: false,
      status,
      message: error.message,
      stack: error.stack,
      error: error,
    });
    return;
  }

  // Production
  if (isOperational) {
    res.status(statusCode).json({
      success: false,
      status,
      message: error.message,
    });
    return;
  }

  // Non-operational errors in production: don't leak details
  res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong. Please try again later.',
  });
};
