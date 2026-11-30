"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button, type ButtonProps } from "../ui/Button";
import { useToast } from "../ui/Toast";

export function SignOutButton({ variant = "outline", size = "md", className, children }: Pick<ButtonProps, "variant" | "size" | "className" | "children">) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const logout = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/user/logout");
      if (!r.ok) throw new Error();
      toast.success("Signed out");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out", "Please try again.");
      setLoading(false);
    }
  };

  return (
    <Button type="button" variant={variant} size={size} className={className} onClick={logout} loading={loading} leftIcon={<LogOut className="h-4 w-4" />}>
      {children ?? "Sign out"}
    </Button>
  );
}

export default SignOutButton;
