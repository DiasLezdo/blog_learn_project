import Link from "next/link";
import type { Metadata } from "next";
import SignInCom from "../components/SignInCom";
import { AuthShell } from "../components/auth/AuthShell";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to keep reading, writing and following the people you like."
      footer={
        <>
          New to Belogoo?{" "}
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <SignInCom />
    </AuthShell>
  );
}
