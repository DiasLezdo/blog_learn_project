"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AtSign } from "lucide-react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Field, FieldError, Hint, Label } from "../ui/Field";
import { useToast } from "../ui/Toast";
import { SignOutButton } from "../profile/SignOutButton";

const USERNAME_RX = /^[a-z0-9_]{3,24}$/;

/** Username + email (read-only) + sign out. Sends PUT /api/user/preferences { username }. */
export function AccountForm({ initialUsername, email }: { initialUsername: string; email: string }) {
  const [username, setUsername] = useState(initialUsername);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const dirty = username.trim().toLowerCase() !== initialUsername;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    if (u && !USERNAME_RX.test(u)) {
      setError("3–24 characters: lowercase letters, numbers and underscores.");
      document.getElementById("account-username")?.focus();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u }),
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(u ? `You're now @${u}` : "Username removed");
        router.refresh();
      } else {
        setError(result?.error || "Could not save username.");
        document.getElementById("account-username")?.focus();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field>
          <Label htmlFor="account-username">Username</Label>
          <Input
            id="account-username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            placeholder="yourname"
            leftIcon={<AtSign aria-hidden />}
            autoComplete="username"
            maxLength={24}
            aria-invalid={!!error}
            aria-describedby={error ? "account-username-error" : "account-username-hint"}
          />
          <Hint className={error ? "sr-only" : undefined}>Shown as @handle on your profile. Leave empty to remove it.</Hint>
          <FieldError id="account-username-error">{error}</FieldError>
        </Field>

        <Field>
          <Label htmlFor="account-email">Email</Label>
          <Input id="account-email" value={email} readOnly disabled autoComplete="email" />
          <Hint>Your email is used to sign in and cannot be changed here.</Hint>
        </Field>

        <div className="flex justify-end">
          <Button type="submit" loading={loading} disabled={!dirty}>
            Save username
          </Button>
        </div>
      </form>

      <section className="rounded-xl border border-edge bg-raised/50 p-5">
        <h3 className="font-sans text-sm font-semibold tracking-normal">Session</h3>
        <p className="mt-1 text-sm text-fg-muted">Sign out of Belogoo on this device.</p>
        <SignOutButton className="mt-4" />
      </section>
    </div>
  );
}

export default AccountForm;
