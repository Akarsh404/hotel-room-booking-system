// ============================================================
// Hotel Booking System — TypeScript Type Definitions
// ============================================================

// ----- Enums / Union Types -----

export type RoomType = 'single' | 'double' | 'suite' | 'deluxe' | 'penthouse';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type UserRole = 'user' | 'admin';

// ----- Core Models -----

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Room {
  id: string;
  _id?: string;
  title: string;
  description: string;
  roomType: RoomType;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
  featured?: boolean;
  rating?: number;
  numReviews?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Booking {
  id: string;
  _id?: string;
  user: User | string;
  room: Room | string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  specialRequests?: string;
  createdAt: string;
  updatedAt?: string;
}

// ----- API Response Types -----

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string> | string[];
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ----- Auth -----

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

// ----- Filters & Queries -----

export interface RoomFilters {
  type?: RoomType;
  minPrice?: number;
  maxPrice?: number;
  capacity?: number;
  search?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface BookingFilters {
  status?: BookingStatus;
  page?: number;
  limit?: number;
}

// ----- Dashboard -----

export interface DashboardStats {
  totalUsers: number;
  totalRooms: number;
  totalBookings: number;
  revenue: number;
  recentBookings: Booking[];
}

export interface UserDashboardStats {
  upcomingBookings: number;
  totalBookings: number;
  totalSpent: number;
  recentBookings: Booking[];
}

// ----- Form Types -----

export interface CreateBookingData {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  specialRequests?: string;
}

export interface CreateRoomData {
  title: string;
  description: string;
  roomType: RoomType;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  images: string[];
  featured?: boolean;
}

export interface UpdateProfileData {
  name?: string;
  email?: string;
  phone?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}
