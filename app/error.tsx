"use client";
import { useEffect } from "react";
import { ErrorView } from "./components/layout/ErrorView";
import { Button } from "./components/ui/Button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorView
      code="Something broke"
      title="We hit an unexpected error"
      description="It's not you. Try again, and if it keeps happening, let us know through the contact page."
      actions={
        <>
          <Button onClick={() => reset()}>Try again</Button>
          <Button href="/home" variant="ghost">
            Go to stories
          </Button>
        </>
      }
    >
      {error?.digest && <p className="mt-4 font-mono text-xs text-fg-subtle">Ref: {error.digest}</p>}
    </ErrorView>
  );
}
