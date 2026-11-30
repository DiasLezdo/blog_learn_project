"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { Facebook, Github, Linkedin, XTwitter as Twitter } from "./BrandIcons";
import { Button } from "../ui/Button";
import { Input, Textarea } from "../ui/Input";
import { Field, FieldError, Hint, Label } from "../ui/Field";
import { useToast } from "../ui/Toast";
import type { SocialLinkSet } from "./SocialLinks";

export interface ProfileFormValues {
  firstName: string;
  lastName: string;
  profession: string;
  bio: string;
  socialLinks: Required<SocialLinkSet>;
}

const BIO_MAX = 500;

type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

const socialFields: { key: keyof SocialLinkSet; label: string; placeholder: string; Icon: IconComponent }[] = [
  { key: "website", label: "Website", placeholder: "https://yoursite.com", Icon: Globe },
  { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/you", Icon: Twitter },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/you", Icon: Linkedin },
  { key: "github", label: "GitHub", placeholder: "https://github.com/you", Icon: Github },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/you", Icon: Facebook },
];

function isValidUrl(v: string) {
  if (!v.trim()) return true;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return !!u.hostname && u.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Edit name, profession, bio and social links. Sends PUT /api/profile (JSON). */
export function ProfileForm({ initial }: { initial: ProfileFormValues }) {
  const [values, setValues] = useState<ProfileFormValues>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initial), [values, initial]);

  const set = (key: keyof Omit<ProfileFormValues, "socialLinks">, v: string) => setValues((p) => ({ ...p, [key]: v }));
  const setSocial = (key: keyof SocialLinkSet, v: string) =>
    setValues((p) => ({ ...p, socialLinks: { ...p.socialLinks, [key]: v } }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (values.firstName.trim().length < 3) e.firstName = "First name needs at least 3 characters.";
    if (values.lastName.trim().length < 3) e.lastName = "Last name needs at least 3 characters.";
    if (values.profession.trim().length > 80) e.profession = "Keep it under 80 characters.";
    if (values.bio.length > BIO_MAX) e.bio = `Bio must be ${BIO_MAX} characters or fewer.`;
    for (const f of socialFields) {
      if (!isValidUrl(values.socialLinks[f.key] ?? "")) e[f.key] = "Enter a valid URL.";
    }
    setErrors(e);
    if (Object.keys(e).length) {
      const first = document.getElementById(`profile-${Object.keys(e)[0]}`);
      first?.focus();
    }
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          profession: values.profession.trim(),
          bio: values.bio.trim(),
          socialLinks: values.socialLinks,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (res.status === 200) {
        toast.success("Profile saved");
        router.refresh();
      } else {
        toast.error("Could not save profile", result?.error || "Please try again.");
      }
    } catch {
      toast.error("Network error", "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <Label htmlFor="profile-firstName" required>
            First name
          </Label>
          <Input
            id="profile-firstName"
            value={values.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? "profile-firstName-error" : undefined}
            autoComplete="given-name"
            maxLength={50}
          />
          <FieldError id="profile-firstName-error">{errors.firstName}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="profile-lastName" required>
            Last name
          </Label>
          <Input
            id="profile-lastName"
            value={values.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            aria-invalid={!!errors.lastName}
            aria-describedby={errors.lastName ? "profile-lastName-error" : undefined}
            autoComplete="family-name"
            maxLength={50}
          />
          <FieldError id="profile-lastName-error">{errors.lastName}</FieldError>
        </Field>
      </div>

      <Field>
        <Label htmlFor="profile-profession">What do you do?</Label>
        <Input
          id="profile-profession"
          value={values.profession}
          onChange={(e) => set("profession", e.target.value)}
          placeholder="Content writer, engineer, coach…"
          aria-invalid={!!errors.profession}
          aria-describedby={errors.profession ? "profile-profession-error" : undefined}
          maxLength={80}
        />
        <FieldError id="profile-profession-error">{errors.profession}</FieldError>
      </Field>

      <Field>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="profile-bio">Bio</Label>
          <span className={`text-xs tabular-nums ${values.bio.length > BIO_MAX ? "text-danger" : "text-fg-subtle"}`} aria-live="polite">
            {values.bio.length}/{BIO_MAX}
          </span>
        </div>
        <Textarea
          id="profile-bio"
          value={values.bio === "No Bio" ? "" : values.bio}
          onChange={(e) => set("bio", e.target.value)}
          placeholder="A few lines about you and what you write about."
          rows={4}
          aria-invalid={!!errors.bio}
          aria-describedby={errors.bio ? "profile-bio-error" : "profile-bio-hint"}
        />
        <Hint className={errors.bio ? "sr-only" : undefined}>Shown on your public author page.</Hint>
        <FieldError id="profile-bio-error">{errors.bio}</FieldError>
      </Field>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium text-fg">Social links</legend>
        {socialFields.map(({ key, label, placeholder, Icon }) => (
          <Field key={key}>
            <Label htmlFor={`profile-${key}`} className="sr-only">
              {label}
            </Label>
            <Input
              id={`profile-${key}`}
              type="url"
              inputMode="url"
              value={values.socialLinks[key] ?? ""}
              onChange={(e) => setSocial(key, e.target.value)}
              placeholder={placeholder}
              leftIcon={<Icon aria-hidden />}
              aria-label={label}
              aria-invalid={!!errors[key]}
              aria-describedby={errors[key] ? `profile-${key}-error` : undefined}
            />
            <FieldError id={`profile-${key}-error`}>{errors[key]}</FieldError>
          </Field>
        ))}
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-5">
        <p className="text-xs text-fg-muted" aria-live="polite">
          {dirty ? "You have unsaved changes." : "All changes saved."}
        </p>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => setValues(initial)} disabled={!dirty || loading}>
            Reset
          </Button>
          <Button type="submit" loading={loading} disabled={!dirty}>
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}

export default ProfileForm;
