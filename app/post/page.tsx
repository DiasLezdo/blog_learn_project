import type { Metadata } from "next";
import { getCurrentUser } from "@/libs/auth";
import { fullName } from "@/libs/utils";
import { EditorShell } from "@/app/components/editor/EditorShell";

export const metadata: Metadata = {
  title: "New story",
  robots: { index: false },
};

export default async function NewPostPage() {
  const user = await getCurrentUser();
  return <EditorShell mode="new" authorName={user ? fullName(user.firstName, user.lastName) : undefined} />;
}
