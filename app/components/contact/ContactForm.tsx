"use client";
import { useState } from "react";
import { CheckCircle2, Mail, MessageSquare, Tag } from "lucide-react";
import { Button } from "../ui/Button";
import { Input, Textarea } from "../ui/Input";
import { Field, FieldError, Label } from "../ui/Field";
import { useToast } from "../ui/Toast";

const MESSAGE_MAX = 2000;

/** Feedback form. Sends multipart email/subject/message to POST /api/feedback. */
export function ContactForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [values, setValues] = useState({ email: defaultEmail, subject: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<"email" | "subject" | "message" | "form", string>>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const toast = useToast();

  const set = (k: keyof typeof values, v: string) => setValues((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(values.email)) next.email = "Enter a valid email so we can reply.";
    if (values.subject.trim().length < 3) next.subject = "Give your message a short subject.";
    if (values.message.trim().length < 10) next.message = "Tell us a little more (at least 10 characters).";
    if (values.message.length > MESSAGE_MAX) next.message = `Keep it under ${MESSAGE_MAX} characters.`;
    setErrors(next);
    const first = (Object.keys(next) as (keyof typeof next)[])[0];
    if (first) return document.getElementById(`contact-${first}`)?.focus();

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("email", values.email.trim());
      formData.append("subject", values.subject.trim());
      formData.append("message", values.message.trim());
      const res = await fetch("/api/feedback", { method: "POST", body: formData });
      const result = await res.json().catch(() => ({}));
      if (res.status === 200) {
        setSent(true);
        toast.success("Message sent", result.message || "Thanks, we'll be in touch.");
      } else {
        setErrors({ form: result.message || "Your message was not sent. Please try again later." });
      }
    } catch {
      setErrors({ form: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center rounded-xl border border-success/30 bg-success-soft px-6 py-10 text-center animate-in">
        <CheckCircle2 className="h-10 w-10 text-success" aria-hidden />
        <h2 className="mt-3 font-sans text-lg font-semibold tracking-normal">Thanks, we got it</h2>
        <p className="mt-1 max-w-sm text-sm text-fg-muted">We read every message. If it needs a reply, we&apos;ll write back to {values.email}.</p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSent(false);
            setValues({ email: values.email, subject: "", message: "" });
          }}
        >
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {errors.form && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger animate-slide-down">
          {errors.form}
        </div>
      )}
      <Field>
        <Label htmlFor="contact-email" required>
          Your email
        </Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          leftIcon={<Mail aria-hidden />}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
        />
        <FieldError id="contact-email-error">{errors.email}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="contact-subject" required>
          Subject
        </Label>
        <Input
          id="contact-subject"
          name="subject"
          placeholder="Feature idea, bug report, hello…"
          value={values.subject}
          onChange={(e) => set("subject", e.target.value)}
          leftIcon={<Tag aria-hidden />}
          maxLength={120}
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
        />
        <FieldError id="contact-subject-error">{errors.subject}</FieldError>
      </Field>
      <Field>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="contact-message" required>
            Message
          </Label>
          <span className={`text-xs tabular-nums ${values.message.length > MESSAGE_MAX ? "text-danger" : "text-fg-subtle"}`} aria-live="polite">
            {values.message.length}/{MESSAGE_MAX}
          </span>
        </div>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          placeholder="What's on your mind?"
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        <FieldError id="contact-message-error">{errors.message}</FieldError>
      </Field>
      <Button type="submit" size="lg" loading={loading} leftIcon={<MessageSquare className="h-4 w-4" />} className="w-full sm:w-auto">
        Send message
      </Button>
    </form>
  );
}

export default ContactForm;
