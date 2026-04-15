import { AdminCreditsPanel } from "@/components/admin-credits-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSupportAdminPage } from "@/lib/admin-access";
import { getSupportCreditsAudit } from "@/lib/support-credits";

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function AdminCreditsPage({ searchParams }: Props) {
  await requireSupportAdminPage();

  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const audit = query ? await getSupportCreditsAudit(query) : null;

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Support</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Credit support dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Audit balances, replay stuck checkout claims, and make manual credit adjustments.
          </p>
        </div>

        <AdminCreditsPanel query={query} audit={audit} />

        {!query ? (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>How to use it</CardTitle>
              <CardDescription>Start with the customer&apos;s email or Clerk user ID.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>`current balance` is the usable value from `users.credits`.</p>
              <p>`pending credits` are paid purchases still stuck in `checkout_purchase_claims`.</p>
              <p>`balance with pending` helps you spot users whose extra credits were paid but never applied.</p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
