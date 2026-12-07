import { Skeleton } from "@/app/components/ui/Skeleton";
import { SectionHeaderSkeleton } from "@/app/components/ui/PageSkeletons";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading users">
      <SectionHeaderSkeleton titleWidth="w-28" />
      <div className="flex gap-3">
        <Skeleton className="h-10 flex-1 max-w-sm" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="surface-card divide-y divide-edge" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="hidden h-3 w-20 sm:block" />
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
