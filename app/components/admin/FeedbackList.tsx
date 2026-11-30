"use client";
import { useMemo, useState } from "react";
import { Mail, MessageSquareText, Search, X } from "lucide-react";
import { formatDateTime, timeAgo } from "@/libs/utils";
import { EmptyState } from "../ui/EmptyState";
import { Input } from "../ui/Input";

export interface FeedbackRow {
  _id: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export function FeedbackList({ items }: { items: FeedbackRow[] }) {
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter((f) => f.email.toLowerCase().includes(term) || f.subject.toLowerCase().includes(term) || f.message.toLowerCase().includes(term));
  }, [items, q]);

  if (items.length === 0) {
    return <EmptyState icon={<MessageSquareText />} title="No feedback yet" description="Messages sent through the contact form will appear here." />;
  }

  return (
    <div className="space-y-4">
      <div className="max-w-md">
        <label htmlFor="feedback-search" className="sr-only">
          Search feedback
        </label>
        <Input
          id="feedback-search"
          type="search"
          placeholder="Search subject, message or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          leftIcon={<Search />}
          rightIcon={
            q ? (
              <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="pointer-events-auto rounded p-0.5 hover:text-fg">
                <X />
              </button>
            ) : undefined
          }
        />
      </div>
      {rows.length === 0 ? (
        <EmptyState compact icon={<Search />} title="No matching feedback" />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.map((f) => (
            <li key={f._id} className="surface-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-sans text-base font-semibold tracking-normal">{f.subject || "No subject"}</h2>
                <time dateTime={f.createdAt} title={formatDateTime(f.createdAt)} className="shrink-0 text-xs text-fg-subtle">
                  {timeAgo(f.createdAt)}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg-muted">{f.message}</p>
              <a href={`mailto:${f.email}?subject=${encodeURIComponent("Re: " + (f.subject || "your feedback"))}`} className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
                <Mail className="h-3.5 w-3.5" aria-hidden /> {f.email}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FeedbackList;
