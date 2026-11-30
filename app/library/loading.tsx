import { Skeleton } from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8" aria-busy="true" aria-label="Loading library">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="mt-2 h-4 w-80" />
      <Skeleton className="mt-6 h-10 w-72" />
      <div className="surface-card mt-4 divide-y divide-edge px-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-6 py-5">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-28 w-44 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
