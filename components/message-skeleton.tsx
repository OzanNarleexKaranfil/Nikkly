import { Skeleton } from './ui/skeleton';

export function MessageSkeleton() {
  return (
    <div className="space-y-4">
      {/* Received Message */}
      <div className="flex justify-start">
        <Skeleton className="h-16 w-64 rounded-2xl" />
      </div>

      {/* Sent Message */}
      <div className="flex justify-end">
        <Skeleton className="h-20 w-72 rounded-2xl" />
      </div>

      {/* Received Message */}
      <div className="flex justify-start">
        <Skeleton className="h-12 w-56 rounded-2xl" />
      </div>

      {/* Sent Message */}
      <div className="flex justify-end">
        <Skeleton className="h-16 w-60 rounded-2xl" />
      </div>
    </div>
  );
}

