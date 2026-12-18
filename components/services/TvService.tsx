"use client";

import { Button, digits, Field, LoadFailed, money, Pick, Skeleton, Verified } from "@/components/calm/ui";
import { useHistory } from "@/hooks/queries/usePeople";
import { TvPlan, useTvPlans } from "@/hooks/queries/useTvPlans";
import { useCustomerCheck } from "@/hooks/useCustomerCheck";
import { niceName, usedBefore } from "@/utils/transactions";
import { TV_PROVIDERS } from "@/utils/tv/providers";
import { useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { CompanyTiles, ForCard, SavedStrip } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

/** "super (antenna) - monthly" becomes "Super (antenna)" and "1 month". */
const readPackage = (plan: TvPlan) => {
  const length = plan.name.match(/\s*-?\s*\(?\b(daily|weekly|monthly|quarterly|yearly|1 day|1 week|1 month)\b\)?\s*$/i)?.[1]?.toLowerCase();
  const name = length ? plan.name.replace(/\s*-?\s*\(?\b(daily|weekly|monthly|quarterly|yearly|1 day|1 week|1 month)\b\)?\s*$/i, "") : plan.name;
  const LENGTHS: Record<string, string> = { daily: "1 day", weekly: "1 week", monthly: "1 month", quarterly: "3 months", yearly: "1 year" };
  return { name: niceName(name.trim()), lasts: length ? LENGTHS[length] ?? length : "1 month" };
};

export const TvService = () => {
  const { data: history } = useHistory();
  const [provider, setProvider] = useState(TV_PROVIDERS[0].name);
  const [number, setNumber] = useState("");
  const [onPackage, setOnPackage] = useState(false);
  const [plan, setPlan] = useState<TvPlan | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const radio = useId();
  const { data: plans, isPending, isError, refetch } = useTvPlans(provider);
  const { customer, checking, error } = useCustomerCheck(number.length >= 8 ? { provider, number, service: "tv" } : null);
  const company = TV_PROVIDERS.find((p) => p.name === provider)!;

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
          setOnPackage(false);
        }}
      />
    );
  }

  const closed = !isPending && !isError && !plans?.length;

  if (!onPackage || !customer) {
    return (
      <Sheet
        title="Which decoder?"
        step={1}
        steps={3}
        footer={
          <Button className="w-full" disabled={!customer || closed} busy={checking} onClick={() => setOnPackage(true)}>
            See packages
          </Button>
        }
      >
        <CompanyTiles
          label="Provider"
          items={TV_PROVIDERS.map((p) => ({ code: p.name, label: p.label }))}
          value={provider}
          onChange={(p) => {
            setProvider(p);
            setPlan(null);
          }}
        />
        <SavedStrip
          title="Used before"
          items={usedBefore(history, /gotv|dstv|startimes|showmax/i)
            .slice(0, 6)
            .map((b) => ({ key: b.number, label: b.number.slice(-4), number: b.number, company: b.name }))}
          number={number}
          onPick={(item) => {
            setNumber(item?.number ?? "");
            const known = TV_PROVIDERS.find((p) => item?.company?.toLowerCase().includes(p.name.toLowerCase()));
            if (known) setProvider(known.name);
          }}
        />
        {closed ? (
          <p role="status" className="text-pf-muted">
            {company.label} is not available right now. Please try again later.
          </p>
        ) : (
          <Field label={provider === "showmax" ? "Phone number" : "Smart card or IUC number"} inputMode="numeric" autoComplete="off" placeholder="Type the number" value={number} onChange={(e) => setNumber(digits(e.target.value, 14))} error={error} />
        )}
        {!closed && checking && <Skeleton className="h-[62px]" />}
        {!closed && customer && <Verified name={customer.customerName} detail={customer.bouquet ? `Current package: ${niceName(customer.bouquet)}` : company.label} />}
      </Sheet>
    );
  }

  const chosen = plan && readPackage(plan);
  const next = () => {
    if (!plan || !chosen) return;
    const cashback = (Number(plan.price) * (parseFloat(plan.discount) || 0)) / 100;
    setOrder({
      path: "/tv",
      body: { coded: plan.coded, payment: "wallet", promo: "0", number },
      amount: Number(plan.price),
      payWith: "Main wallet",
      rows: [
        ["Buying", `${chosen.name}, ${chosen.lasts}`],
        ["Card number", number],
        ["Name", customer.customerName],
        ["Cashback", cashback > 0 && money(cashback)],
      ],
      done: { title: `${chosen.name} is on its way to ${customer.customerName}` },
    });
  };

  return (
    <Sheet
      title="Pick a package"
      step={2}
      steps={3}
      onBack={() => setOnPackage(false)}
      footer={<PayBar amount={Number(plan?.price ?? 0)} note={chosen ? chosen.name : "Pick a package"} button="Pay now" disabled={!plan} onClick={next} />}
    >
      <ForCard company={provider} title={customer.customerName} detail={`${company.label}, ${number}`} onChange={() => setOnPackage(false)} />
      {isError ? (
        <LoadFailed what="The packages" onRetry={() => refetch()} />
      ) : (
        <div role="radiogroup" aria-label="Packages" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {plans?.map((p) => {
            const { name, lasts } = readPackage(p);
            return (
              <Pick key={p.coded} name={radio} checked={plan?.coded === p.coded} onPick={() => setPlan(p)} lookClassName="min-h-[92px] flex-col px-3 py-2.5">
                <span className="font-semibold leading-[21px] [overflow-wrap:anywhere]">{name}</span>
                <span className="mb-1.5 text-[13px] text-pf-muted">{lasts}</span>
                <span className="mt-auto font-semibold tabular-nums">{money(p.price).replace(/\.00$/, "")}</span>
              </Pick>
            );
          })}
        </div>
      )}
    </Sheet>
  );
};
