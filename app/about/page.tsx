import type { Metadata } from "next";
import Image from "next/image";
import { BookOpen, Heart, PenLine, Users } from "lucide-react";
import { Button } from "../components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description: "Why Belogoo exists and what we believe about writing and reading online.",
};

const values = [
  { Icon: PenLine, title: "Writing without friction", text: "A quiet editor, autosave you can trust, and a publish flow that stays out of your way." },
  { Icon: BookOpen, title: "Reading that respects you", text: "Comfortable typography, no clutter, and reader controls so every story feels at home." },
  { Icon: Users, title: "Readers who stick around", text: "Follow the writers you like and keep a library of what moved you." },
  { Icon: Heart, title: "Made with care", text: "No dark patterns, no noise. Just stories and the people who write them." },
];

export default function AboutPage() {
  return (
    <div className="animate-in">
      <section className="container-page grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">About Belogoo</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">A calm place to write and read.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
            Belogoo started as a learning project and grew into something we actually wanted to use: a small publishing
            platform where the writing tools feel good and the reading experience comes first.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/home" size="lg">
              Start reading
            </Button>
            <Button href="/post" size="lg" variant="outline">
              Start writing
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <Image src="/about/blob-shape.svg" alt="" width={480} height={480} className="absolute inset-0 h-full w-full text-accent opacity-20 dark:opacity-30" aria-hidden />
          <Image src="/about/business-woman.png" alt="Illustration of a writer at work" width={480} height={480} className="relative h-auto w-full" priority />
        </div>
      </section>

      <section className="border-y border-edge bg-surface/60">
        <div className="container-page py-14">
          <h2 className="text-2xl font-semibold sm:text-3xl">What we care about</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ Icon, title, text }) => (
              <article key={title} className="surface-card p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-sans text-base font-semibold tracking-normal">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mx-auto max-w-prose">
          <h2 className="text-2xl font-semibold sm:text-3xl">How it works</h2>
          <ol className="mt-6 space-y-5">
            {[
              ["Create an account", "Sign up with your email and verify it with a one-time code."],
              ["Write in the editor", "Headings, images, code, embeds, callouts and more, with autosave and live preview."],
              ["Publish or schedule", "Add tags, a cover and an excerpt. Publish now, keep it as a draft, or pick a time."],
              ["Grow your readership", "Readers can follow you, like and bookmark your stories, and leave comments."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-raised font-mono text-sm font-semibold text-fg-muted">{i + 1}</span>
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal">{title}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-sm text-fg-muted">
            Have feedback or an idea? We read everything sent through the{" "}
            <a href="/contact" className="font-medium text-accent hover:underline">
              contact page
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
