"use client";
import * as Popover from "@radix-ui/react-popover";
import { Minus, Plus, Type } from "lucide-react";
import { useTheme } from "../theme/ThemeProvider";
import { ThemeSegmented } from "../theme/ThemeToggle";
import { Tooltip } from "../ui/Tooltip";
import { cn } from "@/libs/utils";

const STEP = 0.1;
const MIN = 0.85;
const MAX = 1.4;

/** Font size and theme controls for readers. Persisted by ThemeProvider. */
export function ReaderControls({ className }: { className?: string }) {
  const { fontScale, setFontScale } = useTheme();
  const pct = Math.round(fontScale * 100);

  return (
    <Popover.Root>
      <Tooltip content="Reading options">
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label="Reading options"
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border border-edge bg-surface text-fg-muted transition-colors hover:border-edge-strong hover:bg-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-raised data-[state=open]:text-fg",
              className
            )}
          >
            <Type className="h-[18px] w-[18px]" />
          </button>
        </Popover.Trigger>
      </Tooltip>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 rounded-xl border border-edge bg-surface p-4 shadow-lg animate-scale-in origin-[var(--radix-popover-content-transform-origin)]"
        >
          <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">Text size</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFontScale(fontScale - STEP)}
              disabled={fontScale <= MIN + 0.001}
              aria-label="Decrease text size"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-edge text-fg-muted transition-colors hover:bg-raised hover:text-fg disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <div className="flex-1 text-center">
              <span className="font-serif text-lg">Aa</span>
              <span className="ml-2 text-xs tabular-nums text-fg-muted">{pct}%</span>
            </div>
            <button
              type="button"
              onClick={() => setFontScale(fontScale + STEP)}
              disabled={fontScale >= MAX - 0.001}
              aria-label="Increase text size"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-edge text-fg-muted transition-colors hover:bg-raised hover:text-fg disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setFontScale(1)}
            className="mt-2 text-xs text-fg-muted hover:text-fg hover:underline disabled:opacity-40"
            disabled={Math.abs(fontScale - 1) < 0.001}
          >
            Reset to default
          </button>
          <div className="my-4 h-px bg-edge" />
          <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-fg-subtle">Theme</p>
          <ThemeSegmented className="w-full justify-between" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default ReaderControls;
