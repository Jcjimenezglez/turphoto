import Link from "next/link";
import { Check } from "lucide-react";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-variants";
import { BILLING_PLANS } from "@/lib/billing";
import { cn } from "@/lib/utils";

export function MarketingPricingPreview() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8 items-stretch">
      {BILLING_PLANS.map((plan) => (
        <div key={plan.key} className="relative">
          {plan.featured && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 text-xs font-medium text-primary bg-background px-3 py-1 rounded-full border border-primary ring-1 ring-primary/20">
              Most popular
            </span>
          )}
          <Card
            className={cn(
              plan.featured ? "border-primary ring-2 ring-primary/20" : "",
              "flex h-full px-4"
            )}
          >
            <CardHeader className="pt-6 pb-4 px-0 flex-1">
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription className="border-b border-border pb-2 space-y-0">
                <span className="block text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="block text-sm text-muted-foreground mt-1">{plan.description}</span>
              </CardDescription>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  {plan.credits} edited photos
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  33 location backgrounds
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  4 climates
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  4K images
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Vehicle preservation
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  No watermark
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Email support
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  Turo-ready export
                </li>
              </ul>
            </CardHeader>
            <CardFooter className="px-0 pb-6 mt-auto">
              <Link
                href="/pricing"
                className={cn(
                  buttonVariants({
                    variant: plan.featured ? "default" : "outline",
                  }),
                  "w-full min-h-[44px]"
                )}
              >
                Buy {plan.name} package
              </Link>
            </CardFooter>
          </Card>
        </div>
      ))}
    </div>
  );
}
