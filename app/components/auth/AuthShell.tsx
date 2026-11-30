import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "../layout/Wordmark";

/**
 * Split auth layout: editorial panel on large screens, centered card elsewhere.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  quote = "Write the story only you can tell. Someone out there is waiting to read it.",
  image = "/landing/quills-old-books-paper-vector-illustrations-set.png",
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  quote?: string;
  image?: string;
}) {
  return (
    <div className="container-page grid min-h-[calc(100dvh-4rem)] items-stretch py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-12">
      <aside className="relative hidden overflow-hidden rounded-2xl border border-edge bg-surface lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "radial-gradient(ellipse at 10% 0%, rgb(var(--c-accent) / 0.18), transparent 50%), radial-gradient(ellipse at 100% 100%, rgb(var(--c-accent-soft) / 0.9), transparent 55%)" }}
        />
        <div className="relative">
          <Wordmark />
        </div>
        <div className="relative my-8 flex items-center justify-center">
          <Image src={image} alt="" width={420} height={320} className="h-auto w-full max-w-sm object-contain opacity-95 drop-shadow-sm" priority />
        </div>
        <figure className="relative">
          <blockquote className="font-serif text-2xl leading-snug text-fg">“{quote}”</blockquote>
          <figcaption className="mt-3 text-sm text-fg-muted">The Belogoo editorial desk</figcaption>
        </figure>
      </aside>

      <section className="flex items-center justify-center">
        <div className="w-full max-w-md animate-in">
          <div className="mb-6 lg:hidden">
            <Wordmark />
          </div>
          <div className="surface-card p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-fg-muted">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 text-center text-sm text-fg-muted">{footer}</div>}
          <p className="mt-6 text-center text-xs text-fg-subtle">
            By continuing you agree to our{" "}
            <Link href="/privacyandpolicy" className="underline underline-offset-2 hover:text-fg">
              privacy policy
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

export default AuthShell;
