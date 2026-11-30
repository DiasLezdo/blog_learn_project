"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compass, Search } from "lucide-react";
import { PostCard, type PostCardData, type PostCardVariant } from "../post/PostCard";
import { PostCardSkeleton } from "../ui/Skeleton";
import { EmptyState } from "../ui/EmptyState";
import { Button } from "../ui/Button";
import { cn } from "@/libs/utils";

export interface FeedParams {
  q?: string;
  tag?: string;
  category?: string;
  author?: string;
  sort?: "latest" | "trending" | "oldest";
  following?: boolean;
}

export interface FeedProps {
  params: FeedParams;
  initialPosts?: PostCardData[];
  initialHasMore?: boolean;
  initialTotal?: number;
  variant?: Extract<PostCardVariant, "grid" | "list">;
  pageSize?: number;
  emptyState?: React.ReactNode;
  className?: string;
  /** Called whenever the total count is known (after first load). */
  onTotal?: (total: number) => void;
}

function buildQuery(params: FeedParams, page: number, limit: number) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.tag) sp.set("tag", params.tag);
  if (params.category) sp.set("category", params.category);
  if (params.author) sp.set("author", params.author);
  if (params.sort) sp.set("sort", params.sort);
  if (params.following) sp.set("following", "1");
  sp.set("page", String(page));
  sp.set("limit", String(limit));
  return sp.toString();
}

/**
 * Infinite-scrolling list of post cards backed by GET /api/search.
 * Server pages can pass the first page for SEO; the client takes over from page 2.
 */
export function Feed({
  params,
  initialPosts,
  initialHasMore,
  initialTotal,
  variant = "grid",
  pageSize = 12,
  emptyState,
  className,
  onTotal,
}: FeedProps) {
  const key = useMemo(() => buildQuery(params, 1, pageSize), [params, pageSize]);
  const seeded = initialPosts !== undefined;

  const [posts, setPosts] = useState<PostCardData[]>(initialPosts ?? []);
  const [page, setPage] = useState(seeded ? 1 : 0);
  const [hasMore, setHasMore] = useState(seeded ? !!initialHasMore : true);
  const [loading, setLoading] = useState(!seeded);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState<number | undefined>(initialTotal);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastKey = useRef(key);

  const load = useCallback(
    async (nextPage: number, replace: boolean) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/search?${buildQuery(params, nextPage, pageSize)}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error("Could not load stories");
        const data = await res.json();
        const incoming: PostCardData[] = data.posts ?? [];
        setPosts((prev) => {
          if (replace) return incoming;
          const seen = new Set(prev.map((p) => p._id));
          return [...prev, ...incoming.filter((p) => !seen.has(p._id))];
        });
        setPage(nextPage);
        setHasMore(!!data.hasMore);
        setTotal(data.total);
        onTotal?.(data.total ?? 0);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load stories");
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    },
    [params, pageSize, onTotal]
  );

  // Reset when the query changes (skip the very first render when seeded)
  useEffect(() => {
    if (lastKey.current === key && seeded && page === 1) return;
    lastKey.current = key;
    setPosts([]);
    setPage(0);
    setHasMore(true);
    load(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) load(page + 1, false);
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, page, load]);

  const isEmpty = !loading && posts.length === 0 && !error;
  const gridClass = variant === "grid" ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3" : "divide-y divide-edge";

  return (
    <div className={cn("relative", className)} aria-busy={loading}>
      {isEmpty ? (
        emptyState ?? (
          <EmptyState
            icon={<Search />}
            title="No stories here yet"
            description="Try a different search, remove a filter, or explore the latest stories."
            action={
              <Button href="/home" variant="secondary" leftIcon={<Compass className="h-4 w-4" />}>
                Explore latest
              </Button>
            }
          />
        )
      ) : (
        <div className={gridClass}>
          {posts.map((p, i) => (
            <PostCard key={p._id} post={p} variant={variant} priority={i < 3 && page <= 1} className={variant === "list" ? "first:pt-0" : undefined} />
          ))}
          {loading &&
            Array.from({ length: posts.length === 0 ? Math.min(pageSize, 6) : 3 }).map((_, i) =>
              variant === "grid" ? (
                <PostCardSkeleton key={`s-${i}`} />
              ) : (
                <div key={`s-${i}`} className="flex gap-4 py-5" aria-hidden>
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-32" />
                    <div className="skeleton h-5 w-4/5" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-4 w-2/3" />
                  </div>
                  <div className="skeleton h-28 w-44 shrink-0" />
                </div>
              )
            )}
        </div>
      )}

      {error && (
        <div role="alert" className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-danger/30 bg-danger-soft p-6 text-center">
          <p className="text-sm font-medium text-danger">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => load(page + 1 || 1, posts.length === 0)}>
            Try again
          </Button>
        </div>
      )}

      {hasMore && !error && posts.length > 0 && (
        <div className="mt-8 flex justify-center">
          <div ref={sentinelRef} className="h-px w-full" aria-hidden />
          <Button variant="outline" onClick={() => load(page + 1, false)} loading={loading}>
            Load more
          </Button>
        </div>
      )}

      {!hasMore && posts.length > 0 && typeof total === "number" && (
        <p className="mt-10 text-center text-xs text-fg-subtle">
          You&rsquo;ve reached the end · {total} {total === 1 ? "story" : "stories"}
        </p>
      )}
    </div>
  );
}

export default Feed;
