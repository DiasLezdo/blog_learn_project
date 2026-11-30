"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearPasswordCookie } from "../signup/actions";
import { Button } from "./ui/Button";
import { Field, FieldError, Label } from "./ui/Field";
import { useToast } from "./ui/Toast";
import { PasswordField, PasswordStrength } from "./auth/PasswordField";

interface Props {
  value: string | undefined;
}

const ConfirmPass = ({ value }: Props) => {
  const [pass, setPass] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (pass.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (pass.confirmPassword.length < 6) next.confirmPassword = "Please confirm your password.";
    else if (pass.confirmPassword !== pass.password) next.confirmPassword = "Passwords don't match.";
    setErrors(next);
    if (next.password) return document.getElementById("confirm-password")?.focus();
    if (next.confirmPassword) return document.getElementById("confirm-password2")?.focus();

    setLoading(true);
    try {
      const res = await fetch("/api/user/forget/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Password-user-header": value ? value : "",
        },
        body: JSON.stringify({ password: pass.confirmPassword }),
      });
      const result = await res.json().catch(() => ({}));

      if (res.status == 200) {
        clearPasswordCookie();
        toast.success("Password updated", "Sign in with your new password.");
        return router.push("/signin");
      } else if (res.status == 404) {
        clearPasswordCookie();
        toast.error("Reset link expired", "Please start again.");
        return router.push("/signup");
      } else {
        setErrors({ form: result.error || "Could not update your password." });
      }
    } catch {
      setErrors({ form: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submitHandler} noValidate className="space-y-4">
      {errors.form && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger animate-slide-down">
          {errors.form}
        </div>
      )}
      <Field>
        <Label htmlFor="confirm-password">New password</Label>
        <PasswordField
          id="confirm-password"
          autoComplete="new-password"
          value={pass.password}
          onChange={(e) => setPass((p) => ({ ...p, password: e.target.value }))}
          autoFocus
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? "confirm-password-error" : undefined}
        />
        <PasswordStrength value={pass.password} />
        <FieldError id="confirm-password-error">{errors.password}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="confirm-password2">Confirm new password</Label>
        <PasswordField
          id="confirm-password2"
          autoComplete="new-password"
          value={pass.confirmPassword}
          onChange={(e) => setPass((p) => ({ ...p, confirmPassword: e.target.value }))}
          aria-invalid={!!errors.confirmPassword}
          aria-describedby={errors.confirmPassword ? "confirm-password2-error" : undefined}
        />
        <FieldError id="confirm-password2-error">{errors.confirmPassword}</FieldError>
      </Field>
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        Update password
      </Button>
    </form>
  );
};

export default ConfirmPass;
