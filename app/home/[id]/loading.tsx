import { ArticleSkeleton } from "@/app/components/ui/Skeleton";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading story">
      <ArticleSkeleton />
    </div>
  );
}
