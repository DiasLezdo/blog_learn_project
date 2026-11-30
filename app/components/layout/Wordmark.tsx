import Link from "next/link";
import { cn } from "@/libs/utils";

export function Wordmark({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", className)}
      aria-label="Belogoo home"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 4h8.5a4 4 0 0 1 0 8H5zM5 12h9.5a4 4 0 0 1 0 8H5z" />
        </svg>
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight text-fg">Belogoo</span>
    </Link>
  );
}

export default Wordmark;
