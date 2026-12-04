import { cn } from "@/libs/utils";

/**
 * Button class helpers. This module has no "use client" directive on purpose
 * so that server components can call buttonClasses() for link styling.
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "link";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon" | "icon-sm";

export const buttonBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-all duration-150 ease-out select-none disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.98]";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover shadow-xs",
  secondary: "bg-raised text-fg hover:bg-sunken border border-edge",
  outline: "border border-edge-strong bg-transparent text-fg hover:bg-raised",
  ghost: "bg-transparent text-fg-muted hover:bg-raised hover:text-fg",
  danger: "bg-danger text-white hover:opacity-90 shadow-xs",
  link: "bg-transparent text-accent underline-offset-4 hover:underline px-0 h-auto",
};

export const buttonSizes: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-base",
  icon: "h-10 w-10 p-0",
  "icon-sm": "h-8 w-8 p-0",
};

export const buttonClasses = (variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) =>
  cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);
