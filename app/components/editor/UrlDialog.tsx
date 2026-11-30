"use client";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Field, FieldError, Hint, Label } from "../ui/Field";
import { getYoutubeId, toEmbedUrl } from "./upload";

export type UrlKind = "image-url" | "youtube" | "embed";

const copy: Record<UrlKind, { title: string; label: string; hint: string; placeholder: string }> = {
  "image-url": {
    title: "Image from URL",
    label: "Image URL",
    hint: "Paste a direct link to a PNG, JPEG, WebP or GIF image.",
    placeholder: "https://example.com/photo.jpg",
  },
  youtube: {
    title: "Embed a YouTube video",
    label: "YouTube link",
    hint: "Any youtube.com or youtu.be link works.",
    placeholder: "https://www.youtube.com/watch?v=…",
  },
  embed: {
    title: "Embed",
    label: "Link",
    hint: "Supported: CodePen, CodeSandbox, StackBlitz and Vimeo.",
    placeholder: "https://codepen.io/user/pen/abc",
  },
};

export function UrlDialog({
  kind,
  onClose,
  onSubmit,
}: {
  kind: UrlKind | null;
  onClose: () => void;
  onSubmit: (kind: UrlKind, value: string, alt?: string) => void;
}) {
  const [value, setValue] = useState("");
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (kind) {
      setValue("");
      setAlt("");
      setError("");
    }
  }, [kind]);

  if (!kind) return null;
  const c = copy[kind];

  const submit = () => {
    const v = value.trim();
    if (!v) return setError("Please paste a link.");
    if (kind === "image-url") {
      if (!/^https?:\/\//i.test(v)) return setError("Image links must start with http:// or https://");
      onSubmit(kind, v, alt.trim());
    } else if (kind === "youtube") {
      if (!getYoutubeId(v)) return setError("That doesn't look like a YouTube link.");
      onSubmit(kind, v);
    } else {
      const embed = toEmbedUrl(v);
      if (!embed) return setError("That site isn't supported. We'll insert it as a link instead if you continue.");
      onSubmit(kind, embed);
    }
  };

  return (
    <Dialog open={!!kind} onOpenChange={(o) => !o && onClose()}>
      <DialogContent title={c.title} size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="space-y-4"
        >
          <Field>
            <Label htmlFor="url-dialog-input">{c.label}</Label>
            <Input
              id="url-dialog-input"
              autoFocus
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              placeholder={c.placeholder}
              aria-invalid={!!error}
              aria-describedby="url-dialog-hint url-dialog-error"
            />
            <Hint className="!mt-1.5" >
              <span id="url-dialog-hint">{c.hint}</span>
            </Hint>
            <FieldError id="url-dialog-error">{error}</FieldError>
          </Field>
          {kind === "image-url" && (
            <Field>
              <Label htmlFor="url-dialog-alt">Alt text</Label>
              <Input id="url-dialog-alt" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image" />
            </Field>
          )}
          <DialogFooter className="mt-2">
            {kind === "embed" && error.includes("insert it as a link") ? (
              <Button type="button" variant="outline" onClick={() => onSubmit("embed", "link:" + value.trim())}>
                Insert as link
              </Button>
            ) : null}
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Insert</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default UrlDialog;
