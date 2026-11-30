import * as React from "react";
import Link from "next/link";
import { cn } from "@/libs/utils";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "outline";

const tones: Record<Tone, string> = {
  neutral: "bg-raised text-fg-muted",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  outline: "border border-edge-strong text-fg-muted bg-transparent",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  dot,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5",
        tones[tone],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

export function Tag({ tag, className, size = "sm" }: { tag: string; className?: string; size?: "sm" | "md" }) {
  return (
    <Link
      href={`/tag/${encodeURIComponent(tag)}`}
      className={cn(
        "inline-flex items-center rounded-full border border-edge bg-surface font-medium text-fg-muted transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent",
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm",
        className
      )}
    >
      #{tag}
    </Link>
  );
}

export default Badge;
