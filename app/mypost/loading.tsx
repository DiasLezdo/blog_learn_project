import { Skeleton, SkeletonText } from "@/app/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8" aria-busy="true" aria-label="Loading your posts">
      <div className="flex items-end justify-between">
        <div>
          <Skeleton className="h-9 w-40" />
          <Skeleton className="mt-2 h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-28" />
      </div>
      <div className="mt-6 flex gap-4 border-b border-edge pb-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-5 w-20" />
        ))}
      </div>
      <div className="mx-auto mt-2 max-w-3xl divide-y divide-edge">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-6 py-5">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-6 w-4/5" />
              <SkeletonText lines={2} />
            </div>
            <Skeleton className="h-28 w-44 shrink-0 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
