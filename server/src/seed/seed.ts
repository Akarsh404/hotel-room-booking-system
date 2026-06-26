import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { Room } from '../models/Room';
import { Booking } from '../models/Booking';
import { RefreshToken } from '../models/RefreshToken';
import { Role, RoomType } from '../types';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env');
  process.exit(1);
}

const rooms = [
  {
    title: 'Cozy Single Room',
    description:
      'A warm and inviting single room perfect for solo travelers. Features a comfortable queen-size bed, work desk, and a modern en-suite bathroom. Enjoy complimentary Wi-Fi and a stunning city view from your window.',
    roomType: RoomType.SINGLE,
    pricePerNight: 99,
    capacity: 1,
    amenities: ['Free Wi-Fi', 'Air Conditioning', 'TV', 'Work Desk', 'Mini Fridge', 'Room Service'],
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
    ],
    isAvailable: true,
    featured: false,
    rating: 4.2,
    numReviews: 45,
  },
  {
    title: 'Classic Single Retreat',
    description:
      'Unwind in this elegant single room with plush bedding, blackout curtains, and a walk-in rain shower. Ideal for business travelers who need comfort and quiet after a long day.',
    roomType: RoomType.SINGLE,
    pricePerNight: 119,
    capacity: 1,
    amenities: ['Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Safe Box', 'Coffee Maker', 'Iron'],
    images: [
      'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?w=800',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
    ],
    isAvailable: true,
    featured: false,
    rating: 4.0,
    numReviews: 32,
  },
  {
    title: 'Spacious Double Room',
    description:
      'A beautifully appointed double room offering ample space for couples or friends. Features two plush double beds, a seating area, and large windows flooding the room with natural light.',
    roomType: RoomType.DOUBLE,
    pricePerNight: 179,
    capacity: 2,
    amenities: ['Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Mini Bar', 'Coffee Maker', 'Balcony', 'Room Service'],
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800',
    ],
    isAvailable: true,
    featured: true,
    rating: 4.5,
    numReviews: 78,
  },
  {
    title: 'Garden View Double',
    description:
      'Wake up to lush garden views in this charming double room. Decorated with natural tones and local artwork, it provides a serene escape. Includes a private terrace for morning coffee.',
    roomType: RoomType.DOUBLE,
    pricePerNight: 199,
    capacity: 3,
    amenities: ['Free Wi-Fi', 'Air Conditioning', 'TV', 'Private Terrace', 'Garden View', 'Minibar', 'Bathrobe'],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',
    ],
    isAvailable: true,
    featured: true,
    rating: 4.6,
    numReviews: 64,
  },
  {
    title: 'Ocean View Suite',
    description:
      'An expansive suite with breathtaking panoramic ocean views. Features a separate living area, king-size bed, marble bathroom with jacuzzi tub, and a private balcony. Perfect for a luxurious getaway.',
    roomType: RoomType.SUITE,
    pricePerNight: 349,
    capacity: 2,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Mini Bar', 'Jacuzzi',
      'Ocean View', 'Balcony', 'Room Service', 'Bathrobe & Slippers', 'Coffee Machine',
    ],
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800',
    ],
    isAvailable: true,
    featured: true,
    rating: 4.8,
    numReviews: 112,
  },
  {
    title: 'Executive Business Suite',
    description:
      'Tailored for the discerning business executive, this suite offers a dedicated office space, ergonomic chair, high-speed internet, and a separate lounge area. Complimentary access to the executive lounge.',
    roomType: RoomType.SUITE,
    pricePerNight: 399,
    capacity: 2,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Office Desk', 'Printer Access',
      'Executive Lounge', 'Mini Bar', 'Room Service', 'Nespresso Machine', 'Pressing Service',
    ],
    images: [
      'https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=800',
      'https://images.unsplash.com/photo-1587985064135-0366536eab42?w=800',
    ],
    isAvailable: true,
    featured: false,
    rating: 4.7,
    numReviews: 89,
  },
  {
    title: 'Grand Deluxe King',
    description:
      'Indulge in refined luxury with this grand deluxe room. Featuring a king-size bed with premium linens, a spacious marble bathroom, walk-in closet, and floor-to-ceiling windows with city skyline views.',
    roomType: RoomType.DELUXE,
    pricePerNight: 449,
    capacity: 2,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Mini Bar', 'Walk-in Closet',
      'Marble Bathroom', 'City View', 'Room Service', 'Concierge', 'Nespresso Machine',
    ],
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800',
    ],
    isAvailable: true,
    featured: true,
    rating: 4.9,
    numReviews: 156,
  },
  {
    title: 'Deluxe Family Room',
    description:
      'A thoughtfully designed family room with ample space for parents and children alike. Two queen beds, a play corner, child-safe amenities, and an adjoining kids bathroom make this the perfect family choice.',
    roomType: RoomType.DELUXE,
    pricePerNight: 399,
    capacity: 4,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Mini Fridge', 'Kids Corner',
      'Extra Beds Available', 'Room Service', 'Baby Crib Available', 'Board Games',
    ],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',
    ],
    isAvailable: true,
    featured: false,
    rating: 4.4,
    numReviews: 73,
  },
  {
    title: 'Deluxe Honeymoon Suite',
    description:
      'Romance awaits in our exclusive honeymoon suite. Features a four-poster king bed draped in silk, rose petal turndown service, champagne on arrival, couples spa bath, and a private moonlit terrace.',
    roomType: RoomType.DELUXE,
    pricePerNight: 549,
    capacity: 2,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Champagne', 'Couples Spa Bath',
      'Private Terrace', 'Room Service', 'Breakfast in Bed', 'Rose Petal Service', 'Late Checkout',
    ],
    images: [
      'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    ],
    isAvailable: true,
    featured: true,
    rating: 4.9,
    numReviews: 201,
  },
  {
    title: 'Royal Penthouse',
    description:
      'The crown jewel of our hotel. This lavish penthouse spans the entire top floor with 360-degree views, a private elevator, personal butler service, gourmet kitchen, grand piano, and a rooftop infinity pool.',
    roomType: RoomType.PENTHOUSE,
    pricePerNight: 999,
    capacity: 4,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Elevator', 'Butler Service',
      'Rooftop Pool', 'Gourmet Kitchen', 'Grand Piano', 'Home Theater', 'Panoramic Views',
      'Helipad Access', 'Personal Chef',
    ],
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
      'https://images.unsplash.com/photo-1613545325278-f24b0cae1224?w=800',
    ],
    isAvailable: true,
    featured: true,
    rating: 5.0,
    numReviews: 48,
  },
  {
    title: 'Skyline Penthouse Suite',
    description:
      'An ultra-luxury penthouse suite with floor-to-ceiling glass walls showcasing the stunning skyline. Features a private jacuzzi, entertainment lounge, dining area for 8, and two master bedrooms each with en-suite bathrooms.',
    roomType: RoomType.PENTHOUSE,
    pricePerNight: 849,
    capacity: 6,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Jacuzzi', 'Entertainment Lounge',
      'Dining Area', 'Butler Service', 'Skyline View', 'Mini Bar', 'Personal Concierge',
      'Late Checkout', 'Airport Transfer',
    ],
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    ],
    isAvailable: true,
    featured: false,
    rating: 4.8,
    numReviews: 35,
  },
  {
    title: 'Sunset Terrace Double',
    description:
      'Experience magical sunsets from your private terrace in this beautifully designed double room. Features warm wood accents, artisanal furniture, and a deep soaking tub overlooking the horizon.',
    roomType: RoomType.DOUBLE,
    pricePerNight: 229,
    capacity: 2,
    amenities: [
      'Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Terrace', 'Soaking Tub',
      'Sunset View', 'Mini Bar', 'Room Service', 'Bluetooth Speaker',
    ],
    images: [
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    ],
    isAvailable: true,
    featured: false,
    rating: 4.5,
    numReviews: 55,
  },
];

const seed = async (): Promise<void> => {
  try {
    console.log('🌱 Starting database seed...\n');

    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Room.deleteMany({}),
      Booking.deleteMany({}),
      RefreshToken.deleteMany({}),
    ]);
    console.log('✅ Existing data cleared\n');

    // Create admin user
    console.log('👤 Creating admin user...');
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@hotel.com',
      password: 'Admin@123',
      role: Role.ADMIN,
      isActive: true,
    });
    console.log(`✅ Admin created: ${admin.email}\n`);

    // Create sample user
    console.log('👤 Creating sample user...');
    const sampleUser = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'User@123',
      role: Role.USER,
      phone: '+1 555-0123',
      isActive: true,
    });
    console.log(`✅ Sample user created: ${sampleUser.email}\n`);

    // Create rooms
    console.log('🏨 Creating rooms...');
    const createdRooms = await Room.insertMany(rooms);
    console.log(`✅ ${createdRooms.length} rooms created\n`);

    // Summary
    console.log('═══════════════════════════════════════');
    console.log('          🌱 SEED COMPLETE 🌱         ');
    console.log('═══════════════════════════════════════');
    console.log(`  👤 Users:  2 (1 admin, 1 user)`);
    console.log(`  🏨 Rooms:  ${createdRooms.length}`);
    console.log('');
    console.log('  Admin Login:');
    console.log('    Email:    admin@hotel.com');
    console.log('    Password: Admin@123');
    console.log('');
    console.log('  User Login:');
    console.log('    Email:    john@example.com');
    console.log('    Password: User@123');
    console.log('═══════════════════════════════════════\n');

    // Room breakdown
    console.log('  Room Breakdown:');
    const typeCounts: Record<string, number> = {};
    createdRooms.forEach((room) => {
      typeCounts[room.roomType] = (typeCounts[room.roomType] || 0) + 1;
    });
    Object.entries(typeCounts).forEach(([type, count]) => {
      console.log(`    ${type.padEnd(12)} ${count} room${count > 1 ? 's' : ''}`);
    });
    console.log('');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
