import { Card, CardContent } from './ui/card';
import { Skeleton } from './ui/skeleton';

export function MatchCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          {/* Avatar Skeleton */}
          <Skeleton className="w-20 h-20 rounded-full flex-shrink-0" />

          {/* Info Skeleton */}
          <div className="flex-1 space-y-2">
            <div>
              <Skeleton className="h-6 w-32 mb-1" />
              <Skeleton className="h-4 w-40" />
            </div>

            <div className="flex flex-wrap gap-1">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-24" />
            </div>

            <Skeleton className="h-3 w-36" />
          </div>
        </div>

        {/* Action Buttons Skeleton */}
        <div className="flex gap-2 mt-4">
          <Skeleton className="h-9 flex-1" />
          <Skeleton className="h-9 flex-1" />
        </div>
      </CardContent>
    </Card>
  );
}

