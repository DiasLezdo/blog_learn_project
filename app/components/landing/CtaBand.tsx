import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "../ui/Button";

export function CtaBand({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section aria-labelledby="cta-heading" className="container-page pb-20 pt-4 sm:pb-24">
      <div className="relative overflow-hidden rounded-2xl bg-fg px-6 py-12 text-canvas sm:px-12 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <h2 id="cta-heading" className="text-3xl font-semibold sm:text-4xl">
              Your first story is waiting.
            </h2>
            <p className="mt-3 max-w-lg text-base text-canvas/75">
              Open the editor, type a title, and let it flow. Drafts save themselves. Publish whenever you&rsquo;re ready.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={isLoggedIn ? "/post" : "/signup"} size="lg" className="bg-accent text-accent-fg hover:bg-accent-hover" rightIcon={<ArrowRight className="h-4 w-4" />}>
                {isLoggedIn ? "Write a story" : "Create a free account"}
              </Button>
              {!isLoggedIn && (
                <Button href="/signin" size="lg" variant="ghost" className="text-canvas hover:bg-canvas/10 hover:text-canvas">
                  Sign in
                </Button>
              )}
            </div>
          </div>
          <Image
            src="/landing/quills-old-books-paper-vector-illustrations-set.png"
            alt=""
            aria-hidden
            width={260}
            height={200}
            sizes="260px"
            className="hidden w-56 opacity-90 md:block"
          />
        </div>
      </div>
    </section>
  );
}

export default CtaBand;
