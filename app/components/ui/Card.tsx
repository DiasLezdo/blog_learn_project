import * as React from "react";
import { cn } from "@/libs/utils";

export function Card({ className, children, interactive, ...props }: React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-edge bg-surface shadow-xs",
        interactive && "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:border-edge-strong",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("flex flex-col gap-1 p-5 pb-3", className)}>{children}</div>;
}

export function CardTitle({ className, children, as: Comp = "h3" }: { className?: string; children: React.ReactNode; as?: React.ElementType }) {
  return <Comp className={cn("font-sans text-base font-semibold tracking-normal text-fg", className)}>{children}</Comp>;
}

export function CardDescription({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn("text-sm text-fg-muted", className)}>{children}</p>;
}

export function CardContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("p-5 pt-0", className)}>{children}</div>;
}

export function CardFooter({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("flex items-center gap-2 border-t border-edge p-4", className)}>{children}</div>;
}

export default Card;
