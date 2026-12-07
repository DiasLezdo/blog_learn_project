import { PostCardSkeleton, Skeleton, SkeletonText, TableSkeleton } from "./Skeleton";

/** Split auth layout: editorial panel on lg, centered form card. */
export function AuthSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <div
      className="container-page grid min-h-[calc(100dvh-4rem)] items-stretch py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-12"
      aria-busy="true"
      aria-label="Loading"
    >
      <aside className="hidden rounded-2xl border border-edge bg-surface lg:flex lg:flex-col lg:justify-between lg:p-10">
        <Skeleton className="h-8 w-32" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-4/5" />
          <Skeleton className="h-8 w-3/5" />
          <Skeleton className="mt-4 h-4 w-2/3" />
        </div>
        <Skeleton className="h-4 w-40" />
      </aside>
      <section className="flex items-center justify-center">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: fields }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-11 w-full" />
          <Skeleton className="mx-auto h-4 w-48" />
        </div>
      </section>
    </div>
  );
}

/** Section header used by dashboard/admin pages: title + subtitle, optional action. */
export function SectionHeaderSkeleton({ action, titleWidth = "w-40" }: { action?: boolean; titleWidth?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <Skeleton className={`h-9 ${titleWidth}`} />
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
      </div>
      {action && <Skeleton className="h-10 w-28 shrink-0" />}
    </div>
  );
}

/** List of comment rows (avatar, text, meta, action). */
export function CommentRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="surface-card divide-y divide-edge" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 p-4">
          <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
        </div>
      ))}
    </div>
  );
}

/** Stat cards row. */
export function StatCardsSkeleton({ count = 4, cols = "grid-cols-2 lg:grid-cols-4" }: { count?: number; cols?: string }) {
  return (
    <div className={`grid gap-3 sm:gap-4 ${cols}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface-card flex gap-4 p-5">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-7 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Card with a chart area. */
export function ChartCardSkeleton({ height = 240 }: { height?: number }) {
  return (
    <div className="surface-card p-5" aria-hidden>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-2 h-3 w-64 max-w-full" />
      <Skeleton className="mt-5 w-full" style={{ height }} />
    </div>
  );
}

/** Tag/category listing: heading, chips, card grid. */
export function TagPageSkeleton() {
  return (
    <div className="container-page py-8 sm:py-10" aria-busy="true" aria-label="Loading tag">
      <Skeleton className="mb-2 h-4 w-16" />
      <Skeleton className="mb-3 h-10 w-64 max-w-full" />
      <Skeleton className="mb-5 h-4 w-40" />
      <div className="mb-8 flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-20 rounded-full" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Landing page: hero, latest stories strip, features. */
export function LandingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <section className="container-page grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div className="space-y-5">
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-4/5" />
          <SkeletonText lines={2} />
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-11 w-36" />
            <Skeleton className="h-11 w-36" />
          </div>
        </div>
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      </section>
      <section className="container-page py-10">
        <div className="mb-6 flex items-end justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

/** About page: two-column hero, stats band, prose list. */
export function AboutSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <section className="container-page grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-3/4" />
          <SkeletonText lines={3} />
        </div>
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      </section>
      <section className="border-y border-edge bg-surface/60">
        <div className="container-page grid gap-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-5 w-32" />
              <SkeletonText lines={2} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Contact page: info column + form column. */
export function ContactSkeleton() {
  return (
    <div className="container-page py-12 lg:py-16" aria-busy="true" aria-label="Loading">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="space-y-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-2/3" />
          <SkeletonText lines={2} />
          <div className="space-y-4 pt-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="surface-card space-y-5 p-6 sm:p-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-11 w-40" />
        </div>
      </div>
    </div>
  );
}

/** Long-form document with a side table of contents. */
export function DocumentSkeleton() {
  return (
    <div className="container-page py-12 lg:py-16" aria-busy="true" aria-label="Loading">
      <div className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
        <aside className="hidden space-y-3 lg:block">
          <Skeleton className="h-4 w-24" />
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-3.5 w-36" />
          ))}
        </aside>
        <div className="max-w-prose space-y-8">
          <div className="space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-11 w-72 max-w-full" />
            <Skeleton className="h-4 w-48" />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-7 w-56 max-w-full" />
              <SkeletonText lines={4} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Editor: slim top bar, cover, title, subtitle, body lines. */
export function EditorSkeleton() {
  return (
    <div className="min-h-dvh bg-canvas" aria-busy="true" aria-label="Loading editor">
      <div className="flex h-14 items-center gap-3 border-b border-edge px-4">
        <Skeleton className="h-8 w-8 rounded-md" />
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-4 w-28" />
        <div className="ml-auto flex items-center gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>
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

export { TableSkeleton };
