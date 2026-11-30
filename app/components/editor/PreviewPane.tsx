"use client";
import { useMemo } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { cn, readingTimeFromHtml } from "@/libs/utils";
import { sanitizeHtml } from "@/libs/sanitize";
import { highlightCodeBlocks } from "@/libs/highlight";
import { Badge } from "../ui/Badge";
import type { EditorDraft } from "./types";

export function PreviewPane({
  draft,
  html,
  coverSrc,
  device,
  onDevice,
  authorName,
}: {
  draft: EditorDraft;
  html: string;
  coverSrc: string;
  device: "desktop" | "mobile";
  onDevice: (d: "desktop" | "mobile") => void;
  authorName?: string;
}) {
  const safe = useMemo(() => sanitizeHtml(highlightCodeBlocks(html)), [html]);
  const minutes = readingTimeFromHtml(html);

  return (
    <div className="flex flex-1 flex-col">
      <div className="sticky top-14 z-10 flex items-center justify-center gap-1 border-b border-edge bg-canvas/90 py-2 backdrop-blur">
        <div role="radiogroup" aria-label="Preview device" className="inline-flex items-center rounded-lg bg-raised p-1">
          {(
            [
              ["desktop", Monitor, "Desktop"],
              ["mobile", Smartphone, "Mobile"],
            ] as const
          ).map(([val, Icon, label]) => (
            <button
              key={val}
              type="button"
              role="radio"
              aria-checked={device === val}
              onClick={() => onDevice(val)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-all",
                device === val ? "bg-surface text-fg shadow-xs" : "text-fg-muted hover:text-fg"
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto bg-raised/40 py-8 editor-scroll">
        <div
          className={cn(
            "mx-auto overflow-hidden bg-canvas transition-[width] duration-300",
            device === "mobile" ? "w-[390px] rounded-[2rem] border-[10px] border-fg/80 shadow-lg" : "w-full max-w-4xl rounded-xl border border-edge shadow-sm"
          )}
        >
          <article className={cn("mx-auto px-5 py-8", device === "mobile" ? "max-w-full" : "max-w-[42.5rem] sm:px-6 sm:py-12")}>
            <div className="mb-3 flex flex-wrap gap-2">
              {draft.category && <Badge tone="outline">{draft.category}</Badge>}
              {draft.tags.map((t) => (
                <Badge key={t} tone="neutral">
                  #{t}
                </Badge>
              ))}
            </div>
            <h1 className={cn("font-semibold leading-tight", device === "mobile" ? "text-3xl" : "text-4xl sm:text-5xl")}>
              {draft.title || "Untitled story"}
            </h1>
            {draft.subtitle && <p className="mt-3 font-serif text-xl text-fg-muted">{draft.subtitle}</p>}
            <p className="mt-5 text-sm text-fg-muted">
              {authorName ? `${authorName} · ` : ""}
              {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · {minutes} min read
            </p>
            {coverSrc && (
              <figure className="mt-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverSrc} alt={draft.coverAlt} className="aspect-[16/9] w-full rounded-xl object-cover" />
                {draft.coverAlt && <figcaption className="mt-2 text-center text-xs text-fg-muted">{draft.coverAlt}</figcaption>}
              </figure>
            )}
            <div className="prose prose-article mt-8" dangerouslySetInnerHTML={{ __html: safe || "<p><em>Nothing written yet.</em></p>" }} />
          </article>
        </div>
      </div>
    </div>
  );
}

export default PreviewPane;
