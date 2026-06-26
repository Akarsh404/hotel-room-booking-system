import { Router } from 'express';
import { roomController } from '../controllers/room.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { Role } from '../types';
import {
  createRoomSchema,
  updateRoomSchema,
  roomQuerySchema,
} from '../validators/room.validator';

const router = Router();

// Public routes
router.get('/featured', roomController.getFeatured);
router.get('/', validate(roomQuerySchema, 'query'), roomController.getAll);
router.get('/:id', roomController.getById);

// Admin routes
router.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validate(createRoomSchema),
  roomController.create
);

router.put(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(updateRoomSchema),
  roomController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  roomController.delete
);

export default router;
