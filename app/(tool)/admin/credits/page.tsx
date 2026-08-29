import { AdminCreditsPanel } from "@/components/admin-credits-panel";
import { ToolPageHeader } from "@/components/tool-page-header";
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
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-6 md:py-8">
        <ToolPageHeader
          className="mb-6"
          title="Credits"
          description="Audit balances, replay stuck checkout claims, and make manual credit adjustments."
        />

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
