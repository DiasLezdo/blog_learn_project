"use client";
import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import { cn } from "@/libs/utils";

export interface Heading {
  id: string;
  text: string;
  level: number;
}

function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    if (ids.length === 0) return;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        if (visible.size > 0) {
          const top = Array.from(visible.entries()).sort((a, b) => a[1] - b[1])[0][0];
          setActive(top);
        }
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: [0, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

function TocList({ headings, active, onNavigate }: { headings: Heading[]; active: string; onNavigate?: () => void }) {
  return (
    <ol className="space-y-0.5 text-sm">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            onClick={onNavigate}
            aria-current={active === h.id ? "location" : undefined}
            className={cn(
              "block rounded-md border-l-2 py-1.5 pr-2 leading-snug transition-colors",
              h.level === 3 ? "pl-6" : "pl-3",
              active === h.id
                ? "border-accent font-medium text-fg"
                : "border-transparent text-fg-muted hover:border-edge-strong hover:text-fg"
            )}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Sticky rail (xl+) listing article headings; highlights the one in view. */
export function TableOfContentsRail({ headings }: { headings: Heading[] }) {
  const active = useActiveHeading(headings.map((h) => h.id));
  if (headings.length < 2) return null;
  return (
    <nav aria-label="On this page" className="sticky top-24 hidden max-h-[calc(100vh-7rem)] w-56 overflow-y-auto scrollbar-thin xl:block">
      <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">On this page</p>
      <TocList headings={headings} active={active} />
    </nav>
  );
}

/** Collapsible version shown above the body on smaller screens. */
export function TableOfContentsInline({ headings }: { headings: Heading[] }) {
  const [open, setOpen] = useState(false);
  const active = useActiveHeading(headings.map((h) => h.id));
  if (headings.length < 2) return null;
  return (
    <nav aria-label="On this page" className="mb-8 rounded-xl border border-edge bg-surface xl:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-fg"
      >
        <span className="inline-flex items-center gap-2">
          <List className="h-4 w-4 text-fg-muted" aria-hidden /> On this page
          <span className="text-xs font-normal text-fg-muted">({headings.length})</span>
        </span>
        <ChevronDown className={cn("h-4 w-4 text-fg-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="border-t border-edge px-3 py-3 animate-slide-down">
          <TocList headings={headings} active={active} onNavigate={() => setOpen(false)} />
        </div>
      )}
    </nav>
  );
}
