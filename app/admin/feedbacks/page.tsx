import dbConnect from "@/libs/dbConn";
import FeedBack from "@/models/feedback";
import { FeedbackList, type FeedbackRow } from "@/app/components/admin/FeedbackList";
import type { LeanFeedback } from "@/libs/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Feedback · Admin" };

export default async function AdminFeedbackPage() {
  await dbConnect();
  const docs = await FeedBack.find().sort({ createdAt: -1 }).limit(300).lean<LeanFeedback[]>();
  const items: FeedbackRow[] = docs.map((f) => ({
    _id: String(f._id),
    email: f.email ?? "",
    subject: f.subject ?? "",
    message: f.message ?? "",
    createdAt: f.createdAt ? new Date(f.createdAt).toISOString() : new Date().toISOString(),
  }));

  return (
    <div className="space-y-6 animate-in">
      <header>
        <h1 className="text-3xl font-semibold">Feedback</h1>
        <p className="mt-1 text-sm text-fg-muted">Messages sent through the contact form, newest first.</p>
      </header>
      <FeedbackList items={items} />
    </div>
  );
}
