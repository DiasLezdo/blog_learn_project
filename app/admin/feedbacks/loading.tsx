import { Skeleton, SkeletonText } from "@/app/components/ui/Skeleton";
import { SectionHeaderSkeleton } from "@/app/components/ui/PageSkeletons";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading feedback">
      <SectionHeaderSkeleton titleWidth="w-36" />
      <Skeleton className="h-10 w-full max-w-sm" />
      <div className="grid gap-4 md:grid-cols-2" aria-hidden>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="surface-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-5 w-3/4" />
            <SkeletonText lines={3} />
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
