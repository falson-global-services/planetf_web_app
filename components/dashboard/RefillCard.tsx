"use client";

import { ButtonLink, Card } from "@/components/calm/ui";
import { useRefills } from "@/hooks/queries/usePeople";
import { networkName } from "@/utils/data/plans";
import { naira, niceDate } from "@/utils/refills";

/** The next airtime or data plan that is due, or a way to make the first one. */
export const RefillCard = () => {
  const { data, isPending } = useRefills();
  if (isPending) return null;

  const next = data?.plans.filter((p) => p.status === "active").sort((a, b) => a.next_on.localeCompare(b.next_on))[0];
  const what = next && (next.service === "airtime" ? `${networkName(next.network)} airtime` : next.product_name);

  return (
    <Card className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="break-words font-semibold">{next ? `${next.label || next.phone}: due ${niceDate(next.next_on)}` : "Never run out"}</h2>
        <p className="text-[13px] leading-[19px] text-pf-muted">{next ? `${what}, ${naira(next.amount)}` : "Get a reminder before data or airtime finishes"}</p>
      </div>
      <ButtonLink href="/user/never-run-out" size="sm" className="shrink-0">
        {next ? "Refill" : "Set up"}
      </ButtonLink>
    </Card>
  );
};
