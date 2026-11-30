"use client";
import { useCallback, useEffect, useState } from "react";
import { SearchX } from "lucide-react";
import { Feed } from "./Feed";
import { SearchFilters, type SearchState } from "./SearchFilters";
import { EmptyState } from "../ui/EmptyState";
import { Button } from "../ui/Button";
import { Tag } from "../ui/Badge";

export function SearchResults({ state, popularTags = [] }: { state: SearchState; popularTags?: string[] }) {
  const [total, setTotal] = useState<number | undefined>(undefined);
  const key = `${state.q}|${state.tag}|${state.category}|${state.sort}`;

  useEffect(() => setTotal(undefined), [key]);
  const onTotal = useCallback((t: number) => setTotal(t), []);

  return (
    <div className="space-y-6">
      <SearchFilters state={state} total={total} />
      <Feed
        key={key}
        params={{ q: state.q, tag: state.tag, category: state.category, sort: state.sort }}
        onTotal={onTotal}
        emptyState={
          <EmptyState
            icon={<SearchX />}
            title={state.q ? `Nothing found for “${state.q}”` : "No stories match these filters"}
            description="Check the spelling, try fewer words, or browse a popular tag below."
            action={
              <>
                {popularTags.slice(0, 6).map((t) => (
                  <Tag key={t} tag={t} size="md" />
                ))}
                <Button href="/home" variant="ghost">
                  Back to latest
                </Button>
              </>
            }
          />
        }
      />
    </div>
  );
}

export default SearchResults;
