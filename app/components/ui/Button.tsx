"use client";
import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./buttonStyles";

export type { ButtonSize, ButtonVariant };
export { buttonClasses };

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  href?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", loading, href, leftIcon, rightIcon, children, disabled, ...props },
    ref
  ) => {
    const classes = buttonClasses(variant, size, className);
    const content = (
      <>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </>
    );
    if (href) {
      return (
        <Link href={href} className={classes} aria-disabled={disabled || loading}>
          {content}
        </Link>
      );
    }
    return (
      <button ref={ref} className={classes} disabled={disabled || loading} aria-busy={loading} {...props}>
        {content}
      </button>
    );
  }
);
Button.displayName = "Button";

export default Button;
