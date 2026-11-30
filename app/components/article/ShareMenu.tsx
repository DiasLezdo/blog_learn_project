"use client";
import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/libs/utils";
import { useToast } from "../ui/Toast";
import { Tooltip } from "../ui/Tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M18.244 2H21.5l-7.5 8.57L22.9 22h-6.9l-5.4-7.06L4.4 22H1.14l8.02-9.17L1.3 2h7.07l4.88 6.45L18.244 2Zm-1.21 18.1h1.8L7.03 3.8H5.1l11.934 16.3Z" />
    </svg>
  );
}
function LinkedInIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.8-4.69 4.54-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" />
    </svg>
  );
}
function WhatsAppIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L0 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.17-3.49-8.41Z" />
    </svg>
  );
}

export function ShareMenu({ url, title, className, variant = "icon" }: { url: string; title: string; className?: string; variant?: "icon" | "pill" }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent(url);
  const encTitle = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const native = async () => {
    try {
      await navigator.share({ title, url });
    } catch {}
  };

  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer,width=600,height=500");
  const canNative = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <DropdownMenu>
      <Tooltip content="Share">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Share story"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-edge bg-surface font-medium text-fg-muted transition-colors hover:border-edge-strong hover:bg-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-raised data-[state=open]:text-fg",
              variant === "icon" ? "h-10 w-10 justify-center" : "h-10 px-3.5 text-sm",
              className
            )}
          >
            <Share2 className="h-[18px] w-[18px]" aria-hidden />
            {variant === "pill" && <span className="hidden sm:inline">Share</span>}
          </button>
        </DropdownMenuTrigger>
      </Tooltip>
      <DropdownMenuContent className="w-52">
        <DropdownMenuItem onSelect={copy}>
          {copied ? <Check className="text-success" /> : <Link2 />} Copy link
        </DropdownMenuItem>
        {canNative && (
          <DropdownMenuItem onSelect={native}>
            <Share2 /> Share via…
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => open(`https://twitter.com/intent/tweet?url=${enc}&text=${encTitle}`)}>
          <XIcon className="h-4 w-4" /> Share on X
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open(`https://www.linkedin.com/sharing/share-offsite/?url=${enc}`)}>
          <LinkedInIcon className="h-4 w-4" /> Share on LinkedIn
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open(`https://www.facebook.com/sharer/sharer.php?u=${enc}`)}>
          <FacebookIcon className="h-4 w-4" /> Share on Facebook
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open(`https://wa.me/?text=${encTitle}%20${enc}`)}>
          <WhatsAppIcon className="h-4 w-4" /> Share on WhatsApp
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ShareMenu;
