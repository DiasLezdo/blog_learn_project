import type { Metadata } from "next";
import Link from "next/link";
import ForgotEmail from "@/app/components/ForgotEmail";
import { AuthShell } from "@/app/components/auth/AuthShell";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="No problem. Tell us your email and we'll send a one-time code."
      quote="Even the best plots lose a thread now and then."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <ForgotEmail />
    </AuthShell>
  );
}
