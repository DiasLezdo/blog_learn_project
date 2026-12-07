import { Skeleton, TableSkeleton } from "@/app/components/ui/Skeleton";
import { SectionHeaderSkeleton } from "@/app/components/ui/PageSkeletons";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading posts">
      <SectionHeaderSkeleton titleWidth="w-36" />
      <div className="flex gap-3">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="hidden h-10 w-36 sm:block" />
        <Skeleton className="hidden h-10 w-36 sm:block" />
      </div>
      <TableSkeleton rows={8} />
    </div>
  );
}
