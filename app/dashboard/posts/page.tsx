import { redirect } from "next/navigation";
import { PenLine } from "lucide-react";
import { getCurrentUser } from "@/libs/auth";
import { PostsTable } from "@/app/components/dashboard/PostsTable";
import { loadPosts, toPostRow } from "@/app/components/dashboard/data";
import { Button } from "@/app/components/ui/Button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Posts · Dashboard" };

type StatusParam = "all" | "published" | "draft" | "scheduled";

export default async function DashboardPostsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard/posts");
  const { status } = await searchParams;
  const initial: StatusParam = status === "published" || status === "draft" || status === "scheduled" ? status : "all";

  const posts = (await loadPosts(user._id)).map(toPostRow);

  return (
    <div className="space-y-6 animate-in">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Posts</h1>
          <p className="mt-1 text-sm text-fg-muted">Search, filter and manage everything you&apos;ve written.</p>
        </div>
        <Button href="/post" leftIcon={<PenLine className="h-4 w-4" />}>
          New story
        </Button>
      </header>
      <PostsTable posts={posts} initialStatus={initial} />
    </div>
  );
}
