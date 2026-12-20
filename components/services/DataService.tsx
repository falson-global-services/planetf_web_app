"use client";

import { Button, Field, Group, IconTile, LoadFailed, money, networkName, Pick, Pills, Skeleton } from "@/components/calm/ui";
import { useCGWallets } from "@/hooks/queries/useCGWallets";
import { useDataGroups, useDataPlans } from "@/hooks/queries/useDataPlans";
import { useHistory, usePeople } from "@/hooks/queries/usePeople";
import { UserProfile } from "@/types/auth";
import { DATA_NETWORKS } from "@/utils/data/networks";
import { getPaymentWallets } from "@/utils/data/paymentOptions";
import { categoryName, matchesPlan, PLAN_GROUPS, PlanGroupKey, planLine, PlanView, POPULAR_PLANS, sortCategories } from "@/utils/data/plans";
import { normalisePhone } from "@/utils/refills";
import { personFor, usedBefore } from "@/utils/transactions";
import clsx from "clsx";
import { ChevronRight, Router, Search } from "lucide-react";
import React, { useId, useState } from "react";
import { Wrong } from "./AirtimeService";
import { Checkout, Order } from "./Checkout";
import { FibreService } from "./FibreService";
import { ForCard, ForWhom, isPhone, usePersonInLink } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

const MAIN = "wallet";
/** A long list is split by how long the plans last, with a search box. */
const LONG_LIST = 12;

const PlanCard = ({ plan, name, checked, onPick }: { plan: PlanView; name: string; checked: boolean; onPick: () => void }) => (
  <Pick name={name} checked={checked} onPick={onPick} lookClassName="min-h-[92px] flex-col px-3 py-2.5">
    <span className="font-semibold leading-[22px] [overflow-wrap:anywhere]">{plan.title}</span>
    <span className="mb-1.5 text-[13px] leading-[18px] text-pf-muted [overflow-wrap:anywhere]">{[plan.lasts, plan.note].filter(Boolean).join(", ") || "One-off plan"}</span>
    <span className="mt-auto font-semibold tabular-nums">{money(plan.price).replace(/\.00$/, "")}</span>
  </Pick>
);

type PlansProps = { network: string; category: string; picked: PlanView | null; onPick: (p: PlanView) => void; boughtBefore: string[] };

const Plans = ({ network, category, picked, onPick, boughtBefore }: PlansProps) => {
  const { data: plans, isPending, isError, refetch } = useDataPlans(network, category);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<PlanGroupKey | "popular" | null>(null);
  const radio = useId();

  if (isPending) return <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((n) => <Skeleton key={n} className="h-[92px]" />)}</div>;
  if (isError) return <LoadFailed what="The plans" onRetry={() => refetch()} />;
  if (!plans.length) return <p className="py-4 text-pf-muted">No plans here right now. Try another tab.</p>;

  const card = (p: PlanView) => <PlanCard key={p.coded} plan={p} name={radio} checked={picked?.coded === p.coded} onPick={() => onPick(p)} />;
  const grid = (list: PlanView[], label: string) => (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {list.map(card)}
    </div>
  );
  if (plans.length <= LONG_LIST) return grid(plans, "Plans");

  const popular = (POPULAR_PLANS[network] ?? []).flatMap((code) => plans.find((p) => p.coded === code) ?? []);
  const tabs: { value: PlanGroupKey | "popular"; label: string }[] = [
    ...(popular.length >= 3 ? [{ value: "popular" as const, label: "Popular" }] : []),
    ...PLAN_GROUPS.filter((g) => plans.some((p) => p.group === g.key)).map((g) => ({ value: g.key, label: g.label })),
  ];
  const shown = tabs.some((t) => t.value === tab) ? tab! : tabs[0].value;
  const before = boughtBefore.flatMap((name) => plans.find((p) => p.name.replace(/\s+/g, "") === name.replace(/\s+/g, "")) ?? []).slice(0, 2);
  const searching = !!query.trim();
  const list = searching ? plans.filter((p) => matchesPlan(p, query)) : shown === "popular" ? popular : plans.filter((p) => p.group === shown);

  return (
    <>
      <Field
        label="Find a plan"
        type="search"
        autoComplete="off"
        placeholder="Size or price, like 2GB"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        before={<Search size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />}
      />
      {!searching && !!before.length && (
        <div>
          <p className="mb-2 text-sm font-medium">Bought before</p>
          {grid(before, "Bought before")}
        </div>
      )}
      {!searching && (
        <Group label="How long should it last?" className="grid grid-cols-3 gap-2">
          {tabs.map((t) => (
            <Pick key={t.value} name={`${radio}-tab`} checked={shown === t.value} onPick={() => setTab(t.value)} lookClassName="min-h-[46px] items-center justify-center text-sm font-medium">
              {t.label}
            </Pick>
          ))}
        </Group>
      )}
      {list.length ? (
        grid(list, searching ? "Plans found" : "Plans")
      ) : (
        <p role="status" className="py-4 text-center text-pf-muted">
          No plan matches &ldquo;{query.trim()}&rdquo;. Try a size like 2GB or a price like 1000.
        </p>
      )}
    </>
  );
};

export const DataService = ({ user }: { user: UserProfile }) => {
  const linked = usePersonInLink();
  const { data: people } = usePeople();
  const { data: history } = useHistory();
  const { data: cgWallets } = useCGWallets();
  const [step, setStep] = useState<"who" | "plan" | "fibre">("who");
  const [typed, setPhone] = useState<string | null>(null);
  const [network, setNetwork] = useState("");
  const [many, setMany] = useState<string[] | null>(null);
  const [category, setCategory] = useState("");
  const [plan, setPlan] = useState<PlanView | null>(null);
  const [wallet, setWallet] = useState(MAIN);
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const payName = useId();

  const phone = typed ?? (linked ? normalisePhone(linked.phone) : "");
  const groupsQuery = useDataGroups(step === "plan" ? network : "");
  const groups = sortCategories(groupsQuery.data ?? []);
  const group = groups.some((g) => g.product_code === category) ? category : groups[0]?.product_code ?? "";
  const numbers = many ?? (isPhone(phone) ? [normalisePhone(phone)] : []);
  const name = numbers.length === 1 ? personFor(numbers[0], people) : undefined;
  const who = numbers.length > 1 ? `${numbers.length} numbers` : name ?? numbers[0];
  const total = Number(plan?.price ?? 0) * Math.max(numbers.length, 1);

  // A plan can be paid from the main wallet, or from the matching CG wallet when the customer has one
  const wallets = getPaymentWallets([{ name: MAIN, balance: money(user.balances.wallet) }, ...(cgWallets ?? []).map((w) => ({ name: w.name, balance: String(w.balance) }))], plan);
  const payment = wallets.some((w) => w.name === wallet) ? wallet : MAIN;

  if (step === "fibre") return <FibreService onBack={() => setStep("who")} />;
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
          setStep("who");
        }}
      />
    );
  }

  if (step === "who") {
    const next = () => {
      setTried(true);
      if (numbers.length && network) setStep("plan");
    };
    return (
      <Sheet
        title="Who is it for?"
        step={1}
        steps={3}
        footer={
          <Button onClick={next} className="w-full">
            See plans
          </Button>
        }
      >
        <ForWhom
          phone={phone}
          network={network}
          onChange={(n) => {
            if (n.phone !== undefined) setPhone(n.phone);
            if (n.network !== undefined && n.network !== network) {
              setNetwork(n.network);
              setPlan(null);
              setCategory("");
            }
          }}
          networks={DATA_NETWORKS.map((n) => ({ code: n.name, label: networkName(n.name) }))}
          before={usedBefore(history, /data/i).map((b) => ({ key: b.number, label: b.number.slice(-4), number: b.number, company: b.name }))}
          many={many}
          onMany={setMany}
        />
        {tried && !numbers.length && <Wrong>{many ? "Add at least one phone number" : "Enter the 11-digit phone number"}</Wrong>}
        {tried && !!numbers.length && !network && <Wrong>Pick the network</Wrong>}
        <button
          type="button"
          onClick={() => setStep("fibre")}
          className="flex min-h-[64px] w-full items-center gap-3 rounded-[14px] border border-pf-field px-3 py-2 text-left hover:border-pf-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <IconTile icon={Router} />
          <span className="flex-1">
            <span className="block font-semibold">MTN FibreX</span>
            <span className="block text-[13px] leading-[19px] text-pf-muted">Home internet</span>
          </span>
          <ChevronRight size={18} className="text-pf-muted" aria-hidden="true" />
        </button>
      </Sheet>
    );
  }

  const next = () => {
    setTried(true);
    if (!plan) return;
    const line = planLine(plan);
    setOrder({
      path: "/data",
      body: { coded: plan.coded, country: "NG", payment, promo: "0", number: numbers.join(",") },
      amount: total,
      payWith: payment === MAIN ? "Main wallet" : `${payment} wallet`,
      rows: [
        ["Buying", `${networkName(network)} ${line}`],
        ["Includes", plan.note],
        ["For", numbers.length > 1 ? `${numbers.length} numbers` : name ? `${name}, ${numbers[0]}` : numbers[0]],
        ["Each", numbers.length > 1 && money(plan.price)],
      ],
      done: { title: `${plan.title} is on its way to ${who}` },
    });
  };

  return (
    <Sheet
      title="Pick a plan"
      step={2}
      steps={3}
      onBack={() => {
        setTried(false);
        setStep("who");
      }}
      footer={<PayBar amount={total} note={plan ? planLine(plan) : "Pick a plan"} button="Buy data" onClick={next} disabled={!plan} fromWallet={payment === MAIN} />}
    >
      <ForCard company={network} title={who ?? ""} detail={name ? `${numbers[0]}, ${networkName(network)}` : networkName(network)} onChange={() => setStep("who")} />
      {groupsQuery.isError ? (
        <LoadFailed what="The plans" onRetry={() => groupsQuery.refetch()} />
      ) : groupsQuery.isPending ? (
        <Skeleton className="h-11" />
      ) : !groups.length ? (
        <p className="py-4 text-pf-muted">{networkName(network)} data is not available right now. Please try again later.</p>
      ) : (
        <>
          {groups.length > 1 && (
            <Pills
              label="Kind of plan"
              options={groups.map((g) => ({ value: g.product_code, label: categoryName(g.product_code) }))}
              value={group}
              onChange={(c) => {
                setCategory(c);
                setPlan(null);
              }}
            />
          )}
          <Plans key={`${network}${group}`} network={network} category={group} picked={plan} onPick={setPlan} boughtBefore={usedBefore(history, /data/i).map((b) => b.what)} />
          {wallets.length > 1 && (
            <Group label="Pay with" className="flex flex-col gap-2">
              {wallets.map((w) => (
                <Pick key={w.name} name={payName} checked={payment === w.name} onPick={() => setWallet(w.name)} lookClassName="min-h-[52px] items-center justify-between gap-3 px-3.5 py-2">
                  <span className="font-medium">{w.name === MAIN ? "Main wallet" : `${w.name} wallet`}</span>
                  <span className={clsx("text-sm text-pf-muted", w.name === MAIN && "tabular-nums")}>{w.balance}</span>
                </Pick>
              ))}
            </Group>
          )}
        </>
      )}
    </Sheet>
  );
};
