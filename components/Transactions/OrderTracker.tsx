"use client";

import { Button, ButtonLink, Card, Logo, money, Note, Status } from "@/components/calm/ui";
import { usePeople } from "@/hooks/queries/usePeople";
import { buyAgain, checkOrder, isWaiting, orderProgress, OrderProgress } from "@/utils/orders";
import { FullTransaction } from "@/utils/receipt";
import { errorText } from "@/utils/refills";
import { detailOf, iconForTransaction, niceName } from "@/utils/transactions";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const at = (iso?: string | null) => {
  const date = new Date(iso ?? "");
  if (isNaN(date.getTime())) return "";
  return `${isToday(date) ? "Today" : isYesterday(date) ? "Yesterday" : format(date, "d MMM yyyy")}, ${format(date, "h:mm a")}`;
};

type Step = { title: string; note?: string; is: "done" | "now" | "next" };

const Steps = ({ steps }: { steps: Step[] }) => (
  <ol className="flex flex-col">
    {steps.map((s, i) => (
      <li key={s.title} aria-current={s.is === "now" ? "step" : undefined} className="relative flex gap-4 pb-[22px] last:pb-0">
        {i < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-1 left-[11px] top-7 w-0.5 bg-pf-line" />}
        <span
          aria-hidden="true"
          className={clsx("mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full border-2", s.is === "done" ? "border-pf-good bg-pf-good text-white" : s.is === "now" ? "border-primary bg-white" : "border-pf-field bg-white")}
        >
          {s.is === "done" && <Check size={14} strokeWidth={3} />}
          {s.is === "now" && <span className="h-3 w-3 rounded-full bg-primary" />}
        </span>
        <span className="min-w-0">
          <span className={clsx("block", s.is === "next" ? "font-medium text-pf-muted" : "font-semibold")}>{s.title}</span>
          {s.note && <span className="block text-[13px] leading-[19px] text-pf-muted">{s.note}</span>}
        </span>
      </li>
    ))}
  </ol>
);

const stepsOf = (t: FullTransaction, state: OrderProgress["state"], p?: OrderProgress): Step[] => {
  const paid = at(p?.paid_at ?? t.created_at);
  const first: Step[] = [{ title: `You paid ${money(t.amount)}`, note: paid, is: "done" }];
  if (state === "refunded") {
    return [...first, { title: "The order was not completed", is: "done" }, { title: `${money(p?.refunded_amount || t.amount)} is back in your wallet`, note: at(p?.settled_at), is: "done" }];
  }
  if (state === "delivered") {
    return [...first, { title: "Order sent", note: paid, is: "done" }, { title: "Delivered", note: at(p?.settled_at), is: "done" }];
  }
  const checked = p?.checked_at ? `Last checked ${formatDistanceToNow(new Date(p.checked_at), { addSuffix: true })}. ` : "";
  return [
    ...first,
    { title: "Order sent", note: paid, is: "done" },
    { title: "We are checking if it arrived", note: `${checked}You don't need to do anything.`, is: "now" },
    { title: "Delivered, or refunded to your wallet", note: "We'll send you a message.", is: "next" },
  ];
};

/** Where an order is, for orders that are not finished or were refunded. Works without the backend's answer too. */
export const OrderTracker = ({ transaction: t, onReport, onReceipt, onClose }: { transaction: FullTransaction; onReport: () => void; onReceipt: () => void; onClose: () => void }) => {
  const queryClient = useQueryClient();
  const { data: people } = usePeople();
  const key = ["order", String(t.ref)];
  const { data: progress } = useQuery({
    queryKey: key,
    queryFn: () => orderProgress(t.ref!),
    retry: false,
    refetchInterval: (query) => (query.state.data?.state === "checking" ? 60_000 : false),
  });
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null);
  const before = isWaiting(t.status) ? "checking" : "refunded";
  const state = progress?.state && progress.state !== "other" ? progress.state : before;
  const again = buyAgain(t);

  // It was settled while this was open: the lists and the wallet must show it too
  const told = useRef(false);
  useEffect(() => {
    if (state === before || told.current) return;
    told.current = true;
    ["transactions", "currentUser"].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }));
  }, [state, before, queryClient]);

  const check = async () => {
    setBusy(true);
    setSaid(null);
    try {
      const now = await checkOrder(t.ref!);
      queryClient.setQueryData(key, now);
      if (now.state === "checking") setSaid({ text: "There is no final answer yet. We keep checking." });
    } catch (e) {
      setSaid({ text: errorText(e), bad: true });
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <Card className="flex flex-col items-center text-center">
        <Logo name={t.name} icon={iconForTransaction(t.name)} size={56} />
        <p className="mt-2 font-semibold">{niceName(t.name)}</p>
        <p className="text-[32px] font-bold leading-[42px] tabular-nums">{money(t.amount)}</p>
        <Status>{state === "checking" ? "Pending" : state === "delivered" ? "Delivered" : "Reversed"}</Status>
        <p className="mt-1 text-[13px] leading-[19px] text-pf-muted [overflow-wrap:anywhere]">{detailOf(t, people)}</p>
      </Card>
      <Card aria-live="polite">
        <Steps steps={stepsOf(t, state, progress)} />
      </Card>
      {state === "checking" && (
        <p className="rounded-[14px] bg-pf-soft px-3.5 py-3 text-sm">
          <b className="font-semibold">Please don&apos;t buy it again.</b> This order may still be delivered.
        </p>
      )}
      {progress?.ticket_no && <Note>You told us about this order. Your ticket is {progress.ticket_no}.</Note>}
      {said && (said.bad ? <Note tone="bad">{said.text}</Note> : <p role="status" className="text-center text-sm text-pf-muted">{said.text}</p>)}
      {state === "checking" && progress?.can_check && (
        <Button busy={busy} onClick={check}>
          Check now
        </Button>
      )}
      {state === "refunded" && again && <ButtonLink href={again}>Buy it again</ButtonLink>}
      {state === "delivered" && (
        <ButtonLink href="/user/transactions" onClick={onClose}>
          Open my transactions for the receipt
        </ButtonLink>
      )}
      <Button look="line" onClick={onReport}>
        Report a problem
      </Button>
      {state !== "delivered" && (
        <Button look="plain" onClick={onReceipt}>
          Get receipt
        </Button>
      )}
    </div>
  );
};
