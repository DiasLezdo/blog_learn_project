"use client";
import { useState } from "react";
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { AlignCenter, AlignLeft, AlignRight, Loader2, Maximize2, Minimize2, Trash2, Type } from "lucide-react";
import { cn } from "@/libs/utils";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";

const widths = [50, 75, 100];

export function FigureView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const { src, alt, align, width, uploading } = node.attrs as {
    src: string;
    alt: string;
    align: "left" | "center" | "right";
    width: number | null;
    uploading: boolean;
  };
  const [editingAlt, setEditingAlt] = useState(false);
  const [altDraft, setAltDraft] = useState(alt || "");
  const w = width ?? 100;

  const figureClass = cn(
    "relative my-6",
    align === "left" && "float-left mr-6 mb-4",
    align === "right" && "float-right ml-6 mb-4",
    align === "left" || align === "right" ? "" : "mx-auto"
  );

  return (
    <NodeViewWrapper
      as="figure"
      data-align={align !== "center" ? align : undefined}
      className={cn(figureClass, uploading && "figure-uploading", selected && "ring-2 ring-accent/40 rounded-xl")}
      style={{ width: align === "center" ? `${w}%` : `${Math.min(w, 50)}%` }}
      draggable
      data-drag-handle
    >
      <div className="relative" contentEditable={false}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt || ""} className="block w-full rounded-xl" draggable={false} />
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/30 text-white">
            <Loader2 className="h-6 w-6 animate-spin" aria-label="Uploading" />
          </span>
        )}
        {!uploading && (
          <div
            className={cn(
              "absolute left-1/2 top-2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-md border border-edge bg-surface/95 p-0.5 shadow-md backdrop-blur transition-opacity",
              selected ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100 [figure:hover_&]:opacity-100"
            )}
          >
            {(
              [
                ["left", AlignLeft, "Float left"],
                ["center", AlignCenter, "Center"],
                ["right", AlignRight, "Float right"],
              ] as const
            ).map(([val, Icon, label]) => (
              <button
                key={val}
                type="button"
                aria-label={label}
                title={label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => updateAttributes({ align: val })}
                className={cn("flex h-7 w-7 items-center justify-center rounded text-fg-muted hover:bg-raised hover:text-fg", align === val && "bg-raised text-fg")}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
            <span className="mx-0.5 h-4 w-px bg-edge" />
            {widths.map((val) => (
              <button
                key={val}
                type="button"
                aria-label={`Width ${val}%`}
                title={`${val}% width`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => updateAttributes({ width: val === 100 ? null : val })}
                className={cn("h-7 rounded px-1.5 text-[11px] font-medium text-fg-muted hover:bg-raised hover:text-fg", w === val && "bg-raised text-fg")}
              >
                {val === 100 ? <Maximize2 className="h-3.5 w-3.5" /> : val === 50 ? <Minimize2 className="h-3.5 w-3.5" /> : `${val}%`}
              </button>
            ))}
            <span className="mx-0.5 h-4 w-px bg-edge" />
            <button
              type="button"
              aria-label="Edit alt text"
              title="Alt text"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setAltDraft(alt || "");
                setEditingAlt((v) => !v);
              }}
              className={cn("flex h-7 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-fg-muted hover:bg-raised hover:text-fg", !alt && "text-warning")}
            >
              <Type className="h-3.5 w-3.5" /> Alt
            </button>
            <button
              type="button"
              aria-label="Remove image"
              title="Remove"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => deleteNode()}
              className="flex h-7 w-7 items-center justify-center rounded text-fg-muted hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {editingAlt && (
          <div className="absolute left-1/2 top-12 z-10 flex w-[min(90%,20rem)] -translate-x-1/2 items-center gap-2 rounded-lg border border-edge bg-surface p-2 shadow-lg">
            <Input
              autoFocus
              value={altDraft}
              onChange={(e) => setAltDraft(e.target.value)}
              placeholder="Describe the image for screen readers"
              aria-label="Alt text"
              className="h-8 text-xs"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  updateAttributes({ alt: altDraft.trim() });
                  setEditingAlt(false);
                }
                if (e.key === "Escape") setEditingAlt(false);
              }}
            />
            <Button
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                updateAttributes({ alt: altDraft.trim() });
                setEditingAlt(false);
              }}
            >
              Save
            </Button>
          </div>
        )}
      </div>
      <NodeViewContent
        className={cn("mt-2 min-h-[1.4em] text-center font-sans text-[0.8em] text-fg-muted", node.content.size === 0 && "is-empty")}
      />
    </NodeViewWrapper>
  );
}

export default FigureView;
