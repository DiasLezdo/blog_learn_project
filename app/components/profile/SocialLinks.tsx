import type * as React from "react";
import { Globe } from "lucide-react";
import { Facebook, Github, Linkedin, XTwitter as Twitter } from "./BrandIcons";
import { cn } from "@/libs/utils";

export interface SocialLinkSet {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  website?: string;
  github?: string;
}

type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

const items: { key: keyof SocialLinkSet; label: string; Icon: IconComponent }[] = [
  { key: "website", label: "Website", Icon: Globe },
  { key: "twitter", label: "X / Twitter", Icon: Twitter },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "github", label: "GitHub", Icon: Github },
  { key: "facebook", label: "Facebook", Icon: Facebook },
];

function normalize(url?: string) {
  if (!url) return "";
  const s = url.trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

/** Row of icon links for a user's social profiles. Renders nothing when all are empty. */
export function SocialLinks({
  links,
  size = "md",
  className,
  showLabels,
}: {
  links?: SocialLinkSet | null;
  size?: "sm" | "md";
  className?: string;
  showLabels?: boolean;
}) {
  const present = items.filter((i) => normalize(links?.[i.key]));
  if (present.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-1.5", className)} aria-label="Social links">
      {present.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={normalize(links?.[key])}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-edge bg-surface text-fg-muted transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              size === "sm" ? "h-8 px-2 text-xs" : "h-9 px-2.5 text-sm",
              !showLabels && (size === "sm" ? "w-8 justify-center px-0" : "w-9 justify-center px-0")
            )}
          >
            <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />
            {showLabels && <span>{label}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default SocialLinks;
