"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { ImagePlus, RefreshCw, Trash2, ZoomIn } from "lucide-react";
import { cn } from "@/libs/utils";
import { Dialog, DialogContent, DialogFooter } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Label } from "../ui/Field";
import { useToast } from "../ui/Toast";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, isImageFile } from "./upload";

async function cropToFile(src: string, area: Area, name = "cover.jpg"): Promise<File> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });
  const maxW = 1600;
  const scale = Math.min(1, maxW / area.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("Could not process image");
  return new File([blob], name, { type: "image/jpeg" });
}

export interface CoverValue {
  /** Existing hosted cover (edit mode) */
  url: string;
  /** New cropped file to upload */
  file: File | null;
  /** Object URL for preview of `file` */
  preview: string;
  alt: string;
}

export function CoverUpload({ value, onChange, className }: { value: CoverValue; onChange: (v: CoverValue) => void; className?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [source, setSource] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState("cover.jpg");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [working, setWorking] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const shown = value.preview || value.url;

  useEffect(() => {
    return () => {
      if (source) URL.revokeObjectURL(source);
    };
  }, [source]);

  const pick = (file: File) => {
    if (!isImageFile(file)) return toast.error("Unsupported image", "Use PNG, JPEG, WebP, GIF or AVIF.");
    if (file.size > MAX_IMAGE_BYTES) return toast.error("Image too large", "Maximum size is 8 MB.");
    setSourceName(file.name.replace(/\.[^.]+$/, "") + ".jpg");
    setSource(URL.createObjectURL(file));
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  const confirm = useCallback(async () => {
    if (!source || !area) return;
    setWorking(true);
    try {
      const file = await cropToFile(source, area, sourceName);
      if (value.preview) URL.revokeObjectURL(value.preview);
      onChange({ ...value, file, preview: URL.createObjectURL(file) });
      setSource(null);
    } catch (err) {
      toast.error("Could not crop image", err instanceof Error ? err.message : undefined);
    } finally {
      setWorking(false);
    }
  }, [source, area, sourceName, value, onChange, toast]);

  const remove = () => {
    if (value.preview) URL.revokeObjectURL(value.preview);
    onChange({ url: "", file: null, preview: "", alt: "" });
  };

  return (
    <div className={cn("group", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only"
        aria-label="Choose cover image"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) pick(f);
          e.target.value = "";
        }}
      />
      {shown ? (
        <figure className="relative overflow-hidden rounded-xl border border-edge bg-raised">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt={value.alt || "Cover preview"} className="aspect-[16/9] w-full object-cover" />
          <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <Button type="button" size="sm" variant="secondary" leftIcon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => inputRef.current?.click()}>
              Replace
            </Button>
            <Button type="button" size="icon-sm" variant="secondary" aria-label="Remove cover" onClick={remove}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
          <figcaption className="flex items-center gap-2 border-t border-edge bg-surface px-3 py-2">
            <Label htmlFor="cover-alt" className="mb-0 shrink-0 text-xs text-fg-muted">
              Alt text
            </Label>
            <Input
              id="cover-alt"
              value={value.alt}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
              placeholder="Describe the cover for screen readers"
              className="h-8 border-0 bg-transparent px-1 text-xs shadow-none focus:ring-0"
            />
          </figcaption>
        </figure>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) pick(f);
          }}
          className={cn(
            "flex aspect-[16/6] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-edge-strong bg-surface/50 text-fg-muted transition-colors hover:border-accent hover:bg-accent-soft/30 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            dragOver && "border-accent bg-accent-soft/40 text-accent"
          )}
        >
          <ImagePlus className="h-6 w-6" />
          <span className="text-sm font-medium">Add a cover image</span>
          <span className="text-xs">Drag & drop or click · 16:9 crop · up to 8 MB</span>
        </button>
      )}

      <Dialog open={!!source} onOpenChange={(o) => !o && setSource(null)}>
        <DialogContent title="Crop cover" description="Drag to reposition. Scroll or use the slider to zoom." size="lg" hideClose>
          <div className="relative h-[min(60vh,420px)] w-full overflow-hidden rounded-lg bg-black">
            {source && (
              <Cropper
                image={source}
                crop={crop}
                zoom={zoom}
                aspect={16 / 9}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, px) => setArea(px)}
                showGrid={false}
              />
            )}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <ZoomIn className="h-4 w-4 text-fg-muted" aria-hidden />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              aria-label="Zoom"
              className="w-full accent-[rgb(var(--c-accent))]"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setSource(null)} disabled={working}>
              Cancel
            </Button>
            <Button type="button" onClick={confirm} loading={working}>
              Use this crop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CoverUpload;
