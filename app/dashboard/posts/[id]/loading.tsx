import { Skeleton } from "@/app/components/ui/Skeleton";
import { ChartCardSkeleton, CommentRowsSkeleton, StatCardsSkeleton } from "@/app/components/ui/PageSkeletons";

export default function Loading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading story analytics">
      <Skeleton className="h-4 w-28" />
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Skeleton className="h-24 w-40 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-3">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-10 w-24 shrink-0" />
      </header>
      <StatCardsSkeleton count={7} cols="grid-cols-2 lg:grid-cols-4" />
      <ChartCardSkeleton height={240} />
      <div className="space-y-4">
        <Skeleton className="h-7 w-40" />
        <CommentRowsSkeleton rows={3} />
      </div>
    </div>
  );
}
