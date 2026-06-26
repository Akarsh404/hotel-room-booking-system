import { cn } from '@/lib/utils';

type SkeletonVariant = 'text' | 'card' | 'image' | 'table-row' | 'avatar' | 'circle';

interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  count?: number;
}

function SingleSkeleton({ variant = 'text', className }: Omit<SkeletonProps, 'count'>) {
  const variantClasses: Record<SkeletonVariant, string> = {
    text: 'h-4 rounded-lg w-full',
    card: 'h-64 rounded-2xl w-full',
    image: 'h-48 rounded-xl w-full',
    'table-row': 'h-12 rounded-lg w-full',
    avatar: 'h-10 w-10 rounded-full',
    circle: 'h-12 w-12 rounded-full',
  };

  return (
    <div
      className={cn(
        'skeleton bg-gray-200',
        variantClasses[variant],
        className
      )}
    />
  );
}

export default function Skeleton({
  variant = 'text',
  className,
  count = 1,
}: SkeletonProps) {
  if (count === 1) {
    return <SingleSkeleton variant={variant} className={className} />;
  }

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SingleSkeleton key={i} variant={variant} className={className} />
      ))}
    </div>
  );
}

/** Skeleton card for room cards in loading state */
export function RoomCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="skeleton h-48 bg-gray-200" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-3 bg-gray-200 rounded-lg w-1/4" />
        <div className="skeleton h-5 bg-gray-200 rounded-lg w-3/4" />
        <div className="skeleton h-3 bg-gray-200 rounded-lg w-1/2" />
        <div className="flex justify-between items-center pt-2">
          <div className="skeleton h-5 bg-gray-200 rounded-lg w-1/3" />
          <div className="skeleton h-8 bg-gray-200 rounded-lg w-1/4" />
        </div>
      </div>
    </div>
  );
}

/** Skeleton table row for booking/user tables */
export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="skeleton h-4 bg-gray-200 rounded-lg" style={{ width: `${60 + Math.random() * 30}%` }} />
        </td>
      ))}
    </tr>
  );
}
