import Image from "next/image";
import { ArrowRight, PenLine } from "lucide-react";
import { Button } from "../ui/Button";

export function Hero({ isLoggedIn, storyCount }: { isLoggedIn: boolean; storyCount: number }) {
  return (
    <section className="relative overflow-hidden border-b border-edge">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgb(var(--c-accent)/0.12),transparent_70%)]"
      />
      <div className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        <div className="animate-in">
          <p className="inline-flex items-center gap-2 rounded-full border border-edge bg-surface px-3 py-1 text-xs font-medium text-fg-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            {storyCount > 0 ? `${storyCount.toLocaleString()} stories and counting` : "A new home for your writing"}
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
            Stories worth
            <br />
            <span className="italic text-accent">your time.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-fg-muted">
            Belogoo is a calm place to write and read. Thoughtful pieces on technology, sport and culture, from people who care
            about the craft.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="/home" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Start reading
            </Button>
            <Button href={isLoggedIn ? "/post" : "/signup"} size="lg" variant="outline" leftIcon={<PenLine className="h-4 w-4" />}>
              Start writing
            </Button>
          </div>
          <p className="mt-4 text-xs text-fg-subtle">Free to read. Free to publish. No ads, no noise.</p>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div aria-hidden className="absolute -inset-6 rounded-[2rem] bg-accent-soft/60 blur-2xl" />
          <Image
            src="/landing/organic-flat-blog-post-illustration-with-people.png"
            alt="Illustration of people writing and reading blog posts together"
            width={720}
            height={560}
            priority
            sizes="(max-width: 1024px) 90vw, 45vw"
            className="relative w-full rounded-2xl"
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;
