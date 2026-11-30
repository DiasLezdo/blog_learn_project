import { redirect } from "next/navigation";
import { getCurrentUser } from "@/libs/auth";
import { CommentsModeration } from "@/app/components/dashboard/CommentsModeration";
import { loadComments } from "@/app/components/dashboard/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comments · Dashboard" };

export default async function DashboardCommentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard/comments");
  const comments = await loadComments(user._id, 300);

  return (
    <div className="space-y-6 animate-in">
      <header>
        <h1 className="text-3xl font-semibold">Comments</h1>
        <p className="mt-1 text-sm text-fg-muted">
          {comments.length === 0 ? "Every comment on your stories lands here." : `${comments.length} comment${comments.length === 1 ? "" : "s"} across your stories. Remove anything that doesn't belong.`}
        </p>
      </header>
      <CommentsModeration comments={comments} />
    </div>
  );
}
