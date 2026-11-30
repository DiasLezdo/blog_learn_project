import { PostCardSkeleton, Skeleton } from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8 sm:py-10" aria-busy="true" aria-label="Loading search">
      <Skeleton className="mb-2 h-4 w-20" />
      <Skeleton className="mb-5 h-10 w-80 max-w-full" />
      <Skeleton className="mb-8 h-11 w-full max-w-xl rounded-full" />
      <div className="mb-6 flex gap-3">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-9 w-40" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
