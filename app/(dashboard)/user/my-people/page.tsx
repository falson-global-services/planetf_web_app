"use client";

import { ModalButton, ModalShell } from "@/components/modals/ModalShell";
import { Spinner } from "@/components/Spinner";
import { getGiftVoucherLink } from "@/mutation/getGiftVoucherLink";
import { api, errorText, normalisePhone, Person, today } from "@/utils/refills";
import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const field = "w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900";
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

type Draft = { id?: number; name: string; phone: string; birth_day: string; birth_month: string; remind: boolean };
const emptyDraft: Draft = { name: "", phone: "", birth_day: "", birth_month: "", remind: true };

/** Days until the next birthday; null when it isn't saved. */
const daysLeft = (p: Person) => {
  if (!p.birth_month || !p.birth_day) return null;
  const [y, m, d] = today().split("-").map(Number);
  const now = Date.UTC(y, m - 1, d);
  const on = (year: number) => {
    const feb29 = p.birth_month === 2 && p.birth_day === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1;
    return Date.UTC(year, p.birth_month! - 1, feb29 ? 28 : p.birth_day!);
  };
  return Math.round(((on(y) < now ? on(y + 1) : on(y)) - now) / 864e5);
};

const birthdayText = (p: Person) => {
  const days = daysLeft(p);
  if (days === null) return "No birthday saved";
  if (days === 0) return "Birthday today";
  if (days === 1) return "Birthday tomorrow";
  const date = `${p.birth_day} ${MONTHS[p.birth_month! - 1]}`;
  return days <= 30 ? `Birthday in ${days} days, ${date}` : `Birthday ${date}`;
};

const MyPeople = () => {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState("");
  const [giftFor, setGiftFor] = useState(0);

  const load = useCallback(async () => {
    try {
      const list = await api<Person[]>("get", "people");
      setPeople(list.sort((a, b) => (daysLeft(a) ?? 999) - (daysLeft(b) ?? 999)));
      setLoadError("");
    } catch (e) {
      setLoadError(errorText(e));
    }
  }, []);

  useEffect(() => {
    load();
    setGiftFor(Number(new URLSearchParams(window.location.search).get("gift"))); // opened from a birthday message
    const reset = () => setBusy(""); // the browser's Back button can restore this page mid-load
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, [load]);

  const sendGift = async (person: Person) => {
    setBusy(`gift${person.id}`);
    try {
      window.location.assign(await getGiftVoucherLink(person.id));
    } catch (e) {
      toast.error(errorText(e));
      setBusy("");
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    setFormError("");
    if (!draft.name.trim()) return setFormError("Enter their name.");
    if (!/^0[789][01]\d{8}$/.test(normalisePhone(draft.phone))) return setFormError("Enter a correct 11-digit phone number.");
    if (!draft.birth_day !== !draft.birth_month) return setFormError("Choose both the day and the month, or leave both empty.");
    setBusy("save");
    const body = { name: draft.name, phone: draft.phone, birth_day: Number(draft.birth_day) || null, birth_month: Number(draft.birth_month) || null, remind: draft.remind };
    try {
      await (draft.id ? api("put", `people/${draft.id}`, body) : api("post", "people", body));
      setDraft(null);
      load();
    } catch (e) {
      setFormError(errorText(e));
    }
    setBusy("");
  };

  const remove = async () => {
    if (!draft?.id || !window.confirm(`Remove ${draft.name}?`)) return;
    setBusy("save");
    try {
      await api("delete", `people/${draft.id}`);
      setDraft(null);
      load();
    } catch (e) {
      setFormError(errorText(e));
    }
    setBusy("");
  };

  return (
    <main className="mx-auto mt-5 w-full max-w-2xl pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold text-[#164e63]">My People</h1>
          <p className="mt-1 text-base text-slate-600">Save the people you care about. We&apos;ll remind you the day before their birthday, with a gift ready to send.</p>
        </div>
        {people && (
          <button type="button" onClick={() => setDraft(emptyDraft)} className="min-h-[48px] rounded-lg bg-[#164e63] px-6 font-semibold text-white hover:opacity-90">
            Add a person
          </button>
        )}
      </div>

      {!people && !loadError && <p className="mt-8 text-slate-600">Loading your people…</p>}
      {loadError && (
        <div role="alert" className="mt-8 rounded-xl bg-white p-6 shadow">
          <p className="text-slate-700">{loadError}</p>
          <button type="button" onClick={load} className="mt-3 min-h-[44px] font-semibold text-[#164e63] underline underline-offset-4">Try again</button>
        </div>
      )}
      {people?.length === 0 && <p className="mt-8 rounded-xl bg-white p-6 text-slate-600 shadow">Nobody here yet. Start with the person whose birthday you never want to miss.</p>}

      {!!people?.length && (
        <ul className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-xl bg-white shadow">
          {people.map((p) => {
            const days = daysLeft(p);
            const soon = days !== null && days <= 7;
            return (
              <li key={p.id} className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-5 ${p.id === giftFor ? "bg-emerald-50" : ""}`}>
                <div className="min-w-0 flex-1 basis-48">
                  <h2 className="break-words text-lg font-semibold text-slate-900">{p.name}</h2>
                  <p className={soon ? "font-semibold text-emerald-800" : "text-slate-600"}>{birthdayText(p)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setDraft({ id: p.id, name: p.name, phone: p.phone, birth_day: String(p.birth_day ?? ""), birth_month: String(p.birth_month ?? ""), remind: p.remind })}
                    aria-label={`Edit ${p.name}`}
                    className="min-h-[44px] font-medium text-slate-700 underline underline-offset-4"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => sendGift(p)}
                    disabled={!!busy}
                    aria-label={`Send ${p.name} a gift`}
                    className={`flex min-h-[44px] min-w-[120px] items-center justify-center rounded-lg px-5 font-semibold disabled:opacity-60 ${soon || p.id === giftFor ? "bg-emerald-700 text-white hover:bg-emerald-800" : "border border-[#164e63] text-[#164e63] hover:bg-slate-50"}`}
                  >
                    {busy === `gift${p.id}` ? <Spinner /> : "Send a gift"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {draft && (
        <ModalShell isOpen onClose={() => { setDraft(null); setFormError(""); }} title={draft.id ? "Edit person" : "Add a person"} closeOnOverlayClick={false}>
          <form onSubmit={save} noValidate className="flex flex-col gap-5 pb-7 pt-2">
            <div>
              <label htmlFor="p-name" className={labelClass}>Name</label>
              <input id="p-name" maxLength={60} autoComplete="off" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} />
            </div>
            <div>
              <label htmlFor="p-phone" className={labelClass}>Phone number</label>
              <input id="p-phone" inputMode="tel" autoComplete="off" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={field} />
            </div>
            <div className="flex gap-3">
              <div className="w-28">
                <label htmlFor="p-day" className={labelClass}>Birthday</label>
                <select id="p-day" value={draft.birth_day} onChange={(e) => setDraft({ ...draft, birth_day: e.target.value })} className={field}>
                  <option value="">Day</option>
                  {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                </select>
              </div>
              <div className="flex-1 self-end">
                <label htmlFor="p-month" className="sr-only">Birthday month</label>
                <select id="p-month" value={draft.birth_month} onChange={(e) => setDraft({ ...draft, birth_month: e.target.value })} className={field}>
                  <option value="">Month</option>
                  {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </div>
            </div>
            <label className="flex min-h-[44px] items-center gap-3 text-base text-slate-700">
              <input type="checkbox" checked={draft.remind} onChange={(e) => setDraft({ ...draft, remind: e.target.checked })} className="h-5 w-5 accent-emerald-700" />
              Remind me about this birthday
            </label>
            {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
            <div className="flex gap-3">
              <ModalButton variant="secondary" onClick={() => { setDraft(null); setFormError(""); }}>Cancel</ModalButton>
              <ModalButton type="submit" disabled={busy === "save"}>{busy === "save" ? <Spinner /> : "Save"}</ModalButton>
            </div>
            {draft.id && (
              <button type="button" onClick={remove} disabled={!!busy} className="min-h-[44px] font-medium text-red-700 underline underline-offset-4">
                Remove {draft.name}
              </button>
            )}
          </form>
        </ModalShell>
      )}
    </main>
  );
};

export default MyPeople;
