"use client";
import { useMemo, useState } from "react";
import { CalendarClock, Eye, EyeOff, Globe, Link2, Send, X } from "lucide-react";
import { cn, POST_CATEGORIES, slugify } from "@/libs/utils";
import { Dialog, DialogContent, DialogFooter } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { Input, Select, Textarea } from "../ui/Input";
import { Field, FieldError, Hint, Label } from "../ui/Field";
import { Switch } from "../ui/Switch";
import type { EditorDraft, PostVisibility } from "./types";

export interface PublishErrors {
  title?: string;
  description?: string;
  content?: string;
  cover?: string;
  scheduledAt?: string;
}

function Counter({ value, max, warnAt }: { value: number; max: number; warnAt?: number }) {
  const over = value > max;
  const warn = warnAt !== undefined && value > warnAt;
  return (
    <span className={cn("ml-auto tabular-nums text-[11px]", over ? "text-danger" : warn ? "text-warning" : "text-fg-subtle")} aria-live="polite">
      {value}/{max}
    </span>
  );
}

export function PublishPanel({
  open,
  onOpenChange,
  draft,
  onChange,
  onPublish,
  onSaveDraft,
  loading,
  mode,
  coverSrc,
  errors,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  draft: EditorDraft;
  onChange: (patch: Partial<EditorDraft>) => void;
  onPublish: () => void;
  onSaveDraft: () => void;
  loading: boolean;
  mode: "new" | "edit";
  coverSrc: string;
  errors: PublishErrors;
}) {
  const [tagInput, setTagInput] = useState("");
  const [schedule, setSchedule] = useState(draft.status === "scheduled");

  const site = typeof window !== "undefined" ? window.location.host : "belogoo";
  const previewTitle = draft.seoTitle || draft.title || "Untitled story";
  const previewDesc = draft.seoDescription || draft.description || "Add an excerpt so readers know what this is about.";
  const minSchedule = useMemo(() => {
    const d = new Date(Date.now() + 5 * 60 * 1000);
    d.setSeconds(0, 0);
    return d.toISOString().slice(0, 16);
  }, []);

  const addTag = (raw: string) => {
    const t = raw.trim().toLowerCase().replace(/^#/, "").replace(/[^a-z0-9-\s]/g, "").replace(/\s+/g, "-");
    if (!t || t.length > 30) return;
    if (draft.tags.includes(t) || draft.tags.length >= 8) return;
    onChange({ tags: [...draft.tags, t] });
  };

  const visibilities: { value: PostVisibility; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: "public", label: "Public", desc: "Listed on the home feed and search", icon: Globe },
    { value: "unlisted", label: "Unlisted", desc: "Only people with the link can read it", icon: Link2 },
    { value: "private", label: "Private", desc: "Only you can see it", icon: EyeOff },
  ];

  const publishLabel = schedule ? "Schedule" : mode === "edit" && draft.status === "published" ? "Update" : "Publish now";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Ready to publish?" description="Fine-tune how your story appears to readers and search engines." size="xl" className="p-0">
        <div className="grid max-h-[70vh] gap-0 overflow-y-auto md:grid-cols-[1fr_20rem] scrollbar-thin">
          <div className="space-y-5 p-6">
            {(errors.title || errors.content || errors.cover) && (
              <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft p-3 text-sm text-danger">
                <ul className="list-disc space-y-0.5 pl-4">
                  {errors.title && <li>{errors.title}</li>}
                  {errors.content && <li>{errors.content}</li>}
                  {errors.cover && <li>{errors.cover}</li>}
                </ul>
              </div>
            )}

            <Field>
              <Label htmlFor="pp-description" required className="flex items-center">
                Excerpt <Counter value={draft.description.length} max={300} warnAt={220} />
              </Label>
              <Textarea
                id="pp-description"
                value={draft.description}
                onChange={(e) => onChange({ description: e.target.value.slice(0, 300) })}
                placeholder="A one or two sentence summary shown on cards and in search results."
                aria-invalid={!!errors.description}
                className="min-h-[80px]"
              />
              <FieldError>{errors.description}</FieldError>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <Label htmlFor="pp-category">Category</Label>
                <Select id="pp-category" value={draft.category} onChange={(e) => onChange({ category: e.target.value })}>
                  <option value="">Choose a category</option>
                  {POST_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field>
                <Label htmlFor="pp-slug">Slug</Label>
                <Input
                  id="pp-slug"
                  value={draft.slug}
                  onChange={(e) => onChange({ slug: slugify(e.target.value) || e.target.value.toLowerCase(), slugTouched: true })}
                  onBlur={(e) => onChange({ slug: slugify(e.target.value), slugTouched: true })}
                  placeholder="my-story-title"
                  className="font-mono text-xs"
                />
                <Hint>Used in metadata; readers still open stories by id.</Hint>
              </Field>
            </div>

            <Field>
              <Label htmlFor="pp-tags">Tags</Label>
              <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-edge bg-surface px-2 py-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
                {draft.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                    #{t}
                    <button type="button" aria-label={`Remove tag ${t}`} onClick={() => onChange({ tags: draft.tags.filter((x) => x !== t) })} className="rounded-full hover:bg-accent/20">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  id="pp-tags"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === "," || e.key === "Tab") && tagInput.trim()) {
                      e.preventDefault();
                      addTag(tagInput);
                      setTagInput("");
                    } else if (e.key === "Backspace" && !tagInput && draft.tags.length) {
                      onChange({ tags: draft.tags.slice(0, -1) });
                    }
                  }}
                  onBlur={() => {
                    if (tagInput.trim()) {
                      addTag(tagInput);
                      setTagInput("");
                    }
                  }}
                  placeholder={draft.tags.length >= 8 ? "Maximum 8 tags" : "Add a tag and press Enter"}
                  disabled={draft.tags.length >= 8}
                  className="min-w-[10rem] flex-1 bg-transparent px-1 text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
                />
              </div>
              <Hint>Up to 8 lowercase tags. Press Enter or comma to add.</Hint>
            </Field>

            <fieldset className="space-y-2">
              <legend className="mb-1.5 text-sm font-medium">SEO</legend>
              <Field>
                <Label htmlFor="pp-seo-title" className="flex items-center text-xs text-fg-muted">
                  Search title <Counter value={draft.seoTitle.length} max={70} warnAt={60} />
                </Label>
                <Input id="pp-seo-title" value={draft.seoTitle} onChange={(e) => onChange({ seoTitle: e.target.value.slice(0, 70) })} placeholder={draft.title || "Defaults to the story title"} />
              </Field>
              <Field>
                <Label htmlFor="pp-seo-desc" className="flex items-center text-xs text-fg-muted">
                  Meta description <Counter value={draft.seoDescription.length} max={170} warnAt={155} />
                </Label>
                <Textarea
                  id="pp-seo-desc"
                  value={draft.seoDescription}
                  onChange={(e) => onChange({ seoDescription: e.target.value.slice(0, 170) })}
                  placeholder={draft.description || "Defaults to the excerpt"}
                  className="min-h-[64px]"
                />
              </Field>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Visibility</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {visibilities.map((v) => (
                  <label
                    key={v.value}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-lg border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent",
                      draft.visible === v.value ? "border-accent bg-accent-soft/40" : "border-edge hover:bg-raised"
                    )}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      value={v.value}
                      checked={draft.visible === v.value}
                      onChange={() => onChange({ visible: v.value })}
                      className="sr-only"
                    />
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <v.icon className="h-4 w-4 text-fg-muted" /> {v.label}
                    </span>
                    <span className="text-xs text-fg-muted">{v.desc}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="rounded-lg border border-edge p-3">
              <Switch
                label="Schedule for later"
                description="Publish automatically at a date and time you choose."
                checked={schedule}
                onCheckedChange={(c) => {
                  setSchedule(c);
                  if (!c) onChange({ scheduledAt: "" });
                  else if (!draft.scheduledAt) onChange({ scheduledAt: minSchedule });
                }}
              />
              {schedule && (
                <Field className="mt-3">
                  <Label htmlFor="pp-schedule" className="sr-only">
                    Publish date and time
                  </Label>
                  <Input
                    id="pp-schedule"
                    type="datetime-local"
                    min={minSchedule}
                    value={draft.scheduledAt}
                    onChange={(e) => onChange({ scheduledAt: e.target.value })}
                    leftIcon={<CalendarClock />}
                    aria-invalid={!!errors.scheduledAt}
                  />
                  <FieldError>{errors.scheduledAt}</FieldError>
                </Field>
              )}
            </div>
          </div>

          <aside className="border-t border-edge bg-raised/50 p-6 md:border-l md:border-t-0">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-subtle">Share preview</p>
            <div className="overflow-hidden rounded-lg border border-edge bg-surface shadow-xs">
              {coverSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverSrc} alt="" className="aspect-[1.91/1] w-full object-cover" />
              ) : (
                <div className="flex aspect-[1.91/1] items-center justify-center bg-raised text-xs text-fg-subtle">No cover image</div>
              )}
              <div className="p-3">
                <p className="text-[11px] uppercase tracking-wide text-fg-subtle">{site}</p>
                <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-fg">{previewTitle}</p>
                <p className="mt-1 line-clamp-2 text-xs text-fg-muted">{previewDesc}</p>
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs text-fg-muted">
              <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              This is roughly how the story card looks when shared on social networks.
            </p>
          </aside>
        </div>
        <DialogFooter className="mt-0 border-t border-edge px-6 py-4">
          <Button variant="ghost" onClick={onSaveDraft} disabled={loading}>
            Save as draft
          </Button>
          <Button onClick={onPublish} loading={loading} leftIcon={schedule ? <CalendarClock className="h-4 w-4" /> : <Send className="h-4 w-4" />}>
            {publishLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default PublishPanel;
