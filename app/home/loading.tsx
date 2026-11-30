import { PostCardSkeleton, Skeleton } from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8 sm:py-10" aria-busy="true" aria-label="Loading stories">
      <div className="mb-10 overflow-hidden rounded-2xl border border-edge bg-surface">
        <div className="grid md:grid-cols-2">
          <Skeleton className="aspect-[16/10] w-full rounded-none md:aspect-auto md:min-h-[360px]" />
          <div className="space-y-4 p-8">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex items-center gap-2 pt-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="mb-6 space-y-3">
            <div className="flex gap-4 border-b border-edge pb-3">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-20" />
            </div>
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-6 w-20 rounded-full" />
              ))}
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        </div>
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="surface-card space-y-3 p-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
