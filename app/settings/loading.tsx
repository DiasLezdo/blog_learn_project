import { Skeleton } from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8" aria-busy="true" aria-label="Loading settings">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="mt-2 h-4 w-72" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_1fr]">
        <div className="flex gap-1 lg:flex-col">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-8 w-28 lg:w-full" />
          ))}
        </div>
        <div className="surface-card p-5 sm:p-7">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="mt-2 h-4 w-80" />
          <div className="mt-8 flex items-center gap-5">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i}>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-2 h-10 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
