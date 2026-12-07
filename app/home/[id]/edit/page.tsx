"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FileWarning } from "lucide-react";
import { EditorShell } from "@/app/components/editor/EditorShell";
import type { LoadedPost } from "@/app/components/editor/types";
import { ErrorView } from "@/app/components/layout/ErrorView";
import { Button } from "@/app/components/ui/Button";
import Loading from "@/app/post/loading";

function toLocalDateTime(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<LoadedPost | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/post/${params.id}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.post) {
        setError(res.status === 401 ? "Please sign in to edit this story." : data.error === "Not Auth" ? "You can only edit your own stories." : "We couldn't find that story.");
        return;
      }
      const p = data.post;
      setPost({
        _id: String(p._id),
        title: p.title ?? "",
        subtitle: p.subtitle ?? "",
        content: p.content ?? "",
        description: p.description ?? "",
        tags: Array.isArray(p.tags) ? p.tags : [],
        category: p.category ?? "",
        slug: p.slug ?? "",
        slugTouched: !!p.slug,
        seoTitle: p.seoTitle ?? "",
        seoDescription: p.seoDescription ?? "",
        visible: p.visible === "private" || p.visible === "unlisted" ? p.visible : "public",
        status: p.status === "draft" || p.status === "scheduled" ? p.status : "published",
        scheduledAt: toLocalDateTime(p.scheduledAt),
        coverUrl: p.thumbnail ?? "",
        coverAlt: p.coverAlt ?? "",
        updatedAt: p.updatedAt ?? "",
        versions: (p.versions ?? []).map((v: { title?: string; content?: string; savedAt?: string }) => ({ title: v.title ?? "", content: v.content ?? "", savedAt: v.savedAt })),
      });
    } catch {
      setError("Something went wrong while loading the story.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading />;
  if (error || !post) {
    return (
      <ErrorView
        code="Editor"
        title="Can't open this story"
        description={error ?? "Unknown error"}
        actions={
          <>
            <Button href="/dashboard/posts" leftIcon={<FileWarning className="h-4 w-4" />}>
              Go to my posts
            </Button>
            <Button variant="ghost" onClick={load}>
              Try again
            </Button>
          </>
        }
      />
    );
  }
  return <EditorShell mode="edit" post={post} />;
}
