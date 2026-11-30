"use client";
import { useState } from "react";
import { Mail, User } from "lucide-react";
import { navToOtp } from "../signup/actions";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Field, FieldError, Hint, Label } from "./ui/Field";
import { useToast } from "./ui/Toast";
import { PasswordField, PasswordStrength } from "./auth/PasswordField";

type Errors = Partial<Record<"firstName" | "lastName" | "email" | "password" | "form", string>>;

const SignUpComp = () => {
  const [data, setData] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((p) => ({ ...p, [name]: value }));
  };

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (data.firstName.trim().length < 3) next.firstName = "First name needs at least 3 characters.";
    if (data.lastName.trim().length < 3) next.lastName = "Last name needs at least 3 characters.";
    if (data.email.length < 3 || !/^\S+@\S+\.\S+$/.test(data.email)) next.email = "Enter a valid email address.";
    if (data.password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    const firstKey = (Object.keys(next) as (keyof Errors)[])[0];
    if (firstKey) return document.getElementById(`signup-${firstKey}`)?.focus();

    setLoading(true);
    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({}));

      if (res.status == 200) {
        toast.success("Account created", "Check your email for a verification code.");
        return navToOtp(result.user.email);
      } else if (res.status == 201) {
        toast.info("Account exists but isn't verified", "We sent you a new code.");
        return navToOtp(result.user);
      } else {
        const message = result.error || "Could not create your account.";
        setErrors({ form: message });
        toast.error("Sign up failed", message);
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <Label htmlFor="signup-firstName">First name</Label>
          <Input
            id="signup-firstName"
            name="firstName"
            autoComplete="given-name"
            placeholder="Ada"
            value={data.firstName}
            onChange={onChange}
            leftIcon={<User aria-hidden />}
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? "signup-firstName-error" : undefined}
            autoFocus
          />
          <FieldError id="signup-firstName-error">{errors.firstName}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="signup-lastName">Last name</Label>
          <Input
            id="signup-lastName"
            name="lastName"
            autoComplete="family-name"
            placeholder="Lovelace"
            value={data.lastName}
            onChange={onChange}
            aria-invalid={!!errors.lastName}
            aria-describedby={errors.lastName ? "signup-lastName-error" : undefined}
          />
          <FieldError id="signup-lastName-error">{errors.lastName}</FieldError>
        </Field>
      </div>
      <Field>
        <Label htmlFor="signup-email">Email</Label>
        <Input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={data.email}
          onChange={onChange}
          leftIcon={<Mail aria-hidden />}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "signup-email-error" : undefined}
        />
        <FieldError id="signup-email-error">{errors.email}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="signup-password">Password</Label>
        <PasswordField
          id="signup-password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={data.password}
          onChange={onChange}
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? "signup-password-error" : "signup-password-hint"}
        />
        <PasswordStrength value={data.password} />
        {!data.password && <Hint>Use 8+ characters with a mix of letters, numbers and symbols.</Hint>}
        <FieldError id="signup-password-error">{errors.password}</FieldError>
      </Field>
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        Create account
      </Button>
    </form>
  );
};

export default SignUpComp;
