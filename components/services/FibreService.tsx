"use client";

import { Button, Field, LoadFailed, money, Pick, Skeleton, Verified } from "@/components/calm/ui";
import { useHistory } from "@/hooks/queries/usePeople";
import { useDataPlans } from "@/hooks/queries/useDataPlans";
import { useCustomerCheck } from "@/hooks/useCustomerCheck";
import { PlanView } from "@/utils/data/plans";
import { usedBefore } from "@/utils/transactions";
import { useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { ForCard, SavedStrip } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

const FIBRE = "MTN-FIBRE";
const speedOf = (p: PlanView) => p.name.match(/\d+\s*[MG]bps/i)?.[0] ?? p.title;
const isFibreNumber = (n: string) => /^FN\d{5,}$/.test(n);

/** MTN home internet. It is paid for with the number on the FibreX account, not a phone number. */
export const FibreService = ({ onBack }: { onBack: () => void }) => {
  const { data: history } = useHistory();
  const { data: plans, isPending, isError, refetch } = useDataPlans(FIBRE, FIBRE);
  const [number, setNumber] = useState("");
  const [speeds, setSpeeds] = useState(false);
  const [plan, setPlan] = useState<PlanView | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const radio = useId();
  const { customer, checking, error } = useCustomerCheck(isFibreNumber(number) ? { provider: "mtn-fibre", number, service: "mtn-fibre" } : null);

  if (order) {
    return (
      <Checkout
        order={order}
        step={3}
        steps={3}
        onBack={() => setOrder(null)}
        onAgain={() => {
          setOrder(null);
          setPlan(null);
          setSpeeds(false);
        }}
      />
    );
  }

  if (!speeds || !customer) {
    return (
      <Sheet
        title="MTN FibreX"
        step={1}
        steps={3}
        onBack={onBack}
        footer={
          <Button className="w-full" disabled={!customer} busy={checking} onClick={() => setSpeeds(true)}>
            See speeds
          </Button>
        }
      >
        <SavedStrip
          title="Used before"
          items={usedBefore(history, /fibre|data/i)
            .filter((b) => isFibreNumber(b.number))
            .map((b) => ({ key: b.number, label: b.number, number: b.number, company: "MTN" }))}
          number={number}
          onPick={(item) => setNumber(item?.number ?? "")}
        />
        <Field
          label="FibreX number"
          placeholder="FN727487"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={number}
          hint="It starts with FN, for example FN727487."
          error={error}
          onChange={(e) => setNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14))}
        />
        {checking && <Skeleton className="h-[62px]" />}
        {customer && <Verified name={customer.customerName} detail="MTN FibreX customer" />}
      </Sheet>
    );
  }

  const next = () => {
    if (!plan) return;
    setOrder({
      path: "/data",
      body: { coded: plan.coded, country: "NG", payment: "wallet", promo: "0", number },
      amount: Number(plan.price),
      payWith: "Main wallet",
      rows: [
        ["Buying", `MTN FibreX ${speedOf(plan)}, 1 month`],
        ["FibreX number", number],
        ["Name", customer.customerName],
      ],
      done: { title: `FibreX ${speedOf(plan)} is on its way to ${customer.customerName}` },
    });
  };

  return (
    <Sheet
      title="Pick a speed"
      step={2}
      steps={3}
      onBack={() => setSpeeds(false)}
      footer={<PayBar amount={Number(plan?.price ?? 0)} note={plan ? `${speedOf(plan)}, 1 month` : "Pick a speed"} button="Buy FibreX" disabled={!plan} onClick={next} />}
    >
      <ForCard company="MTN" title={customer.customerName} detail={`FibreX, ${number}`} onChange={() => setSpeeds(false)} />
      <p className="text-sm text-pf-muted">Every plan lasts one month. Data only.</p>
      {isPending ? (
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-[92px]" />
          <Skeleton className="h-[92px]" />
        </div>
      ) : isError ? (
        <LoadFailed what="The speeds" onRetry={() => refetch()} />
      ) : (
        <div role="radiogroup" aria-label="Speeds" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {plans.map((p) => (
            <Pick key={p.coded} name={radio} checked={plan?.coded === p.coded} onPick={() => setPlan(p)} lookClassName="min-h-[92px] flex-col px-3 py-2.5">
              <span className="font-semibold">{speedOf(p)}</span>
              <span className="text-[13px] text-pf-muted">1 month</span>
              <span className="mt-auto font-semibold">{money(p.price).replace(/\.00$/, "")}</span>
            </Pick>
          ))}
        </div>
      )}
    </Sheet>
  );
};
