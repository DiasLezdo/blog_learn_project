"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { cn, truncate } from "@/libs/utils";
import { Kbd } from "../ui/Field";

interface Hit {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  readingTime: number;
  author?: { firstName: string; lastName: string };
}

export function SearchBox({ className, autoFocus, defaultValue = "" }: { className?: string; autoFocus?: boolean; defaultValue?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Global "/" shortcut focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Debounced instant search
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    const t = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&limit=6`, { signal: ctrl.signal });
        if (res.ok) {
          const data = await res.json();
          setHits(data.posts ?? []);
          setActive(-1);
        }
      } catch {}
      setLoading(false);
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const term = q.trim();
    setOpen(false);
    if (!term) return router.push("/search");
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || hits.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      setOpen(false);
      router.push(`/home/${hits[active]._id}`);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showPanel = open && q.trim().length >= 2;

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <form role="search" onSubmit={submit}>
        <label htmlFor="global-search" className="sr-only">
          Search stories
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            value={q}
            autoFocus={autoFocus}
            autoComplete="off"
            placeholder="Search stories, tags, people"
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={showPanel}
            aria-controls="global-search-results"
            aria-autocomplete="list"
            className="h-9 w-full rounded-full border border-edge bg-raised/70 pl-9 pr-16 text-sm text-fg transition-all placeholder:text-fg-subtle hover:border-edge-strong focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
          />
          <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {q ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQ("");
                  inputRef.current?.focus();
                }}
                className="pointer-events-auto rounded p-0.5 text-fg-subtle hover:text-fg"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Kbd>/</Kbd>
            )}
          </div>
        </div>
      </form>

      {showPanel && (
        <div
          id="global-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-edge bg-surface shadow-lg animate-slide-down"
        >
          {loading && hits.length === 0 ? (
            <div className="p-3 space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-3">
                  <div className="skeleton h-12 w-16 shrink-0" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="skeleton h-3.5 w-3/4" />
                    <div className="skeleton h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : hits.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-fg-muted">No stories match “{q.trim()}”.</p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto p-1.5 scrollbar-thin">
              {hits.map((h, i) => (
                <li key={h._id} role="option" aria-selected={active === i}>
                  <Link
                    href={`/home/${h._id}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setActive(i)}
                    className={cn("flex gap-3 rounded-lg p-2 transition-colors", active === i ? "bg-raised" : "hover:bg-raised")}
                  >
                    {h.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={h.thumbnail} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover bg-raised" loading="lazy" />
                    ) : (
                      <div className="h-12 w-16 shrink-0 rounded-md bg-raised" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-fg">{h.title}</p>
                      <p className="truncate text-xs text-fg-muted">
                        {h.author ? `${h.author.firstName} ${h.author.lastName ?? ""}`.trim() : ""}
                        {h.author && h.description ? " · " : ""}
                        {truncate(h.description, 60)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => submit()}
            className="flex w-full items-center justify-between border-t border-edge px-4 py-2.5 text-xs font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg"
          >
            <span>See all results for “{truncate(q.trim(), 30)}”</span>
            <Kbd>↵</Kbd>
          </button>
        </div>
      )}
    </div>
  );
}

export default SearchBox;
