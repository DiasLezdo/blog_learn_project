import { ErrorView } from "@/app/components/layout/ErrorView";
import { Button } from "@/app/components/ui/Button";

export const metadata = { title: "Access denied" };

export default function AccessDeniedPage() {
  return (
    <ErrorView
      code="403"
      title="You don't have access to that"
      description="This area is restricted. If you think you should be able to see it, sign in with a different account."
      actions={
        <>
          <Button href="/signin">Sign in</Button>
          <Button href="/home" variant="ghost">
            Go to stories
          </Button>
        </>
      }
    />
  );
}
