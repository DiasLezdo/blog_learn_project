import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { POST_CATEGORIES } from "@/libs/utils";

export function Topics({ counts }: { counts: Record<string, number> }) {
  const topics = POST_CATEGORIES.filter((c) => c !== "Other");
  return (
    <section aria-labelledby="topics-heading" className="border-y border-edge bg-surface/60">
      <div className="container-page py-16 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-accent">Topics</p>
            <h2 id="topics-heading" className="mt-2 text-3xl font-semibold sm:text-4xl">
              Pick a lane, or wander.
            </h2>
          </div>
          <Link href="/search" className="link-muted inline-flex items-center gap-1 text-sm font-medium">
            Browse everything <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {topics.map((t) => (
            <li key={t}>
              <Link
                href={`/home?category=${encodeURIComponent(t)}`}
                className="group flex h-full flex-col justify-between rounded-xl border border-edge bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="font-serif text-lg font-semibold tracking-tight group-hover:text-accent">{t}</span>
                <span className="mt-3 text-xs text-fg-muted">
                  {(counts[t] ?? 0).toLocaleString()} {counts[t] === 1 ? "story" : "stories"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Topics;
