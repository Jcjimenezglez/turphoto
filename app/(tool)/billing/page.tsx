import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ManageBillingButton } from "@/components/manage-billing-button";
import { getBillingHistoryForClerkUser } from "@/lib/billing-history";
import { requireToolPageAccess } from "@/lib/tool-access";

export default async function BillingPage() {
  const access = await requireToolPageAccess();
  const history = await getBillingHistoryForClerkUser(access.clerkUserId);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 md:px-8 md:py-10">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Billing</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Payments and billing</h1>
          <p className="text-sm text-muted-foreground">
            Review your Shoturo purchases here. Use Stripe to manage saved payment methods.
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment methods</CardTitle>
              <CardDescription>
                Open the Stripe customer portal to add or update your payment methods.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ManageBillingButton />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Purchase history</CardTitle>
              <CardDescription>
                This is your Shoturo payment history for packages and photo credit purchases.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {history.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
                  No payments yet.
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border px-4 py-4 sm:px-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="space-y-1 text-left sm:text-right">
                        <p className="font-semibold text-foreground">${item.amount.toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.creditsGranted} photos
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.fulfilledAt ? "Paid" : "Processing"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
