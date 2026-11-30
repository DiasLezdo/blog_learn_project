"use client";
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, Trash2 } from "lucide-react";
import { cn } from "@/libs/utils";
import type { CalloutType } from "../extensions/Callout";

const types: { value: CalloutType; label: string; icon: React.ComponentType<{ className?: string }>; cls: string }[] = [
  { value: "info", label: "Info", icon: Info, cls: "bg-info-soft border-info/30 text-info" },
  { value: "success", label: "Success", icon: CheckCircle2, cls: "bg-success-soft border-success/30 text-success" },
  { value: "warning", label: "Warning", icon: AlertTriangle, cls: "bg-warning-soft border-warning/30 text-warning" },
  { value: "danger", label: "Danger", icon: OctagonAlert, cls: "bg-danger-soft border-danger/30 text-danger" },
];

export function CalloutView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const current = types.find((t) => t.value === node.attrs.type) ?? types[0];
  const Icon = current.icon;
  return (
    <NodeViewWrapper
      className={cn("group relative my-6 rounded-xl border p-4 pl-12 font-sans text-[0.9em]", current.cls, selected && "ring-2 ring-accent/40")}
      data-type={node.attrs.type}
    >
      <Icon className="absolute left-4 top-4 h-5 w-5" aria-hidden />
      <div
        className="absolute -top-3 right-3 hidden items-center gap-0.5 rounded-md border border-edge bg-surface p-0.5 shadow-sm group-hover:flex group-focus-within:flex"
        contentEditable={false}
      >
        {types.map((t) => (
          <button
            key={t.value}
            type="button"
            title={t.label}
            aria-label={`${t.label} callout`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => updateAttributes({ type: t.value })}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded text-fg-muted hover:bg-raised hover:text-fg",
              node.attrs.type === t.value && "bg-raised text-fg"
            )}
          >
            <t.icon className="h-3.5 w-3.5" />
          </button>
        ))}
        <span className="mx-0.5 h-4 w-px bg-edge" />
        <button
          type="button"
          aria-label="Remove callout"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => deleteNode()}
          className="flex h-7 w-7 items-center justify-center rounded text-fg-muted hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <NodeViewContent className="text-fg [&>p]:my-1" />
    </NodeViewWrapper>
  );
}

export default CalloutView;
