"use client";
import { useCallback, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Select } from "../ui/Input";
import { Label } from "../ui/Field";
import { POST_CATEGORIES, cn } from "@/libs/utils";

export interface SearchState {
  q: string;
  tag: string;
  category: string;
  sort: "latest" | "trending" | "oldest";
}

export function SearchFilters({ state, total, className }: { state: SearchState; total?: number; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();

  const update = useCallback(
    (patch: Partial<SearchState>) => {
      const params = new URLSearchParams(sp.toString());
      const next = { ...state, ...patch };
      (["q", "tag", "category"] as const).forEach((k) => {
        if (next[k]) params.set(k, next[k]);
        else params.delete(k);
      });
      if (next.sort && next.sort !== "latest") params.set("sort", next.sort);
      else params.delete("sort");
      const qs = params.toString();
      start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [router, pathname, sp, state]
  );

  const hasFilters = !!(state.tag || state.category || state.sort !== "latest");

  return (
    <div className={cn("space-y-3", className)} aria-busy={pending}>
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-44">
          <Label htmlFor="filter-category" className="text-xs text-fg-muted">
            Category
          </Label>
          <Select id="filter-category" value={state.category} onChange={(e) => update({ category: e.target.value })} className="h-9">
            <option value="">All categories</option>
            {POST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-full sm:w-40">
          <Label htmlFor="filter-sort" className="text-xs text-fg-muted">
            Sort by
          </Label>
          <Select id="filter-sort" value={state.sort} onChange={(e) => update({ sort: e.target.value as SearchState["sort"] })} className="h-9">
            <option value="latest">Latest</option>
            <option value="trending">Most read</option>
            <option value="oldest">Oldest</option>
          </Select>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={() => update({ tag: "", category: "", sort: "latest" })}
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg"
          >
            <X className="h-4 w-4" /> Clear filters
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm text-fg-muted">
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        {typeof total === "number" ? (
          <span aria-live="polite">
            {total.toLocaleString()} {total === 1 ? "story" : "stories"}
            {state.q ? (
              <>
                {" "}
                for <strong className="text-fg">“{state.q}”</strong>
              </>
            ) : null}
          </span>
        ) : (
          <span>Searching…</span>
        )}
        {state.tag && (
          <button
            type="button"
            onClick={() => update({ tag: "" })}
            className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent hover:bg-accent/20"
            aria-label={`Remove tag filter ${state.tag}`}
          >
            #{state.tag} <X className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchFilters;
