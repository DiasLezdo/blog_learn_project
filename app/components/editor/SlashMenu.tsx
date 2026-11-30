"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { SuggestionKeyDownProps, SuggestionProps } from "@tiptap/suggestion";
import {
  CheckSquare,
  Code,
  Code2,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  Info,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Table,
  Type,
  Video,
} from "lucide-react";
import { cn } from "@/libs/utils";
import type { SlashItem } from "./extensions/SlashCommand";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  text: Type,
  h2: Heading2,
  h3: Heading3,
  h4: Heading4,
  list: List,
  "list-ordered": ListOrdered,
  "check-square": CheckSquare,
  quote: Quote,
  code: Code,
  "code-2": Code2,
  info: Info,
  minus: Minus,
  table: Table,
  image: ImageIcon,
  link: LinkIcon,
  youtube: Video,
};

export interface SlashMenuRef {
  onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

export const SlashMenu = forwardRef<SlashMenuRef, SuggestionProps<SlashItem>>(function SlashMenu({ items, command }, ref) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setIndex(0), [items]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const select = (i: number) => {
    const item = items[i];
    if (item) command(item);
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === "ArrowDown") {
        setIndex((i) => (items.length ? (i + 1) % items.length : 0));
        return true;
      }
      if (event.key === "ArrowUp") {
        setIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        select(index);
        return true;
      }
      return false;
    },
  }));

  const groups = Array.from(new Set(items.map((i) => i.group)));

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label="Insert block"
      className="max-h-[360px] w-72 overflow-y-auto rounded-xl border border-edge bg-surface p-1.5 shadow-lg animate-scale-in scrollbar-thin"
    >
      {items.length === 0 ? (
        <p className="px-3 py-4 text-center text-sm text-fg-muted">No matching blocks</p>
      ) : (
        groups.map((group) => (
          <div key={group}>
            <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">{group}</p>
            {items.map((item, i) => {
              if (item.group !== group) return null;
              const Icon = icons[item.icon] ?? Type;
              const active = i === index;
              return (
                <button
                  key={item.title}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-index={i}
                  onMouseEnter={() => setIndex(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => select(i)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors",
                    active ? "bg-raised" : "hover:bg-raised/70"
                  )}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-edge bg-surface text-fg-muted">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-fg">{item.title}</span>
                    <span className="block truncate text-xs text-fg-muted">{item.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
});

export default SlashMenu;
