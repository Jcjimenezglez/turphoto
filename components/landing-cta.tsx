import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";

export function LandingCta() {
  return (
    <section id="resources" className="w-full py-20 md:py-28">
      <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Packages</p>
        <h2 className="mt-4 text-2xl font-bold text-foreground md:text-4xl">
          Get pro photos that win more trips. No subscription.
        </h2>
        <div className="mt-10 flex justify-center">
          <Link
            href="/pricing"
            className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-10`}
            aria-label="Choose a package"
          >
            Choose a package
          </Link>
        </div>
      </div>
    </section>
  );
}
