import { Fragment } from "react";
import { Check, Minus } from "lucide-react";
import {
  PRICING_COMPARISON_GROUPS,
  PRICING_PLAN_COLUMNS,
  type PricingComparisonCell,
} from "@/lib/pricing-page-content";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { cn } from "@/lib/utils";

function ComparisonCell({ cell }: { cell: PricingComparisonCell }) {
  if (cell.type === "check") {
    return <Check className="mx-auto size-4 text-foreground" aria-hidden />;
  }
  if (cell.type === "dash") {
    return <Minus className="mx-auto size-4 text-muted-foreground" aria-hidden />;
  }
  return <span className="text-sm text-foreground">{cell.value}</span>;
}

export function PricingComparisonTable() {
  const featuredIndex = PRICING_PLAN_COLUMNS.findIndex((plan) => plan.featured);

  return (
    <section className="w-full border-t border-black/[0.06] py-16 md:py-24">
      <div className={MARKETING_SHELL}>
        <div className="mb-10 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Compare plans
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Compare our plans
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Every paid plan includes the same editor workflow—only the number of photo credits
            changes. Try 1 photo free on signup, then buy credits when you need more listing edits.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-center">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-background py-4 pr-4 text-left text-sm font-medium text-muted-foreground">
                  &nbsp;
                </th>
                {PRICING_PLAN_COLUMNS.map((plan, index) => (
                  <th
                    key={plan.key}
                    className={cn(
                      "min-w-[120px] px-3 py-4 text-sm font-semibold text-foreground",
                      index === featuredIndex && "bg-[#F6F5F2]"
                    )}
                  >
                    <div className="space-y-1">
                      {plan.featured ? (
                        <span className="mb-2 inline-block rounded-full border border-black/15 bg-background px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide">
                          Most popular
                        </span>
                      ) : null}
                      <span className="block">{plan.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PRICING_COMPARISON_GROUPS.map((group) => (
                <Fragment key={group.title}>
                  <tr>
                    <td
                      colSpan={PRICING_PLAN_COLUMNS.length + 1}
                      className="border-t border-black/[0.06] pt-8 pb-3 text-left text-sm font-semibold text-foreground"
                    >
                      {group.title}
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-t border-black/[0.06]">
                      <td className="sticky left-0 z-10 bg-background py-4 pr-4 text-left text-sm text-muted-foreground">
                        {row.label}
                      </td>
                      {row.cells.map((cell, index) => (
                        <td
                          key={`${row.label}-${index}`}
                          className={cn(
                            "px-3 py-4",
                            index === featuredIndex && "bg-[#F6F5F2]/80"
                          )}
                        >
                          <ComparisonCell cell={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
