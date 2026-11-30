"use client";
import * as React from "react";
import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Input, type InputProps } from "../ui/Input";
import { cn } from "@/libs/utils";

/** Password input with a show/hide toggle. */
export const PasswordField = React.forwardRef<HTMLInputElement, Omit<InputProps, "type" | "rightIcon">>(({ className, ...props }, ref) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input ref={ref} type={show ? "text" : "password"} leftIcon={<Lock aria-hidden />} className={cn("pr-10", className)} {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-fg-subtle transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
});
PasswordField.displayName = "PasswordField";

export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Too short", "Weak", "Okay", "Good", "Strong"] as const;
  const s = Math.min(4, pw.length < 6 ? 0 : Math.max(1, score)) as 0 | 1 | 2 | 3 | 4;
  return { score: s, label: labels[s] };
}

export function PasswordStrength({ value }: { value: string }) {
  if (!value) return null;
  const { score, label } = passwordStrength(value);
  const tones = ["bg-danger", "bg-danger", "bg-warning", "bg-accent", "bg-success"];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full bg-edge transition-colors", i <= score && tones[score])} />
        ))}
      </div>
      <p className="mt-1 text-xs text-fg-muted">
        Password strength: <span className="font-medium text-fg">{label}</span>
      </p>
    </div>
  );
}

export default PasswordField;
