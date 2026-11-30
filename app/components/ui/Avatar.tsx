import Image from "next/image";
import { cn, initials } from "@/libs/utils";

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
  "2xl": "h-28 w-28 text-2xl",
} as const;

const px = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80, "2xl": 112 } as const;

export interface AvatarProps {
  src?: string | null;
  firstName?: string;
  lastName?: string;
  alt?: string;
  size?: keyof typeof sizes;
  className?: string;
  ring?: boolean;
}

export function Avatar({ src, firstName, lastName, alt, size = "md", className, ring }: AvatarProps) {
  const label = alt ?? [firstName, lastName].filter(Boolean).join(" ") ?? "User avatar";
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-accent-soft font-semibold text-accent",
        ring && "ring-2 ring-surface shadow-sm",
        sizes[size],
        className
      )}
      aria-label={label}
      role="img"
    >
      {src ? (
        <Image
          src={src}
          alt={label}
          width={px[size]}
          height={px[size]}
          className="h-full w-full object-cover"
          sizes={`${px[size]}px`}
        />
      ) : (
        <span aria-hidden>{initials(firstName, lastName)}</span>
      )}
    </span>
  );
}

export default Avatar;
