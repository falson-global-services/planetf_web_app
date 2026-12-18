"use client";

import { Button, Card, CardHead, digits, Empty, Field, FieldError, LoadFailed, Logo, networkName, Note, Page, Segments, Select, Skeleton } from "@/components/calm/ui";
import { ModalShell } from "@/components/modals/ModalShell";
import { promptForPin } from "@/hooks/promptForPin";
import { useRefills } from "@/hooks/queries/usePeople";
import { api, errorText, Frequency, naira, networkOf, niceDate, normalisePhone, Plan, RefillsHome, Suggestion, today } from "@/utils/refills";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pause, Play, Plus, Repeat, Trash2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const often: Record<Frequency, string> = { daily: "Every day", weekly: "Every week", monthly: "Every month" };

type DataPlan = { code: string; name: string; price: number };
type Draft = {
  service: "data" | "airtime";
  phone: string;
  label: string;
  product_code: string;
  amount: string;
  frequency: Frequency;
  start_on: string;
  mode: "auto" | "remind";
};
const emptyDraft = (): Draft => ({ service: "data", phone: "", label: "", product_code: "", amount: "", frequency: "weekly", start_on: today(), mode: "remind" });

const whatIs = (p: { service: string; amount: number; network: string; product_name: string | null }) =>
  p.service === "airtime" ? `${naira(p.amount)} ${networkName(p.network)} airtime` : p.product_name;

const NeverRunOut = () => {
  const queryClient = useQueryClient();
  const { data: home, isError, refetch } = useRefills();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState("");
  const [removing, setRemoving] = useState(0);
  const asked = useRef(false);

  // Buying also changes the wallet and the history
  const reload = useCallback(() => queryClient.invalidateQueries(), [queryClient]);

  const buy = useCallback(
    async (plan: Plan) => {
      const pin = await promptForPin();
      if (!pin) return;
      setBusy(`buy${plan.id}`);
      try {
        // One key for each press, so the server buys once even if the connection drops and the request repeats.
        const r = await api<{ status: string; message: string }>("post", `refills/${plan.id}/buy`, { pin, key: crypto.randomUUID() });
        r.status === "bought" || r.status === "pending" ? toast.success(r.message) : toast.error(r.message);
      } catch (e) {
        toast.error(errorText(e));
      }
      setBusy("");
      reload();
    },
    [reload]
  );

  // Opened from a "Time to buy again" message: ask for the PIN straight away.
  useEffect(() => {
    if (!home || asked.current) return;
    asked.current = true;
    const id = Number(new URLSearchParams(window.location.search).get("buy"));
    const plan = home.plans.find((p) => p.id === id);
    if (id) window.history.replaceState(null, "", window.location.pathname);
    if (plan) buy(plan);
  }, [home, buy]);

  const change = async (plan: Plan, action: "pause" | "resume" | "remove") => {
    let pin: string | null = null;
    if (action === "resume" && plan.mode === "auto") {
      pin = await promptForPin();
      if (!pin) return;
    }
    setBusy(action + plan.id);
    try {
      if (action === "remove") await api("delete", `refills/${plan.id}`);
      else await api("post", `refills/${plan.id}/${action}`, pin ? { pin } : {});
      setRemoving(0);
    } catch (e) {
      toast.error(errorText(e));
    }
    setBusy("");
    reload();
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft || !home) return;
    setFormError("");
    const network = networkOf(draft.phone, home.networks);
    if (!/^0[789][01]\d{8}$/.test(normalisePhone(draft.phone))) return setFormError("Enter a correct 11-digit phone number.");
    if (draft.service === "data" && !draft.product_code) return setFormError("Choose a data plan.");
    if (draft.service === "airtime" && !(Number(draft.amount) >= 100 && Number(draft.amount) <= 5000)) {
      return setFormError("Enter an amount from ₦100 to ₦5,000.");
    }
    let pin: string | null = null;
    if (draft.mode === "auto") {
      pin = await promptForPin();
      if (!pin) return;
    }
    setBusy("save");
    try {
      await api("post", "refills", { ...draft, amount: Number(draft.amount) || undefined, network, pin: pin ?? undefined });
      setDraft(null);
      toast.success(draft.mode === "auto" ? "Done. We'll buy it on the days you chose." : "Done. We'll remind you on the days you chose.");
      reload();
    } catch (e) {
      setFormError(errorText(e));
    }
    setBusy("");
  };

  const startFrom = (s: Suggestion) =>
    setDraft({ ...emptyDraft(), service: s.service, phone: s.phone, product_code: s.product_code ?? "", amount: s.service === "airtime" ? String(Math.round(s.amount)) : "", frequency: s.frequency, start_on: s.start_on });

  return (
    <Page className="max-w-[880px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-pf-muted">Choose what you buy often. We remind you on the day, or buy it for you.</p>
        <Button onClick={() => setDraft(emptyDraft())} disabled={!home} className="shrink-0">
          <Plus size={18} aria-hidden="true" /> Add a plan
        </Button>
      </div>

      {home?.suggestions.map((s) => (
        <Card key={s.service + s.phone + s.product_code} className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Logo name={s.network} />
          <p className="min-w-0 flex-1 basis-52 [overflow-wrap:anywhere]">
            You buy <b className="font-semibold">{whatIs(s)}</b> for {s.phone} about every {s.every_days === 1 ? "day" : `${s.every_days} days`}.
          </p>
          <Button look="soft" size="sm" onClick={() => startFrom(s)} className="max-sm:w-full">
            Make it a plan
          </Button>
        </Card>
      ))}

      {isError && !home ? (
        <Card>
          <LoadFailed what="Your plans" onRetry={() => refetch()} />
        </Card>
      ) : !home ? (
        <Skeleton className="h-64 !bg-pf-line" />
      ) : !home.plans.length ? (
        <Card>
          <Empty icon={Repeat} title="No plans yet">
            Add the data or airtime you buy most, for yourself or someone you look after.
          </Empty>
        </Card>
      ) : (
        <Card className="pb-1.5">
          <CardHead title="Your plans" />
          <ul className="divide-y divide-pf-line">
            {home.plans.map((p) => (
              <li key={p.id} className="py-4">
                <div className="flex items-start gap-3">
                  <Logo name={p.network} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium [overflow-wrap:anywhere]">{whatIs(p)}</h3>
                    <p className="text-[13px] leading-[19px] text-pf-muted [overflow-wrap:anywhere]">{p.label ? `${p.label}, ${p.phone}` : p.phone}</p>
                    <p className="mt-1 text-sm">{p.status === "paused" ? "Paused" : `${often[p.frequency]}. ${p.mode === "auto" ? "We buy it" : "We remind you"} ${niceDate(p.next_on)}.`}</p>
                    {p.last?.note && !["bought", "reminded"].includes(p.last.status) && <p className="mt-1 text-sm text-pf-wait">{p.last.note}</p>}
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums">{naira(p.amount)}</p>
                </div>
                {removing === p.id ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-pf-soft p-3">
                    <p className="font-medium">Remove this plan?</p>
                    <div className="flex gap-2">
                      <Button look="line" size="sm" onClick={() => setRemoving(0)}>
                        Keep
                      </Button>
                      <Button look="danger" size="sm" busy={busy === `remove${p.id}`} onClick={() => change(p, "remove")}>
                        Remove
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-1.5 sm:pl-14">
                    <Button look="soft" size="sm" disabled={!!busy} busy={busy === `buy${p.id}`} onClick={() => buy(p)}>
                      Buy now
                    </Button>
                    <Button look="plain" size="sm" className="!px-3" disabled={!!busy} busy={busy === `pause${p.id}` || busy === `resume${p.id}`} onClick={() => change(p, p.status === "paused" ? "resume" : "pause")}>
                      {p.status === "paused" ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                      {p.status === "paused" ? "Start again" : "Pause"}
                    </Button>
                    <Button look="plain" size="sm" className="!px-3 !text-pf-bad" disabled={!!busy} onClick={() => setRemoving(p.id)}>
                      <Trash2 size={16} aria-hidden="true" /> Remove
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {draft && home && (
        <PlanForm
          draft={draft}
          setDraft={setDraft}
          home={home}
          error={formError}
          saving={busy === "save"}
          onSave={save}
          onClose={() => {
            setDraft(null);
            setFormError("");
          }}
        />
      )}
    </Page>
  );
};

type FormProps = {
  draft: Draft;
  setDraft: (d: Draft) => void;
  home: RefillsHome;
  error: string;
  saving: boolean;
  onSave: (e: FormEvent) => void;
  onClose: () => void;
};

const PlanForm = ({ draft, setDraft, home, error, saving, onSave, onClose }: FormProps) => {
  const network = networkOf(draft.phone, home.networks);
  const set = (change: Partial<Draft>) => setDraft({ ...draft, ...change });
  const {
    data: plans,
    isError,
    error: plansError,
  } = useQuery({
    queryKey: ["refill-plans", network],
    queryFn: () => api<DataPlan[]>("get", `refills/data-plans/${network}`),
    enabled: draft.service === "data" && !!network,
    retry: false,
  });

  return (
    <ModalShell isOpen onClose={onClose} title="Add a plan" closeOnOverlayClick={false}>
      <form onSubmit={onSave} noValidate className="flex flex-col gap-4 pb-6 pt-1">
        <Segments<Draft["service"]>
          label="What to buy"
          options={[
            { value: "data", label: "Data" },
            { value: "airtime", label: "Airtime" },
          ]}
          value={draft.service}
          onChange={(service) => set({ service })}
        />
        <Field
          label="Phone number"
          inputMode="tel"
          autoComplete="off"
          value={draft.phone}
          onChange={(e) => set({ phone: e.target.value, product_code: "" })}
          after={network ? <Logo name={network} size={30} /> : undefined}
        />
        <Field label="Whose number? (optional)" maxLength={60} placeholder="Mum, my modem" value={draft.label} onChange={(e) => set({ label: e.target.value })} />
        {draft.service === "data" ? (
          <Select label="Data plan" value={plans ? draft.product_code : ""} disabled={!plans} onChange={(e) => set({ product_code: e.target.value })} error={isError ? errorText(plansError) : undefined}>
            <option value="">{!network ? "Enter the number first" : isError ? "Plans did not load" : !plans ? "Loading plans" : `Choose a ${networkName(network)} plan`}</option>
            {plans?.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}, {naira(p.price)}
              </option>
            ))}
          </Select>
        ) : (
          <Field label="Amount" naira placeholder="0" value={draft.amount} onChange={(e) => set({ amount: digits(e.target.value, 5) })} hint="From ₦100 to ₦5,000" />
        )}
        <div className="grid grid-cols-2 gap-3">
          <Select label="How often" value={draft.frequency} onChange={(e) => set({ frequency: e.target.value as Frequency })}>
            {(Object.keys(often) as Frequency[]).map((f) => (
              <option key={f} value={f}>
                {often[f]}
              </option>
            ))}
          </Select>
          <Field label="Starting" type="date" min={today()} value={draft.start_on} onChange={(e) => set({ start_on: e.target.value })} />
        </div>
        {home.auto_buy && (
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">On that day</span>
            <Segments<Draft["mode"]>
              label="On that day"
              options={[
                { value: "remind", label: "Remind me" },
                { value: "auto", label: "Buy it for me" },
              ]}
              value={draft.mode}
              onChange={(mode) => set({ mode })}
            />
            {draft.mode === "auto" && (
              <Note>
                {home.has_pin ? (
                  "We take the money from your wallet on the day. If the price goes up, we stop and ask you first."
                ) : (
                  <>
                    You need your own transaction PIN first.{" "}
                    <Link href="/user/settings" className="font-semibold text-primary underline underline-offset-2">
                      Open Settings
                    </Link>
                  </>
                )}
              </Note>
            )}
          </div>
        )}
        <FieldError>{error}</FieldError>
        <Button type="submit" busy={saving} disabled={draft.mode === "auto" && !home.has_pin}>
          Save plan
        </Button>
      </form>
    </ModalShell>
  );
};

export default NeverRunOut;
