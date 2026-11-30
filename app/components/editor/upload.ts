export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export function isImageFile(file: File) {
  return ACCEPTED_IMAGE_TYPES.includes(file.type);
}

/** Upload an image for the editor body. Returns the hosted URL. */
export async function uploadImage(file: File): Promise<{ url: string; width?: number; height?: number }> {
  if (!isImageFile(file)) throw new Error("Unsupported image type. Use PNG, JPEG, WebP, GIF or AVIF.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image is too large. Maximum size is 8 MB.");
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
  return data;
}

export function getYoutubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return u.pathname.split("/")[2] || null;
      if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/")[2] || null;
      return u.searchParams.get("v");
    }
  } catch {}
  return null;
}

/** Convert a share URL into an embeddable iframe URL for allow-listed hosts. */
export function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "codepen.io") {
      // https://codepen.io/user/pen/abc → /user/embed/abc
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts.length >= 3) return `https://codepen.io/${parts[0]}/embed/${parts[2]}?default-tab=result`;
      return null;
    }
    if (host === "codesandbox.io") {
      const parts = u.pathname.split("/").filter(Boolean);
      const id = parts[parts.length - 1];
      return id ? `https://codesandbox.io/embed/${id}` : null;
    }
    if (host === "stackblitz.com") {
      return `https://stackblitz.com${u.pathname}${u.search ? u.search + "&embed=1" : "?embed=1"}`;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
    if (host === "player.vimeo.com") return url;
  } catch {}
  return null;
}
