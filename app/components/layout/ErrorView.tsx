import * as React from "react";
import { Button } from "../ui/Button";

export function ErrorView({
  code,
  title,
  description,
  actions,
  children,
}: {
  code?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center animate-in">
      {code && <p className="font-mono text-sm font-medium uppercase tracking-[0.3em] text-accent">{code}</p>}
      <h1 className="mt-3 text-4xl font-semibold text-fg sm:text-5xl">{title}</h1>
      {description && <p className="mt-4 max-w-md text-base text-fg-muted">{description}</p>}
      {children}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {actions ?? (
          <>
            <Button href="/home">Go to stories</Button>
            <Button href="/" variant="ghost">
              Back home
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

export default ErrorView;
