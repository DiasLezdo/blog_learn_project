"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import { Avatar } from "../ui/Avatar";
import { cn, timeAgo } from "@/libs/utils";
import { Tooltip } from "../ui/Tooltip";
import { Skeleton } from "../ui/Skeleton";

export interface NotificationItem {
  _id: string;
  type: "comment" | "reply" | "like" | "follow" | "bookmark";
  read: boolean;
  createdAt: string;
  actor?: { _id: string; firstName: string; lastName?: string; avatar?: string } | null;
  post?: { _id: string; title: string } | null;
}

function describe(n: NotificationItem) {
  const name = n.actor ? `${n.actor.firstName} ${n.actor.lastName ?? ""}`.trim() : "Someone";
  const title = n.post?.title ? `“${n.post.title}”` : "your story";
  switch (n.type) {
    case "comment":
      return { text: `${name} commented on ${title}`, href: n.post ? `/home/${n.post._id}#comments` : "/dashboard/comments" };
    case "reply":
      return { text: `${name} replied to your comment on ${title}`, href: n.post ? `/home/${n.post._id}#comments` : "/dashboard/comments" };
    case "like":
      return { text: `${name} liked ${title}`, href: n.post ? `/home/${n.post._id}` : "/dashboard" };
    case "bookmark":
      return { text: `${name} saved ${title}`, href: n.post ? `/home/${n.post._id}` : "/dashboard" };
    case "follow":
      return { text: `${name} started following you`, href: n.actor ? `/author/${n.actor._id}` : "/profile" };
  }
}

export function NotificationsMenu({ initialUnread = 0 }: { initialUnread?: number }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [unread, setUnread] = useState(initialUnread);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications?limit=20", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setItems(data.notifications ?? []);
        setUnread(data.unread ?? 0);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const markAll = async () => {
    setItems((prev) => prev?.map((n) => ({ ...n, read: true })) ?? prev);
    setUnread(0);
    try {
      await fetch("/api/notifications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
    } catch {}
  };

  const markOne = async (id: string) => {
    setItems((prev) => prev?.map((n) => (n._id === id ? { ...n, read: true } : n)) ?? prev);
    setUnread((u) => Math.max(0, u - 1));
    try {
      await fetch("/api/notifications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [id] }) });
    } catch {}
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Tooltip content="Notifications">
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-raised data-[state=open]:text-fg"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-none text-accent-fg ring-2 ring-surface">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>
        </Popover.Trigger>
      </Tooltip>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[min(92vw,22rem)] overflow-hidden rounded-xl border border-edge bg-surface shadow-lg animate-scale-in origin-[var(--radix-popover-content-transform-origin)]"
        >
          <div className="flex items-center justify-between border-b border-edge px-4 py-3">
            <h2 className="font-sans text-sm font-semibold tracking-normal">Notifications</h2>
            {unread > 0 && (
              <button type="button" onClick={markAll} className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
                <Check className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
            {loading && !items ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="flex-1 space-y-2 py-0.5">
                      <Skeleton className="h-3.5 w-5/6" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !items || items.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <Bell className="mx-auto mb-2 h-6 w-6 text-fg-subtle" />
                <p className="text-sm font-medium">You&apos;re all caught up</p>
                <p className="mt-1 text-xs text-fg-muted">Comments, likes and new followers will show up here.</p>
              </div>
            ) : (
              <ul className="p-1.5">
                {items.map((n) => {
                  const d = describe(n);
                  return (
                    <li key={n._id}>
                      <Link
                        href={d.href}
                        onClick={() => {
                          if (!n.read) markOne(n._id);
                          setOpen(false);
                        }}
                        className={cn("flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-raised", !n.read && "bg-accent-soft/40")}
                      >
                        <Avatar src={n.actor?.avatar} firstName={n.actor?.firstName} lastName={n.actor?.lastName} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug text-fg">{d.text}</p>
                          <p className="mt-0.5 text-xs text-fg-muted">{timeAgo(n.createdAt)}</p>
                        </div>
                        {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default NotificationsMenu;
