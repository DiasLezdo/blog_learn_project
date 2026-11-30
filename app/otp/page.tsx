import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import OTP from "../components/OTP";
import { AuthShell } from "../components/auth/AuthShell";

export const metadata: Metadata = { title: "Verify your email" };

export default async function OtpPage() {
  const cookieStore = await cookies();
  const value = cookieStore.get("OtpValidUser");
  const valueOfType = cookieStore.get("typeOfOtp");

  if (!value?.value) {
    return redirect("/signin");
  }

  const isReset = valueOfType?.value === "password";

  return (
    <AuthShell
      title={isReset ? "Check your email" : "Verify your email"}
      subtitle={isReset ? "Enter the code we sent you to continue resetting your password." : "One last step. Enter the code from your inbox to activate your account."}
      quote="Good things take a moment. Great stories take a lifetime."
      footer={
        <>
          Wrong account?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <OTP useEmail={value.value} type={valueOfType?.value} />
    </AuthShell>
  );
}
