'use client';

import { useState } from 'react';
import Image from 'next/image';

interface RoomImageGalleryProps {
  images: string[];
  title: string;
}

export default function RoomImageGallery({ images, title }: RoomImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const displayImages = images.length > 0 ? images : [''];

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100">
        {displayImages[activeIndex] ? (
          <Image
            src={displayImages[activeIndex]}
            alt={`${title} - Image ${activeIndex + 1}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 60vw"
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-20 h-20 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {displayImages.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                index === activeIndex
                  ? 'border-indigo-600 ring-2 ring-indigo-600/20'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              {img ? (
                <Image src={img} alt={`Thumbnail ${index + 1}`} fill className="object-cover" sizes="80px" />
              ) : (
                <div className="w-full h-full bg-gray-100" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
