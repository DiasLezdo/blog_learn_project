import * as React from "react";
import { cn } from "@/libs/utils";

export function Label({ className, children, required, ...props }: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return (
    <label className={cn("mb-1.5 block text-sm font-medium text-fg", className)} {...props}>
      {children}
      {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
    </label>
  );
}

export function Hint({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn("mt-1.5 text-xs text-fg-muted", className)}>{children}</p>;
}

export function FieldError({ id, children, className }: { id?: string; children?: React.ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className={cn("mt-1.5 text-xs font-medium text-danger animate-slide-down", className)}>
      {children}
    </p>
  );
}

export function Field({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("space-y-0", className)}>{children}</div>;
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-edge bg-raised px-1.5 font-mono text-[11px] font-medium text-fg-muted",
        className
      )}
    >
      {children}
    </kbd>
  );
}
