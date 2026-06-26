import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import {
  createBookingSchema,
  checkAvailabilitySchema,
} from '../validators/booking.validator';

const router = Router();

// Public
router.get(
  '/check-availability',
  validate(checkAvailabilitySchema, 'query'),
  bookingController.checkAvailability
);

// Authenticated routes
router.post(
  '/',
  authenticate,
  validate(createBookingSchema),
  bookingController.create
);

router.get('/my', authenticate, bookingController.getUserBookings);

router.get('/:id', authenticate, bookingController.getById);

router.put('/:id/cancel', authenticate, bookingController.cancel);

export default router;
