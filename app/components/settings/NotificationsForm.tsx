"use client";
import { useState } from "react";
import { Switch } from "../ui/Switch";
import { useToast } from "../ui/Toast";

export interface NotificationPrefs {
  comments: boolean;
  follows: boolean;
  likes: boolean;
  email: boolean;
}

const rows: { key: keyof NotificationPrefs; label: string; description: string }[] = [
  { key: "comments", label: "Comments and replies", description: "When someone comments on your story or replies to you." },
  { key: "follows", label: "New followers", description: "When a reader starts following you." },
  { key: "likes", label: "Likes and saves", description: "When someone likes or bookmarks one of your stories." },
  { key: "email", label: "Email digest", description: "A weekly summary of activity, sent to your inbox." },
];

/** Toggle rows that save immediately via PUT /api/user/preferences { notificationPrefs }. */
export function NotificationsForm({ initial }: { initial: NotificationPrefs }) {
  const [prefs, setPrefs] = useState<NotificationPrefs>(initial);
  const [saving, setSaving] = useState<keyof NotificationPrefs | null>(null);
  const toast = useToast();

  const update = async (key: keyof NotificationPrefs, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    setSaving(key);
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationPrefs: next }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setPrefs(prefs);
      toast.error("Could not save preference");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="divide-y divide-edge">
      {rows.map((r) => (
        <div key={r.key} className="py-4 first:pt-0 last:pb-0">
          <Switch
            label={r.label}
            description={r.description}
            checked={prefs[r.key]}
            disabled={saving === r.key}
            onCheckedChange={(v) => update(r.key, v)}
          />
        </div>
      ))}
      <p className="pt-4 text-xs text-fg-muted">
        Email digests require outgoing mail to be configured on the server; in-app notifications always work.
      </p>
    </div>
  );
}

export default NotificationsForm;
