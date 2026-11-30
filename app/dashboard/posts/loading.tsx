import { Skeleton, TableSkeleton } from "@/app/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading posts">
      <div className="flex items-end justify-between">
        <div>
          <Skeleton className="h-9 w-32" />
          <Skeleton className="mt-2 h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-28" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="hidden h-10 w-36 sm:block" />
        <Skeleton className="hidden h-10 w-36 sm:block" />
      </div>
      <TableSkeleton rows={8} />
    </div>
  );
}
