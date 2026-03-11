"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, Loader2, Shield } from "lucide-react";

// Pricing: fal.ai $0.08/img @ 1K. 5X markup: Host $30, Fleet $90, Pro $180
// 2K=1.5x, 4K=2x. Update Stripe price IDs to match.
const PLANS = [
  {
    name: "Host",
    price: 30,
    sets: 5,
    photos: 75,
    priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID ?? "price_starter",
    featured: false,
  },
  {
    name: "Fleet",
    price: 90,
    sets: 15,
    photos: 225,
    priceId: process.env.NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID ?? "price_growth",
    featured: true,
  },
  {
    name: "Pro",
    price: 180,
    sets: 30,
    photos: 450,
    priceId: process.env.NEXT_PUBLIC_STRIPE_INFLUENCER_PRICE_ID ?? "price_influencer",
    featured: false,
  },
];

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleSubscribe(priceId: string) {
    setLoading(priceId);
    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      setLoading(null);
    }
  }

  return (
    <div className="container px-4 py-12 md:py-16 md:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Simple pricing. No surprises.
        </h1>
        <p className="mt-2 text-muted-foreground">
          Photographers charge $150–300/session. Get pro-quality photos from $30/mo.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2 text-sm">
          <Shield className="h-4 w-4 text-emerald-500" />
          <span>30-day money-back guarantee · Cancel anytime</span>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={plan.featured ? "border-primary ring-2 ring-primary/20" : ""}
          >
            <CardHeader>
              {plan.featured && (
                <span className="text-xs font-medium text-primary">Most popular</span>
              )}
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>
                <span className="text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="text-muted-foreground">/mo</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  {plan.sets} sessions / month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Up to {plan.photos} enhanced photos
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  7 professional backgrounds
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Turo-ready export
                </li>
              </ul>
            </CardHeader>
            <CardFooter>
              <Button
                className="w-full min-h-[44px]"
                variant={plan.featured ? "default" : "outline"}
                disabled={!!loading}
                onClick={() => handleSubscribe(plan.priceId)}
              >
                {loading === plan.priceId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Subscribe"
                )}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        One extra booking per year pays for your subscription. Better photos drive more rentals and higher daily rates.
      </p>
    </div>
  );
}
