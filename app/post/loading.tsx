import { Skeleton } from "@/app/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="min-h-dvh bg-canvas" aria-busy="true" aria-label="Loading editor">
      <div className="h-14 border-b border-edge" />
      <div className="mx-auto w-full max-w-[46rem] px-4 pt-8 sm:px-6 sm:pt-12">
        <Skeleton className="mb-8 aspect-[16/6] w-full rounded-xl" />
        <Skeleton className="mb-4 h-12 w-3/4" />
        <Skeleton className="mb-8 h-7 w-1/2" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </div>
  );
}
