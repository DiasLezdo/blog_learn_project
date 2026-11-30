"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, RefreshCw } from "lucide-react";
import { clearOtpCookie, navToPassword } from "../signup/actions";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Field, FieldError, Hint, Label } from "./ui/Field";
import { useToast } from "./ui/Toast";

interface Props {
  useEmail: string | undefined;
  type: string | undefined;
}

const RESEND_COOLDOWN = 60;

const OTP = ({ useEmail, type }: Props) => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.trim();
    if (code.length < 9) {
      setError("Enter the full code from your email.");
      document.getElementById("otp-code")?.focus();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/user/otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-OTP-user-header": useEmail ? useEmail : "",
        },
        body: JSON.stringify({ otp: code, type }),
      });
      const result = await res.json().catch(() => ({}));

      if (res.status == 200) {
        await clearOtpCookie();
        toast.success("Email verified", "You're all set.");
        router.push("/home");
        router.refresh();
        return;
      } else if (res.status == 404) {
        await clearOtpCookie();
        toast.error("This verification link expired", "Please sign in again.");
        return router.push("/signin");
      } else if (res.status == 201) {
        await clearOtpCookie();
        return navToPassword(result.user.email);
      } else {
        setError(result.error || "That code didn't work.");
        document.getElementById("otp-code")?.focus();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError("");
    try {
      const res = await fetch("/api/user/otp", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "X-OTP-user-header": useEmail ? useEmail : "",
        },
      });
      const result = await res.json().catch(() => ({}));
      if (res.status == 200) {
        toast.success("New code sent", "Check your inbox. It expires in a minute.");
        setCooldown(RESEND_COOLDOWN);
        return;
      } else if (res.status == 404) {
        return router.push("/signin");
      } else {
        setError(result.error || "Could not resend the code.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={submitHandler} noValidate className="space-y-4">
      <Field>
        <Label htmlFor="otp-code">Verification code</Label>
        <Input
          id="otp-code"
          name="otp"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\s/g, ""))}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (text) {
              e.preventDefault();
              setOtp(text.trim());
            }
          }}
          placeholder="Paste the 10-character code"
          autoComplete="one-time-code"
          inputMode="text"
          spellCheck={false}
          autoFocus
          leftIcon={<KeyRound aria-hidden />}
          className="font-mono tracking-[0.2em]"
          aria-invalid={!!error}
          aria-describedby={error ? "otp-code-error" : "otp-code-hint"}
        />
        <Hint className={error ? "sr-only" : undefined}>
          Sent to <span className="font-medium text-fg">{useEmail}</span>. Codes are case-sensitive and valid for one minute.
        </Hint>
        <FieldError id="otp-code-error">{error}</FieldError>
      </Field>
      <Button type="submit" className="w-full" size="lg" loading={loading} disabled={otp.trim().length < 8}>
        Verify
      </Button>
      <div className="text-center text-sm text-fg-muted">
        Didn&apos;t get it?{" "}
        <button
          type="button"
          onClick={resendOtp}
          disabled={cooldown > 0 || resending}
          className="inline-flex items-center gap-1 font-medium text-accent hover:underline disabled:cursor-not-allowed disabled:text-fg-subtle disabled:no-underline"
          aria-live="polite"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} aria-hidden />
          {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending…" : "Resend code"}
        </button>
      </div>
    </form>
  );
};

export default OTP;
