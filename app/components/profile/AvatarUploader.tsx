"use client";
import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { Progress } from "../ui/Progress";
import { useToast } from "../ui/Toast";
import { cn } from "@/libs/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/**
 * Avatar with click-to-upload. Uploads via PUT /api/profile/photo (multipart "file"),
 * shows a local preview immediately and a progress bar while uploading.
 */
export function AvatarUploader({
  src,
  firstName,
  lastName,
  size = "2xl",
  className,
  compact,
}: {
  src?: string;
  firstName?: string;
  lastName?: string;
  size?: "xl" | "2xl";
  className?: string;
  /** Smaller control variant used inside forms */
  compact?: boolean;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | undefined>(undefined);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();
  const toast = useToast();

  const upload = (file: File) => {
    setError("");
    if (!TYPES.includes(file.type)) {
      setError("Use a PNG, JPEG, WebP or GIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be under 5 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", "/api/profile/photo");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setProgress(null);
      if (xhr.status === 200) {
        toast.success("Profile photo updated");
        router.refresh();
      } else {
        let message = "Upload failed";
        try {
          message = JSON.parse(xhr.responseText)?.error || message;
        } catch {}
        setError(message);
        setPreview(undefined);
        toast.error("Could not update photo", message);
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setPreview(undefined);
      setError("Network error. Please try again.");
    };
    xhr.send(formData);
  };

  const busy = progress !== null;

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className="relative">
        <Avatar src={preview ?? src} firstName={firstName} lastName={lastName} size={size} ring className="bg-surface" />
        <label
          htmlFor={inputId}
          className={cn(
            "absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/0 text-white opacity-0 transition-all hover:bg-black/40 hover:opacity-100 focus-within:bg-black/40 focus-within:opacity-100",
            busy && "bg-black/50 opacity-100"
          )}
        >
          {busy ? <Loader2 className="h-6 w-6 animate-spin" aria-hidden /> : <Camera className="h-6 w-6" aria-hidden />}
          <span className="sr-only">Change profile photo</span>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={TYPES.join(",")}
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
          />
        </label>
        {!compact && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            aria-label="Change profile photo"
            className="absolute -bottom-1 -right-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-edge bg-surface text-fg-muted shadow-sm transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Camera className="h-4 w-4" />
          </button>
        )}
      </div>
      {busy && <Progress value={progress ?? 0} label="Upload progress" className="w-28" />}
      {compact && (
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="text-xs font-medium text-accent hover:underline">
          Change photo
        </button>
      )}
      {error && (
        <p role="alert" className="max-w-[16rem] text-center text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default AvatarUploader;
