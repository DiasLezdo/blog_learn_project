"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Mail } from "lucide-react";
import { navToOtp } from "../signup/actions";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Field, FieldError, Label } from "./ui/Field";
import { useToast } from "./ui/Toast";
import { PasswordField } from "./auth/PasswordField";

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/home";
  return raw;
}

function SignInForm() {
  const [data, setData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const nextPath = safeNext(searchParams.get("next"));

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((p) => ({ ...p, [name]: value }));
  };

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (data.email.length < 3 || !/^\S+@\S+\.\S+$/.test(data.email)) next.email = "Enter a valid email address.";
    if (data.password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    if (next.email) return document.getElementById("signin-email")?.focus();
    if (next.password) return document.getElementById("signin-password")?.focus();

    setLoading(true);
    try {
      const res = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({}));

      if (res.status == 200) {
        toast.success("Welcome back");
        router.push(nextPath);
        router.refresh();
        return;
      } else if (res.status == 201) {
        toast.info("Verify your email", "We sent a fresh code to your inbox.");
        return navToOtp(result.user);
      } else {
        const message = result.error || result.message || "Could not sign in.";
        setErrors({ form: message });
        toast.error("Sign in failed", message);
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
        <Label htmlFor="signin-email">Email</Label>
        <Input
          id="signin-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={data.email}
          onChange={onChange}
          leftIcon={<Mail aria-hidden />}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "signin-email-error" : undefined}
          autoFocus
        />
        <FieldError id="signin-email-error">{errors.email}</FieldError>
      </Field>
      <Field>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="signin-password">Password</Label>
          <Link href="/password/email" className="text-xs font-medium text-accent hover:underline">
            Forgot password?
          </Link>
        </div>
        <PasswordField
          id="signin-password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={data.password}
          onChange={onChange}
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? "signin-password-error" : undefined}
        />
        <FieldError id="signin-password-error">{errors.password}</FieldError>
      </Field>
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        Sign in
      </Button>
    </form>
  );
}

const SignInCom = () => (
  <Suspense fallback={<div className="skeleton h-56 w-full" aria-busy="true" />}>
    <SignInForm />
  </Suspense>
);

export default SignInCom;
