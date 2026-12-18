"use client";

import { Button, Card, Empty, Field, FieldError, LoadFailed, Page, Rows, Select, Skeleton } from "@/components/calm/ui";
import { ModalShell } from "@/components/modals/ModalShell";
import { usePeople } from "@/hooks/queries/usePeople";
import { useGiftPage } from "@/hooks/useGiftPage";
import { birthdayText, daysLeft, MONTHS } from "@/utils/birthdays";
import { api, errorText, normalisePhone, Person } from "@/utils/refills";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { Gift, Pencil, Plus, Users } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

type Draft = { id?: number; name: string; phone: string; birth_day: string; birth_month: string; remind: boolean };
const emptyDraft: Draft = { name: "", phone: "", birth_day: "", birth_month: "", remind: true };

const MyPeople = () => {
  const queryClient = useQueryClient();
  const { data, isError, refetch } = usePeople();
  const gift = useGiftPage();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [giftFor, setGiftFor] = useState(0);
  const people = data && [...data].sort((a, b) => (daysLeft(a) ?? 999) - (daysLeft(b) ?? 999));

  useEffect(() => {
    setGiftFor(Number(new URLSearchParams(window.location.search).get("gift"))); // opened from a birthday message
  }, []);

  const close = () => {
    setDraft(null);
    setFormError("");
    setRemoving(false);
  };

  const change = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
      close();
      queryClient.invalidateQueries({ queryKey: ["people"] });
    } catch (e) {
      setFormError(errorText(e));
    }
    setBusy(false);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    setFormError("");
    if (!draft.name.trim()) return setFormError("Enter their name.");
    if (!/^0[789][01]\d{8}$/.test(normalisePhone(draft.phone))) return setFormError("Enter a correct 11-digit phone number.");
    if (!draft.birth_day !== !draft.birth_month) return setFormError("Choose both the day and the month, or leave both empty.");
    const body = { name: draft.name, phone: draft.phone, birth_day: Number(draft.birth_day) || null, birth_month: Number(draft.birth_month) || null, remind: draft.remind };
    change(() => (draft.id ? api("put", `people/${draft.id}`, body) : api("post", "people", body)));
  };

  return (
    <Page className="max-w-[880px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-pf-muted">We remind you the day before a birthday, with a gift ready to send.</p>
        <Button onClick={() => setDraft(emptyDraft)} disabled={!people} className="shrink-0">
          <Plus size={18} aria-hidden="true" /> Add a person
        </Button>
      </div>
      <Card className="!py-1.5">
        {isError && !people ? (
          <LoadFailed what="Your people" onRetry={() => refetch()} />
        ) : !people ? (
          <div aria-label="Loading" className="flex flex-col gap-3 py-3">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : !people.length ? (
          <Empty icon={Users} title="Nobody here yet">
            Start with the person whose birthday you never want to miss.
          </Empty>
        ) : (
          <Rows>
            {people.map((p) => {
              const days = daysLeft(p);
              const soon = days !== null && days <= 7;
              const wanted = p.id === giftFor;
              return (
                <div key={p.id} className={clsx("flex flex-wrap items-center gap-x-3 gap-y-2 py-3.5", wanted && "-mx-4 bg-[#F0F6F3] px-4 lg:-mx-6 lg:px-6")}>
                  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pf-soft font-semibold text-primary">
                    {p.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1 basis-40">
                    <h2 className="font-medium [overflow-wrap:anywhere]">{p.name}</h2>
                    <p className={clsx("text-[13px] leading-[19px]", soon ? "font-medium text-pf-good" : "text-pf-muted")}>{birthdayText(p)}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <Button
                      look="plain"
                      size="sm"
                      aria-label={`Edit ${p.name}`}
                      onClick={() => setDraft({ id: p.id, name: p.name, phone: p.phone, birth_day: String(p.birth_day ?? ""), birth_month: String(p.birth_month ?? ""), remind: p.remind })}
                      className="!px-3"
                    >
                      <Pencil size={16} aria-hidden="true" /> Edit
                    </Button>
                    <Button
                      look={soon || wanted ? "primary" : "line"}
                      size="sm"
                      aria-label={`Send ${p.name} a gift`}
                      disabled={!!gift.opening}
                      busy={gift.opening === String(p.id)}
                      onClick={() => gift.open(String(p.id), p.id)}
                      className="min-w-[116px]"
                    >
                      <Gift size={16} aria-hidden="true" /> Send gift
                    </Button>
                  </div>
                </div>
              );
            })}
          </Rows>
        )}
      </Card>

      {draft && (
        <ModalShell isOpen onClose={close} title={draft.id ? "Edit person" : "Add a person"} closeOnOverlayClick={false}>
          <form onSubmit={save} noValidate className="flex flex-col gap-4 pb-6 pt-1">
            <Field label="Name" maxLength={60} autoComplete="off" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <Field label="Phone number" inputMode="tel" autoComplete="off" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-3">
              <Select label="Birthday" value={draft.birth_day} onChange={(e) => setDraft({ ...draft, birth_day: e.target.value })}>
                <option value="">Day</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </Select>
              <Select label="Month" value={draft.birth_month} onChange={(e) => setDraft({ ...draft, birth_month: e.target.value })}>
                <option value="">Month</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
              <input type="checkbox" checked={draft.remind} onChange={(e) => setDraft({ ...draft, remind: e.target.checked })} className="h-5 w-5 accent-primary" />
              Remind me about this birthday
            </label>
            <FieldError>{formError}</FieldError>
            <Button type="submit" busy={busy && !removing} disabled={busy}>
              Save
            </Button>
            {draft.id &&
              (removing ? (
                <div className="flex flex-col gap-2 rounded-[14px] bg-pf-soft p-3.5">
                  <p className="font-medium [overflow-wrap:anywhere]">Remove {draft.name}?</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button look="line" size="sm" onClick={() => setRemoving(false)}>
                      Keep
                    </Button>
                    <Button look="danger" size="sm" busy={busy} onClick={() => change(() => api("delete", `people/${draft.id}`))}>
                      Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setRemoving(true)} disabled={busy} className="min-h-[44px] font-semibold text-pf-bad [overflow-wrap:anywhere]">
                  Remove {draft.name}
                </button>
              ))}
          </form>
        </ModalShell>
      )}
    </Page>
  );
};

export default MyPeople;
