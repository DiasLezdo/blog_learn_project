import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ConfirmPass from "@/app/components/ConfirmPass";
import { AuthShell } from "@/app/components/auth/AuthShell";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ConfirmPasswordPage() {
  const cookieStore = await cookies();
  const value = cookieStore.get("changePasswordUser");

  if (!value?.value) {
    return redirect("/signin");
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle={
        <>
          Setting a new password for <span className="font-medium text-fg">{value.value}</span>.
        </>
      }
      quote="A fresh page is the most hopeful thing in the world."
    >
      <ConfirmPass value={value.value} />
    </AuthShell>
  );
}
