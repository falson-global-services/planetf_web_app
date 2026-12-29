"use client";

import { EsimReady, EsimWait } from "@/components/esim/EsimReady";
import { Covers } from "@/components/esim/Covers";
import { Flag } from "@/components/esim/Flag";
import { Button, Chevron, Field, Group, Note, Pick, Pills, Rows, Skeleton } from "@/components/calm/ui";
import { useEsimPlans, useEsimShop } from "@/hooks/queries/useEsims";
import { callsLine, countryName, EsimKind, EsimPlan, lasts, placeOf, planLine } from "@/utils/esims";
import { errorText } from "@/utils/refills";
import { ChevronDown, Plus, Search, TriangleAlert } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { ESIM_TYPES, GuideLink, HowItWorks, TYPES_PART, useGuide } from "./HowItWorks";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

/** The picked plan with today's price, after the list has been asked for again. */
export const latest = (picked: EsimPlan | null, plans?: EsimPlan[]) => picked && (plans?.find((p) => p.code === picked.code) ?? picked);

export const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** What people type for a country that is not its full name. */
export const ALSO: Record<string, string> = { GB: "uk england britain scotland london", US: "usa america", AE: "uae dubai abu dhabi", SA: "ksa mecca makkah hajj umrah", KR: "korea seoul", TR: "turkey istanbul", ZA: "sa johannesburg", CN: "guangzhou", NL: "holland" };

export const Problem = ({ error, onRetry }: { error: unknown; onRetry: () => void }) => (
  <div role="alert" className="flex flex-col items-start gap-1 text-pf-muted">
    {errorText(error)}
    <button type="button" onClick={onRetry} className="min-h-[44px] font-semibold text-primary underline underline-offset-4">
      Try again
    </button>
  </div>
);

export const PlanCards = ({ plans, value, onPick, named }: { plans: EsimPlan[]; value?: string; onPick: (p: EsimPlan) => void; /** plans for many places say which places in their name */ named?: boolean }) => {
  const radio = useId();
  return (
    <Group label="Plans" hideLabel className={`grid gap-2 ${named ? "grid-cols-1 min-[480px]:grid-cols-2" : "grid-cols-2"}`}>
      {plans.map((p) => (
        <Pick key={p.code} name={radio} checked={value === p.code} onPick={() => onPick(p)} lookClassName="min-h-[92px] flex-col px-3 py-2.5">
          <span className="break-words font-semibold leading-[22px]">{named || !p.label ? p.name : p.label}</span>
          <span className="mb-1.5 text-[13px] leading-[18px] text-pf-muted">{named ? planLine(p) : p.days > 0 && `Lasts ${lasts(p.days)}`}</span>
          <span className="mt-auto font-semibold tabular-nums">₦{p.price.toLocaleString("en-NG")}</span>
        </Pick>
      ))}
    </Group>
  );
};

const Tick = ({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: string }) => (
  <label className="flex min-h-[56px] cursor-pointer items-center gap-3 py-2.5">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
    <span className="min-w-0">{children}</span>
  </label>
);

export const EsimService = () => {
  const shop = useEsimShop();
  const guide = useGuide("esim");
  const [kind, setKind] = useState<EsimKind>("country");
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [picked, setPlan] = useState<EsimPlan | null>(null);
  const [checking, setChecking] = useState(false);
  const [eid, setEid] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [bought, setBought] = useState<number | "unknown" | null>(null);
  const plans = useEsimPlans(kind, country || undefined);
  const plan = latest(picked, plans.data);

  // "Buy again" on My eSIMs opens straight on the plans for that country
  useEffect(() => {
    const again = new URLSearchParams(window.location.search).get("country");
    if (again && /^[A-Z]{2}$/.test(again)) setCountry(again);
  }, []);

  if (bought === "unknown") return <EsimWait />;
  if (bought) return <EsimReady id={bought} />;
  if (guide.open) return <HowItWorks guide="esim" start={guide.at} last="Choose a country" onDone={guide.close} />;

  const back = () => {
    setOrder(null);
    plans.refetch(); // a changed price may be why they came back
  };
  if (order) return <Checkout order={order} step={4} steps={4} onBack={back} onAgain={back} />;

  if (checking && plan) {
    const place = placeOf(plan);
    const finish = (reply: { esim_id?: unknown }): false => {
      setBought(Number(reply.esim_id) || "unknown");
      return false;
    };
    return (
      <Sheet
        title="Will it work on your phone?"
        step={3}
        steps={4}
        onBack={() => setChecking(false)}
        footer={
          <Button
            className="w-full"
            disabled={!eid || !unlocked}
            onClick={() =>
              setOrder({
                path: "/esims",
                body: { plan: plan.code, amount: plan.price, phone_checked: true, payment: "wallet" },
                amount: plan.price,
                payWith: "Main wallet",
                rows: [["Buying", kind === "country" ? `${place} eSIM` : plan.name], ["Includes", [plan.label, callsLine(plan)].filter(Boolean).join(", ")], ["Lasts", plan.days > 0 && lasts(plan.days)], ["Days start", plan.starts === "purchase" && "As soon as you buy"], ["Works in", !!plan.covers?.length && (plan.covers.length === 1 ? countryName(plan.covers[0]) : `${plan.covers.length} countries`)], ["Phone check", "EID seen, not locked"]],
                done: { title: "Your eSIM is ready" },
                onPaid: finish,
                onPending: finish,
              })
            }
          >
            Continue to pay
          </Button>
        }
      >
        <div className="flex flex-col items-center gap-1 rounded-[14px] bg-pf-soft px-4 py-5 text-center">
          <span className="text-sm text-pf-muted">Open your phone app and dial</span>
          <span className="text-[34px] font-bold leading-[44px] tracking-wide">*#06#</span>
          <span className="max-w-[34ch] text-sm">
            If you see a line that starts with <b className="font-semibold">EID</b>, also look for Add eSIM in your phone settings. You need both.
          </span>
        </div>
        <div className="divide-y divide-pf-line rounded-[14px] border border-pf-field px-3.5">
          <Tick checked={eid} onChange={setEid}>
            I can see EID and Add eSIM
          </Tick>
          <Tick checked={unlocked} onChange={setUnlocked}>
            My phone is not locked to one network
          </Tick>
        </div>
        <details className="group rounded-[14px] border border-pf-line px-3.5">
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between rounded-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
            I don&apos;t see them
            <ChevronDown size={18} className="shrink-0 text-pf-muted transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="pb-3.5 text-sm text-pf-muted">Your phone may not work with an eSIM, so please don&apos;t buy one for it. You can still buy for another phone that has both.</p>
        </details>
        <Note icon={TriangleAlert} tone="wait">
          {plan.refund === false ? "Please check first. This type of eSIM cannot be returned after you pay." : "Please check first. An eSIM cannot be returned after it has been installed."}
        </Note>
      </Sheet>
    );
  }

  const next = plan && <PayBar amount={plan.price} note={kind === "country" ? planLine(plan) : plan.name} button="Continue" onClick={() => setChecking(true)} />;
  const words = plain(search.trim());
  const matches = (code: string) => plain(countryName(code)).includes(words) || !!ALSO[code]?.split(" ").some((w) => w.startsWith(words)) || code.toLowerCase() === words;
  // Plans for several countries can be searched by a country they cover
  const listed = kind !== "country" && !!plans.data?.some((p) => p.covers?.length);
  const shown = listed && words ? plans.data!.filter((p) => p.covers?.some(matches)) : plans.data;
  const planList = plans.isPending ? (
    <div className="grid grid-cols-2 gap-2">
      {[1, 2, 3, 4].map((n) => (
        <Skeleton key={n} className="h-[92px]" />
      ))}
    </div>
  ) : plans.isError ? (
    <Problem error={plans.error} onRetry={() => plans.refetch()} />
  ) : shown?.length ? (
    <>
      <PlanCards plans={shown} value={plan?.code} onPick={setPlan} named={kind !== "country"} />
      <Covers key={plan?.code} codes={plan?.covers} />
    </>
  ) : (
    <p role="status" className="text-pf-muted">
      {listed && words ? <>No plan here covers &quot;{search.trim()}&quot;. Check the spelling, or look under One country.</> : "There are no plans here right now. Please try another choice."}
    </p>
  );

  if (kind === "country" && country) {
    const change = () => {
      setCountry("");
      setPlan(null);
    };
    return (
      <Sheet title="Pick a plan" step={2} steps={4} onBack={change} footer={next}>
        <div className="flex items-center gap-3 rounded-[14px] bg-pf-soft py-2.5 pl-3.5 pr-1.5">
          <Flag code={country} size={26} />
          <span className="min-w-0 flex-1">
            <span className="block break-words font-semibold">{countryName(country)}</span>
            <span className="block text-[13px] leading-[19px] text-pf-muted">Data only, no phone number</span>
          </span>
          <button type="button" onClick={change} className="min-h-[44px] shrink-0 rounded-lg px-2.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Change
          </button>
        </div>
        {planList}
        <Note icon={Plus}>Need more later? You can add data to most eSIMs without installing a new one.</Note>
      </Sheet>
    );
  }

  const places = (shop.data?.places ?? []).map((p) => ({ ...p, name: countryName(p.code) })).sort((a, b) => a.name.localeCompare(b.name));
  const popular = (shop.data?.popular ?? []).flatMap((code) => places.filter((p) => p.code === code));
  const found = words ? places.filter((p) => matches(p.code)) : null;
  const others = found ? [] : places.filter((p) => !popular.includes(p));

  const list = (title: string, items: typeof places) =>
    items.length > 0 && (
      <div>
        <p className="mb-1 text-sm font-medium">{title}</p>
        <Rows>
          {items.map((p) => (
            <button key={p.code} type="button" onClick={() => setCountry(p.code)} className="flex min-h-[60px] w-full items-center gap-3 py-2 text-left focus-visible:rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Flag code={p.code} />
              <span className="min-w-0 flex-1 break-words font-medium">{p.name}</span>
              <span className="shrink-0 text-[13px] tabular-nums text-pf-muted">from ₦{p.from.toLocaleString("en-NG")}</span>
              <Chevron />
            </button>
          ))}
        </Rows>
      </div>
    );

  return (
    <Sheet title="Where are you going?" step={1} steps={4} footer={kind !== "country" && next}>
      {shop.isPending ? (
        <>
          <Skeleton className="h-[52px]" />
          <Skeleton className="h-11" />
          <Skeleton className="h-64" />
        </>
      ) : shop.isError ? (
        <Problem error={shop.error} onRetry={() => shop.refetch()} />
      ) : (
        <>
          <GuideLink onClick={() => guide.show()}>How an eSIM works</GuideLink>
          {(kind === "country" || listed) && <Field label="Country" type="search" autoComplete="off" placeholder="Search a country" value={search} onChange={(e) => { setSearch(e.target.value); if (listed) setPlan(null); }} before={<Search size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />} />}
          {shop.data.kinds.length > 1 && (
            <Pills
              label="Kind of eSIM"
              options={shop.data.kinds.map((k) => ({ value: k.id, label: k.label }))}
              value={kind}
              onChange={(k) => {
                setKind(k);
                setPlan(null);
                setSearch("");
              }}
            />
          )}
          {shop.data.kinds.length > 1 && ESIM_TYPES[kind] && (
            <p className="text-[13px] leading-[19px] text-pf-muted">
              {ESIM_TYPES[kind].line}{" "}
              <button type="button" onClick={() => guide.show(TYPES_PART)} className="-my-3 inline-flex min-h-[44px] items-center rounded-lg font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                Compare the types
              </button>
            </p>
          )}
          {kind !== "country" ? (
            planList
          ) : found ? (
            found.length ? (
              list("Found", found)
            ) : (
              <p role="status" className="py-3 text-pf-muted">
                We don&apos;t have an eSIM for &quot;{search.trim()}&quot;. Check the spelling, or look under Many countries.
              </p>
            )
          ) : (
            <>
              {list("Popular", popular)}
              {list(popular.length ? "All other countries" : "Countries", others)}
            </>
          )}
          <Note>An eSIM is a SIM inside your phone, so there is no plastic card. Your Nigerian line stays in the phone.</Note>
        </>
      )}
    </Sheet>
  );
};
