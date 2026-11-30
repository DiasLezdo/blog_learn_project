"use client";
import { useMemo, useState } from "react";
import { History, RotateCcw } from "lucide-react";
import { cn, countWords, formatDateTime, stripHtml, timeAgo } from "@/libs/utils";
import { sanitizeHtml } from "@/libs/sanitize";
import { Dialog, DialogContent, DialogFooter } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import type { PostVersion } from "./types";

export function VersionHistory({
  open,
  onOpenChange,
  versions,
  onRestore,
  restoring,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  versions: PostVersion[];
  onRestore: (index: number) => Promise<void> | void;
  restoring: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const current = versions[selected];
  const html = useMemo(() => (current ? sanitizeHtml(current.content) : ""), [current]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Version history" description="Snapshots are taken automatically every time the title or body changes on save." size="xl">
        {versions.length === 0 ? (
          <EmptyState compact icon={<History />} title="No versions yet" description="Once you save changes, earlier versions will appear here." />
        ) : (
          <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
            <ul className="max-h-[55vh] space-y-1 overflow-y-auto pr-1 scrollbar-thin" aria-label="Versions">
              {versions.map((v, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-current={selected === i}
                    className={cn(
                      "w-full rounded-lg border px-3 py-2.5 text-left transition-colors",
                      selected === i ? "border-accent/40 bg-accent-soft/40" : "border-edge hover:bg-raised"
                    )}
                  >
                    <p className="truncate text-sm font-medium">{v.title || "Untitled"}</p>
                    <p className="mt-0.5 text-xs text-fg-muted">
                      {timeAgo(v.savedAt)} · {countWords(stripHtml(v.content))} words
                    </p>
                  </button>
                </li>
              ))}
            </ul>
            <div className="max-h-[55vh] overflow-y-auto rounded-lg border border-edge bg-canvas p-5 scrollbar-thin">
              {current && (
                <>
                  <p className="mb-3 text-xs text-fg-muted">Saved {formatDateTime(current.savedAt)}</p>
                  <h2 className="mb-4 text-2xl font-semibold">{current.title || "Untitled"}</h2>
                  <div className="prose prose-article text-[1rem]" dangerouslySetInnerHTML={{ __html: html }} />
                </>
              )}
            </div>
          </div>
        )}
        {versions.length > 0 && (
          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={restoring}>
              Close
            </Button>
            <Button leftIcon={<RotateCcw className="h-4 w-4" />} onClick={() => onRestore(selected)} loading={restoring}>
              Restore this version
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default VersionHistory;
