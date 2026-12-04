"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, LayoutDashboard, MessageCircle, MessageSquareText, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/libs/utils";

/**
 * Icons are referenced by key, not by component, so server components can
 * pass nav items as plain, serialisable props.
 */
export type NavIconKey = "overview" | "posts" | "comments" | "users" | "feedback";

const ICONS: Record<NavIconKey, LucideIcon> = {
  overview: LayoutDashboard,
  posts: FileText,
  comments: MessageCircle,
  users: Users,
  feedback: MessageSquareText,
};

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconKey;
  exact?: boolean;
}

/** Sidebar on lg screens, horizontal scrollable tabs below. */
export function SectionNav({ items, label, className }: { items: NavItem[]; label: string; className?: string }) {
  const pathname = usePathname();
  const active = (it: NavItem) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(it.href + "/"));
  return (
    <nav aria-label={label} className={cn("no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0", className)}>
      {items.map((it) => {
        const isActive = active(it);
        const Icon = ICONS[it.icon] ?? LayoutDashboard;
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              isActive ? "bg-raised text-fg" : "text-fg-muted hover:bg-raised/70 hover:text-fg"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default SectionNav;
