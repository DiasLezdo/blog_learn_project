import Link from "next/link";
import type { Metadata } from "next";
import SignUpComp from "../components/SignUpComp";
import { AuthShell } from "../components/auth/AuthShell";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Publish stories, build an audience, and keep a library of what you read."
      quote="Every great writer was once a reader who decided to start."
      image="/landing/creative-writing-storytelling-education-concept-learning-subject-book-review-summary.png"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpComp />
    </AuthShell>
  );
}
