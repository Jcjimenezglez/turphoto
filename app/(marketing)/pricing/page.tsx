"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield } from "lucide-react";
import { PricingCards } from "@/components/pricing-cards";

export default function PricingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [hasToolAccess, setHasToolAccess] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setHasToolAccess(false);
      return;
    }
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { user?: { hasAccess?: boolean } | null }) => {
        if (!cancelled) setHasToolAccess(Boolean(data.user?.hasAccess));
      })
      .catch(() => {
        if (!cancelled) setHasToolAccess(false);
      });
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true" && hasToolAccess) {
      router.replace("/home?success=true");
    }
  }, [hasToolAccess, router]);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col justify-center px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl">
          Simple pricing. No surprises.
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg lg:text-xl">
          Photographers charge $150–300/session. Get pro-quality photos from $29.99.
        </p>
        <div className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-5 py-3 text-sm md:text-base">
          <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>One-time purchase. No recurring charges.</span>
        </div>
      </div>

      <div className="mx-auto mt-14 w-full">
        <PricingCards />
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        One extra booking per year pays for your package. Better photos drive more rentals and higher daily rates.
      </p>
      <p className="mx-auto mt-4 text-center">
        <Link href="/#faqs" className="text-sm font-medium text-primary hover:underline">
          View FAQs
        </Link>
      </p>
    </div>
  );
}
