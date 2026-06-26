import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { userController } from '../controllers/user.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { Role } from '../types';
import {
  updateBookingStatusSchema,
  bookingQuerySchema,
} from '../validators/booking.validator';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize(Role.ADMIN));

// Booking management
router.get(
  '/bookings',
  validate(bookingQuerySchema, 'query'),
  bookingController.getAllBookings
);

router.put(
  '/bookings/:id/status',
  validate(updateBookingStatusSchema),
  bookingController.updateStatus
);

// User management
router.get('/users', userController.getAllUsers);

router.put('/users/:id/role', userController.updateRole);

router.put('/users/:id/suspend', userController.suspendUser);

// Dashboard stats
router.get('/stats', bookingController.getStats);

export default router;
