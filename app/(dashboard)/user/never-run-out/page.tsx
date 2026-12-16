"use client";

import { ModalButton, ModalShell } from "@/components/modals/ModalShell";
import { Spinner } from "@/components/Spinner";
import { promptForPin } from "@/hooks/promptForPin";
import { api, errorText, Frequency, naira, networkOf, niceDate, normalisePhone, Plan, RefillsHome, Suggestion, today } from "@/utils/refills";
import Link from "next/link";
import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const field = "w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900";
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";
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
  p.service === "airtime" ? `${naira(p.amount)} ${p.network} airtime` : p.product_name;

const NeverRunOut = () => {
  const [home, setHome] = useState<RefillsHome | null>(null);
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState("");
  const asked = useRef(false);

  const load = useCallback(async () => {
    try {
      setHome(await api<RefillsHome>("get", "refills"));
      setLoadError("");
    } catch (e) {
      setLoadError(errorText(e));
    }
  }, []);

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
      load();
    },
    [load]
  );

  useEffect(() => {
    load();
  }, [load]);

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
    if (action === "remove" && !window.confirm(`Remove ${whatIs(plan)} for ${plan.label || plan.phone}?`)) return;
    if (action === "resume" && plan.mode === "auto") {
      pin = await promptForPin();
      if (!pin) return;
    }
    setBusy(action + plan.id);
    try {
      if (action === "remove") await api("delete", `refills/${plan.id}`);
      else await api("post", `refills/${plan.id}/${action}`, pin ? { pin } : {});
    } catch (e) {
      toast.error(errorText(e));
    }
    setBusy("");
    load();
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
      load();
    } catch (e) {
      setFormError(errorText(e));
    }
    setBusy("");
  };

  const startFrom = (s: Suggestion) =>
    setDraft({ ...emptyDraft(), service: s.service, phone: s.phone, product_code: s.product_code ?? "", amount: s.service === "airtime" ? String(Math.round(s.amount)) : "", frequency: s.frequency, start_on: s.start_on });

  return (
    <main className="mx-auto mt-5 w-full max-w-2xl pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold text-[#164e63]">Never run out</h1>
          <p className="mt-1 text-base text-slate-600">Choose what you buy often. We remind you on the day, or buy it for you.</p>
        </div>
        {home && (
          <button type="button" onClick={() => setDraft(emptyDraft())} className="min-h-[48px] rounded-lg bg-[#164e63] px-6 font-semibold text-white hover:opacity-90">
            Add a plan
          </button>
        )}
      </div>

      {!home && !loadError && <p className="mt-8 text-slate-600">Loading your plans…</p>}
      {loadError && (
        <div role="alert" className="mt-8 rounded-xl bg-white p-6 shadow">
          <p className="text-slate-700">{loadError}</p>
          <button type="button" onClick={load} className="mt-3 min-h-[44px] font-semibold text-[#164e63] underline underline-offset-4">
            Try again
          </button>
        </div>
      )}

      {home?.suggestions.map((s) => (
        <section key={s.service + s.phone + s.product_code} className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-emerald-50 p-5">
          <p className="max-w-sm text-slate-800">
            You buy <b>{whatIs(s)}</b> for {s.phone} about every {s.every_days === 1 ? "day" : `${s.every_days} days`}.
          </p>
          <button type="button" onClick={() => startFrom(s)} className="min-h-[44px] rounded-lg bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800">
            Make it a plan
          </button>
        </section>
      ))}

      {home && home.plans.length === 0 && (
        <p className="mt-8 rounded-xl bg-white p-6 text-slate-600 shadow">No plans yet. Add the data or airtime you buy most, for yourself or someone you look after.</p>
      )}

      <ul className="mt-6 flex flex-col gap-4">
        {home?.plans.map((p) => (
          <li key={p.id} className="rounded-xl bg-white p-5 shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-slate-900">{whatIs(p)}</h2>
                <p className="break-words text-slate-600">{p.label ? `${p.label}, ${p.phone}` : p.phone}</p>
              </div>
              <p className="whitespace-nowrap text-lg font-semibold tabular-nums text-slate-900">{naira(p.amount)}</p>
            </div>
            <p className="mt-3 text-slate-700">
              {p.status === "paused" ? "Paused." : `${often[p.frequency]}. ${p.mode === "auto" ? "We buy it" : "We remind you"} ${niceDate(p.next_on)}.`}
            </p>
            {p.last?.note && !["bought", "reminded"].includes(p.last.status) && <p className="mt-1 text-sm text-amber-800">{p.last.note}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" disabled={!!busy} onClick={() => buy(p)} className="flex min-h-[44px] min-w-[110px] items-center justify-center rounded-lg border border-[#164e63] px-5 font-semibold text-[#164e63] hover:bg-slate-50 disabled:opacity-60">
                {busy === `buy${p.id}` ? <Spinner /> : "Buy now"}
              </button>
              <button type="button" disabled={!!busy} onClick={() => change(p, p.status === "paused" ? "resume" : "pause")} className="min-h-[44px] font-medium text-slate-700 underline underline-offset-4">
                {p.status === "paused" ? "Start again" : "Pause"}
              </button>
              <button type="button" disabled={!!busy} onClick={() => change(p, "remove")} className="min-h-[44px] font-medium text-red-700 underline underline-offset-4">
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      {draft && home && (
        <PlanForm draft={draft} setDraft={setDraft} home={home} error={formError} saving={busy === "save"} onSave={save} onClose={() => { setDraft(null); setFormError(""); }} />
      )}
    </main>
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
  const [plans, setPlans] = useState<DataPlan[] | null>(null);
  const [plansError, setPlansError] = useState("");
  const network = networkOf(draft.phone, home.networks);
  const wantsPlans = draft.service === "data" && !!network;
  const set = (change: Partial<Draft>) => setDraft({ ...draft, ...change });

  useEffect(() => {
    if (!wantsPlans) return;
    let current = true;
    setPlans(null);
    setPlansError("");
    api<DataPlan[]>("get", `refills/data-plans/${network}`)
      .then((list) => current && setPlans(list))
      .catch((e) => current && setPlansError(errorText(e)));
    return () => {
      current = false;
    };
  }, [network, wantsPlans]);

  const choice = (on: boolean) => `min-h-[48px] flex-1 rounded-lg border px-3 font-semibold ${on ? "border-[#164e63] bg-[#164e63] text-white" : "border-slate-300 text-slate-700"}`;

  return (
    <ModalShell isOpen onClose={onClose} title="Add a plan" closeOnOverlayClick={false}>
      <form onSubmit={onSave} noValidate className="flex flex-col gap-5 pb-7 pt-2">
        <div className="flex gap-3" role="group" aria-label="What to buy">
          {(["data", "airtime"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={draft.service === s} onClick={() => set({ service: s })} className={choice(draft.service === s)}>
              {s === "data" ? "Data" : "Airtime"}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="r-phone" className={labelClass}>Phone number</label>
          <input id="r-phone" inputMode="tel" autoComplete="off" value={draft.phone} onChange={(e) => set({ phone: e.target.value, product_code: "" })} className={field} />
        </div>
        <div>
          <label htmlFor="r-label" className={labelClass}>Whose number? (optional)</label>
          <input id="r-label" maxLength={60} placeholder="Mum, my modem" value={draft.label} onChange={(e) => set({ label: e.target.value })} className={field} />
        </div>
        {draft.service === "data" ? (
          <div>
            <label htmlFor="r-plan" className={labelClass}>Data plan</label>
            <select id="r-plan" value={plans ? draft.product_code : ""} disabled={!plans} onChange={(e) => set({ product_code: e.target.value })} className={field}>
              <option value="">{!network ? "Enter the number first" : plansError ? "Plans did not load" : !plans ? "Loading plans…" : `Choose a ${network} plan`}</option>
              {plans?.map((p) => (
                <option key={p.code} value={p.code}>{p.name}, {naira(p.price)}</option>
              ))}
            </select>
            {plansError && <p role="alert" className="mt-1 text-sm text-red-700">{plansError}</p>}
          </div>
        ) : (
          <div>
            <label htmlFor="r-amount" className={labelClass}>Amount in naira</label>
            <input id="r-amount" inputMode="numeric" value={draft.amount} onChange={(e) => set({ amount: e.target.value.replace(/\D/g, "") })} className={field} />
          </div>
        )}
        <div className="flex gap-3">
          <div className="flex-1">
            <label htmlFor="r-often" className={labelClass}>How often</label>
            <select id="r-often" value={draft.frequency} onChange={(e) => set({ frequency: e.target.value as Frequency })} className={field}>
              {(Object.keys(often) as Frequency[]).map((f) => <option key={f} value={f}>{often[f]}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label htmlFor="r-start" className={labelClass}>Starting</label>
            <input id="r-start" type="date" min={today()} value={draft.start_on} onChange={(e) => set({ start_on: e.target.value })} className={field} />
          </div>
        </div>
        {home.auto_buy && (
          <fieldset>
            <legend className={labelClass}>On that day</legend>
            <div className="flex gap-3">
              <button type="button" aria-pressed={draft.mode === "remind"} onClick={() => set({ mode: "remind" })} className={choice(draft.mode === "remind")}>Remind me</button>
              <button type="button" aria-pressed={draft.mode === "auto"} onClick={() => set({ mode: "auto" })} className={choice(draft.mode === "auto")}>Buy it for me</button>
            </div>
            {draft.mode === "auto" && (
              <p className="mt-2 text-sm text-slate-600">
                {home.has_pin ? (
                  "We take the money from your wallet on the day. If the price goes up, we stop and ask you first."
                ) : (
                  <>You need your own transaction PIN first. <Link href="/user/settings" className="font-semibold text-[#164e63] underline">Open Settings</Link></>
                )}
              </p>
            )}
          </fieldset>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex gap-3">
          <ModalButton variant="secondary" onClick={onClose}>Cancel</ModalButton>
          <ModalButton type="submit" disabled={saving || (draft.mode === "auto" && !home.has_pin)}>{saving ? <Spinner /> : "Save plan"}</ModalButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default NeverRunOut;
