import { PostCardSkeleton, Skeleton } from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8" aria-busy="true" aria-label="Loading profile">
      <div className="surface-card overflow-hidden">
        <Skeleton className="h-32 w-full rounded-none sm:h-40" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex items-end justify-between sm:-mt-14">
            <Skeleton className="h-28 w-28 rounded-full ring-4 ring-surface" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-28" />
            </div>
          </div>
          <Skeleton className="mt-4 h-8 w-56" />
          <Skeleton className="mt-2 h-4 w-40" />
          <Skeleton className="mt-4 h-4 w-full max-w-xl" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
          <div className="mt-4 flex gap-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-4 w-16" />
            ))}
          </div>
        </div>
      </div>
      <Skeleton className="mt-8 h-10 w-64" />
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
