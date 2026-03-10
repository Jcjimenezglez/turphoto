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
import { Loader2 } from "lucide-react";

const PLANS = [
  {
    name: "Starter",
    price: 39,
    videos: 40,
    credits: 400,
    priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID ?? "price_starter",
    featured: false,
  },
  {
    name: "Growth",
    price: 69,
    videos: 120,
    credits: 1200,
    priceId: process.env.NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID ?? "price_growth",
    featured: true,
  },
  {
    name: "Influencer",
    price: 129,
    videos: 240,
    credits: 2400,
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
        throw new Error(data.error || "Failed to create session");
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
          Simple pricing
        </h1>
        <p className="mt-2 text-muted-foreground">
          Choose a plan that fits your video creation needs.
        </p>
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
                <span className="text-muted-foreground">/month</span>
              </CardDescription>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                <li>{plan.videos} videos / month</li>
                <li>{plan.credits} credits</li>
                <li>AI voiceover & subtitles</li>
                <li>Publish to YouTube & TikTok</li>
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
    </div>
  );
}
