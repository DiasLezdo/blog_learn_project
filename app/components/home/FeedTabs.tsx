"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Flame, Sparkles, Users } from "lucide-react";
import { cn, POST_CATEGORIES } from "@/libs/utils";

export type FeedTab = "latest" | "trending" | "following";

const tabs: { value: FeedTab; label: string; icon: React.ReactNode }[] = [
  { value: "latest", label: "Latest", icon: <Sparkles className="h-4 w-4" /> },
  { value: "trending", label: "Trending", icon: <Flame className="h-4 w-4" /> },
  { value: "following", label: "Following", icon: <Users className="h-4 w-4" /> },
];

export function FeedTabs({ tab, category, className }: { tab: FeedTab; category: string; className?: string }) {
  const pathname = usePathname();
  const sp = useSearchParams();

  const href = (next: { tab?: FeedTab; category?: string }) => {
    const params = new URLSearchParams(sp.toString());
    const t = next.tab ?? tab;
    const c = next.category === undefined ? category : next.category;
    if (t === "latest") params.delete("tab");
    else params.set("tab", t);
    if (c) params.set("category", c);
    else params.delete("category");
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  return (
    <div className={cn("space-y-3", className)}>
      <nav aria-label="Feed" className="flex items-center gap-1 overflow-x-auto border-b border-edge no-scrollbar">
        {tabs.map((t) => {
          const active = t.value === tab;
          return (
            <Link
              key={t.value}
              href={href({ tab: t.value })}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative -mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                active ? "border-accent text-fg" : "border-transparent text-fg-muted hover:text-fg"
              )}
            >
              {t.icon}
              {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label="Filter by category">
        <Link
          href={href({ category: "" })}
          scroll={false}
          aria-pressed={!category}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            !category ? "border-fg bg-fg text-canvas" : "border-edge bg-surface text-fg-muted hover:border-edge-strong hover:text-fg"
          )}
        >
          All
        </Link>
        {POST_CATEGORIES.map((c) => {
          const active = c === category;
          return (
            <Link
              key={c}
              href={href({ category: active ? "" : c })}
              scroll={false}
              aria-pressed={active}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active ? "border-fg bg-fg text-canvas" : "border-edge bg-surface text-fg-muted hover:border-edge-strong hover:text-fg"
              )}
            >
              {c}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default FeedTabs;
