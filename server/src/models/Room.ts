import mongoose, { Schema, Document, Model } from 'mongoose';
import { RoomType } from '../types';

export interface IRoom extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  roomType: RoomType;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
  featured: boolean;
  rating: number;
  numReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

const roomSchema = new Schema<IRoom>(
  {
    title: {
      type: String,
      required: [true, 'Room title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Room description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: Object.values(RoomType),
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price cannot be negative'],
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [10, 'Capacity cannot exceed 10'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be below 0'],
      max: [5, 'Rating cannot exceed 5'],
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transform(_doc, ret: any) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

roomSchema.index({ roomType: 1 });
roomSchema.index({ pricePerNight: 1 });
roomSchema.index({ title: 'text', description: 'text' });

export const Room: Model<IRoom> = mongoose.model<IRoom>('Room', roomSchema);
