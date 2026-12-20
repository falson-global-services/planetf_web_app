"use client";

import { Button, Group, KeyValues, LoadFailed, money, networkName, Pick, Segments, Skeleton, Status, Stepper } from "@/components/calm/ui";
import { useAirtimeNetworks } from "@/hooks/queries/useAirtimeNetworks";
import { useGetPlans } from "@/hooks/queries/useGetPlans";
import { useAirtimePinStore } from "@/store/useAirtimeStore";
import { UserProfile } from "@/types/auth";
import { formatAmount } from "@/utils/formatNumber";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { CompanyTiles } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

/** What 100 naira of airtime costs on each network for someone on a printing plan. */
interface PrintingPlan {
  id: number;
  plan: string;
  amount: string;
  mtn: string;
  glo: string;
  airtel: string;
  ninemobile: string;
}

export const EpinService = ({ user }: { user: UserProfile }) => {
  const router = useRouter();
  const setResponse = useAirtimePinStore((s) => s.setResponse);
  const { data: rates, isPending } = useAirtimeNetworks();
  const { data: printing, isPending: plansPending, isError, refetch } = useGetPlans();
  const [tab, setTab] = useState<"pins" | "reseller">("pins");
  const [network, setNetwork] = useState("MTN");
  const [value, setValue] = useState(100);
  const [quantity, setQuantity] = useState(1);
  const [order, setOrder] = useState<Order | null>(null);
  const radio = useId();

  const plans = (printing?.data ?? []) as unknown as PrintingPlan[];
  const mine = plans.find((p) => p.id === printing?.current);
  const perHundred = Number(mine?.[network === "9MOBILE" ? "ninemobile" : (network.toLowerCase() as "mtn" | "glo" | "airtel")]) || 100;
  const total = (value / 100) * perHundred * quantity;
  const pins = `${quantity} pin${quantity === 1 ? "" : "s"}`;

  if (order) return <Checkout order={order} step={2} steps={2} onBack={() => setOrder(null)} onAgain={() => setOrder(null)} />;

  const tabs = (
    <Segments<"pins" | "reseller">
      label="What do you want?"
      options={[
        { value: "pins", label: "Buy pins" },
        { value: "reseller", label: "Reseller printing" },
      ]}
      value={tab}
      onChange={setTab}
    />
  );

  if (tab === "reseller") {
    return (
      <Sheet title="Print E-Pins">
        {tabs}
        <p className="text-sm text-pf-muted">Pay once, then buy every pin at a lower price. You can sell on all networks, and use the E-Pin API.</p>
        {plansPending ? (
          <Skeleton className="h-52" />
        ) : isError || !plans.length ? (
          <LoadFailed what="The printing plans" onRetry={() => refetch()} />
        ) : (
          plans.map((plan) => (
            <section key={plan.id} className="rounded-2xl border border-pf-line p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold">{plan.plan || `${money(plan.amount)} plan`}</h3>
                {plan.id === printing?.current && <Status>Active</Status>}
              </div>
              <p className="mt-1 text-[13px] text-pf-muted">What you pay for ₦100 of airtime</p>
              <KeyValues rows={(["mtn", "airtel", "glo", "ninemobile"] as const).map((n) => [networkName(n === "ninemobile" ? "9MOBILE" : n), `₦${formatAmount(plan[n])}`])} />
              <Button
                look="line"
                className="mt-2 w-full"
                disabled={plan.id === printing?.current}
                onClick={() =>
                  setOrder({
                    path: "/rc-plan-purchase",
                    body: { id: plan.id },
                    amount: Number(plan.amount),
                    payWith: "Main wallet",
                    refField: null,
                    rows: [["Buying", "Reseller printing plan"], ["Paid", "Once only"]],
                    done: { title: "Your printing plan is ready" },
                  })
                }
              >
                {plan.id === printing?.current ? "Your plan" : `Get it for ${money(plan.amount)}`}
              </Button>
            </section>
          ))
        )}
      </Sheet>
    );
  }

  return (
    <Sheet
      title="Print E-Pins"
      step={1}
      steps={2}
      footer={
        <PayBar
          amount={total}
          note={pins}
          button={quantity === 1 ? "Buy pin" : "Buy pins"}
          onClick={() =>
            setOrder({
              path: "/epins",
              body: { network, country: "NG", payment: "wallet", promo: "0", amount: value, quantity },
              amount: total,
              payWith: "Main wallet",
              rows: [["Buying", `${networkName(network)} airtime pins`], ["Value", money(value)], ["How many", quantity]],
              done: { title: `Your ${pins} ${quantity === 1 ? "is" : "are"} ready` },
              onPaid: (reply) => {
                setResponse(reply);
                router.push("/user/buy-airtimepin/success");
                return false;
              },
            })
          }
        />
      }
    >
      {tabs}
      <CompanyTiles label="Network" items={(rates ?? []).map((r) => ({ code: r.network.toUpperCase(), label: networkName(r.network) }))} value={network} onChange={setNetwork} loading={isPending} />
      <Group label="Value of each pin" className="grid grid-cols-4 gap-2">
        {[100, 200, 500, 1000].map((n) => (
          <Pick key={n} name={radio} checked={value === n} onPick={() => setValue(n)} lookClassName="min-h-[48px] items-center justify-center text-[15px] font-medium">
            ₦{n.toLocaleString("en-NG")}
          </Pick>
        ))}
      </Group>
      <Stepper label="How many pins?" value={quantity} onChange={setQuantity} max={100} />
    </Sheet>
  );
};
