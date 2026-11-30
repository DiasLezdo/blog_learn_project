"use client";
import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, UserPlus } from "lucide-react";
import { cn } from "@/libs/utils";
import { Button, type ButtonSize } from "../ui/Button";
import { useToast } from "../ui/Toast";

export function FollowButton({
  userId,
  initialFollowing,
  isLoggedIn,
  isSelf,
  size = "sm",
  className,
  onChange,
}: {
  userId: string;
  initialFollowing: boolean;
  isLoggedIn: boolean;
  isSelf?: boolean;
  size?: ButtonSize;
  className?: string;
  onChange?: (following: boolean, followers: number) => void;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  if (isSelf) {
    return (
      <Button variant="outline" size={size} href="/settings" className={className}>
        Edit profile
      </Button>
    );
  }

  const toggle = () => {
    if (!isLoggedIn) {
      toast.info("Sign in to follow writers");
      router.push(`/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const next = !following;
    setFollowing(next);
    start(async () => {
      try {
        const res = await fetch(`/api/user/${userId}/follow`, { method: "POST" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed");
        setFollowing(!!data.following);
        onChange?.(!!data.following, data.followers ?? 0);
        router.refresh();
      } catch (err) {
        setFollowing(!next);
        toast.error(err instanceof Error ? err.message : "Could not update follow");
      }
    });
  };

  return (
    <Button
      type="button"
      size={size}
      variant={following ? "outline" : "primary"}
      onClick={toggle}
      loading={pending}
      aria-pressed={following}
      className={cn("min-w-[6.5rem]", className)}
      leftIcon={following ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
    >
      {following ? "Following" : "Follow"}
    </Button>
  );
}

export default FollowButton;
