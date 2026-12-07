import { Skeleton } from "@/app/components/ui/Skeleton";
import { CommentRowsSkeleton, SectionHeaderSkeleton } from "@/app/components/ui/PageSkeletons";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading comments">
      <SectionHeaderSkeleton titleWidth="w-44" />
      <Skeleton className="h-10 w-full max-w-md" />
      <CommentRowsSkeleton rows={6} />
    </div>
  );
}
