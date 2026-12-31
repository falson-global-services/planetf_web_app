"use client";

import { Button, buttonClass, Card, Group, Logo, money, Note, Pick } from "@/components/calm/ui";
import { useGetSupport } from "@/hooks/queries/useGetSupport";
import { PROBLEMS, reportOrder } from "@/utils/orders";
import { FullTransaction } from "@/utils/receipt";
import { errorText } from "@/utils/refills";
import { iconForTransaction, niceName, splitDescription } from "@/utils/transactions";
import { Check, Mail } from "lucide-react";
import { useId, useState } from "react";

const LONGEST = 1000;

/** Turns a problem with one order into a support ticket. The order goes along with it, so nobody has to copy a reference. */
export const ReportProblem = ({ transaction: t, onBack }: { transaction: FullTransaction; onBack: () => void }) => {
  const { data: support } = useGetSupport();
  const [what, setWhat] = useState(PROBLEMS[0]);
  const [more, setMore] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [ticket, setTicket] = useState<string | null>(null);
  const [name, box] = [useId(), useId()];
  const other = what === PROBLEMS[PROBLEMS.length - 1];

  const send = async () => {
    if (other && more.trim().length < 5) return setProblem("Tell us what went wrong in a few words.");
    setBusy(true);
    setProblem("");
    try {
      setTicket((await reportOrder(t.ref!, what, more))?.ticket_no ?? "");
    } catch (e) {
      setProblem(errorText(e));
    }
    setBusy(false);
  };

  if (ticket !== null) {
    return (
      <div className="flex flex-col gap-3.5">
        <div role="status" className="flex flex-col items-center gap-2 px-2 pb-2 pt-6 text-center">
          <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-full bg-[#E6F2EC] text-pf-good">
            <Check size={30} strokeWidth={2} />
          </span>
          <p className="mt-2 text-xl font-semibold leading-7">We have your report</p>
          <p className="max-w-[40ch] text-sm text-pf-muted">
            {ticket && (
              <>
                Your ticket is <b className="font-semibold text-pf-ink">{ticket}</b>.{" "}
              </>
            )}
            Our team can see your order. We&apos;ll answer in your notifications and by email.
          </p>
        </div>
        <Button onClick={onBack}>Back to the order</Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy) send();
      }}
    >
      <Card className="flex items-center gap-3">
        <Logo name={t.name} icon={iconForTransaction(t.name)} />
        <span className="min-w-0">
          <span className="block font-semibold [overflow-wrap:anywhere]">
            {niceName(t.name)}, {money(t.amount)}
          </span>
          <span className="block text-[13px] leading-[19px] text-pf-muted [overflow-wrap:anywhere]">{[splitDescription(t.description).number, "We attach this order for you."].filter(Boolean).join(". ")}</span>
        </span>
      </Card>
      <Group label="What went wrong?" className="grid gap-2 sm:grid-cols-2">
        {PROBLEMS.map((p) => (
          <Pick key={p} name={name} checked={what === p} onPick={() => setWhat(p)} lookClassName="min-h-[50px] items-center px-4 text-[15px] font-medium">
            {p}
          </Pick>
        ))}
      </Group>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={box} className="text-sm font-medium leading-5">
          {other ? "Tell us what happened" : "Anything else we should know? (optional)"}
        </label>
        <textarea
          id={box}
          rows={4}
          maxLength={LONGEST}
          value={more}
          onChange={(e) => setMore(e.target.value)}
          className="w-full resize-y rounded-[14px] border border-pf-field bg-white px-3.5 py-3 text-base text-pf-ink outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/15"
        />
        <span className="text-[13px] leading-[19px] text-pf-muted">Please don&apos;t write your PIN or password here.</span>
      </div>
      {problem && <Note tone="bad">{problem}</Note>}
      <Button type="submit" busy={busy}>
        Send report
      </Button>
      {problem && support?.email && (
        <a className={buttonClass("line")} href={`mailto:${support.email}?subject=${encodeURIComponent(`Problem with ${t.ref}`)}&body=${encodeURIComponent(`Reference: ${t.ref}\n${t.description}\n\n${what}. ${more}`)}`}>
          <Mail size={18} aria-hidden="true" /> Email us instead
        </a>
      )}
      <Button look="plain" onClick={onBack} disabled={busy}>
        Back to the order
      </Button>
    </form>
  );
};
