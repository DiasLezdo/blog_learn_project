import * as React from "react";
import { cn, formatCompact } from "@/libs/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string;
  value: number | string;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("surface-card flex items-start gap-4 p-5", className)}>
      {icon && (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent [&>svg]:h-5 [&>svg]:w-5">
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{label}</p>
        <p className="mt-1 font-sans text-2xl font-semibold tabular-nums tracking-tight text-fg">
          {typeof value === "number" ? formatCompact(value) : value}
        </p>
        {hint && <p className="mt-0.5 truncate text-xs text-fg-muted">{hint}</p>}
      </div>
    </div>
  );
}

export default StatCard;
