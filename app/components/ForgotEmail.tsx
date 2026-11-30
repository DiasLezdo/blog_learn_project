"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { navToOtp } from "../signup/actions";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Field, FieldError, Hint, Label } from "./ui/Field";
import { useToast } from "./ui/Toast";

const ForgotEmail = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email.length < 5 || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      document.getElementById("forgot-email")?.focus();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/user/forget/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await res.json().catch(() => ({}));
      if (res.status == 200) {
        toast.success("Code sent", "Check your inbox for a reset code.");
        return navToOtp(result.user, "password");
      } else {
        setError(result.error || result.message || "We couldn't find that account.");
        document.getElementById("forgot-email")?.focus();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submitHandler} noValidate className="space-y-4">
      <Field>
        <Label htmlFor="forgot-email">Email</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail aria-hidden />}
          autoFocus
          aria-invalid={!!error}
          aria-describedby={error ? "forgot-email-error" : "forgot-email-hint"}
        />
        <Hint className={error ? "sr-only" : undefined}>We&apos;ll email you a one-time code to reset your password.</Hint>
        <FieldError id="forgot-email-error">{error}</FieldError>
      </Field>
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        Send reset code
      </Button>
    </form>
  );
};

export default ForgotEmail;
