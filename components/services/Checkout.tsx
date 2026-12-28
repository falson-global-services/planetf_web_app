"use client";

import { BigCode, Button, buttonClass, KeyValue, KeyValues, money, Note } from "@/components/calm/ui";
import { ReceiptDialog } from "@/components/Transactions/ReceiptDialog";
import { useUser } from "@/hooks/auth/useUser";
import { useHistory } from "@/hooks/queries/usePeople";
import { Transactions } from "@/types/transaction";
import { cleanToken, pay, PayError, PayReply } from "@/utils/purchase";
import { shortDate, stillPending } from "@/utils/transactions";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { Check, CircleAlert, Clock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useId, useRef, useState } from "react";
import { Sheet } from "./ServiceDialog";

/** Everything needed to show, send and finish one order. */
export interface Order {
  path: string;
  body: object;
  amount: number;
  rows: KeyValue[];
  /** "Pay ₦950.00" unless this says otherwise */
  button?: string;
  amountLabel?: string;
  /** the wallet that pays, as shown to the customer. The balance line is for the main wallet only. */
  payWith?: string;
  /** what the backend calls the order number; null when it doesn't take one */
  refField?: "ref" | "reference" | null;
  headers?: Record<string, string>;
  /** once: something nobody buys twice, so there is no "Buy again" */
  done: { title: string; note?: React.ReactNode; hideReply?: boolean; once?: boolean };
  /** runs once the order is accepted; return false when it leaves this page itself */
  onPaid?: (reply: PayReply) => void | false;
  /** the same, for an order that was charged but is still pending */
  onPending?: (reply: PayReply) => void | false;
}

/** Four boxes on screen, one real input underneath, so paste and phone keyboards work. */
export const PinBoxes = ({ value, onChange, error, label = "Enter your 4-digit PIN" }: { value: string; onChange: (pin: string) => void; error?: boolean; label?: string }) => {
  const id = useId();
  return (
    <div className="flex flex-col items-center gap-3">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="group relative flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className={clsx(
              "grid h-[52px] w-12 place-items-center rounded-[14px] border bg-white",
              error ? "border-pf-bad" : "border-pf-field",
              i === Math.min(value.length, 3) && "group-focus-within:border-primary group-focus-within:ring-[3px] group-focus-within:ring-primary/15"
            )}
          >
            {i < value.length && <span className="h-2.5 w-2.5 rounded-full bg-pf-ink" />}
          </span>
        ))}
        <input
          id={id}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={value}
          aria-invalid={error}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
          className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0"
        />
      </div>
    </div>
  );
};

type Props = {
  order: Order;
  step?: number;
  steps?: number;
  onBack: () => void;
  /** starts the same service from the beginning */
  onAgain: () => void;
};

export const Checkout = ({ order, step, steps, onBack, onAgain }: Props) => {
  const { data: user } = useUser();
  const queryClient = useQueryClient();
  const [pin, setPin] = useState("");
  const [problem, setProblem] = useState<PayError | null>(null);
  const [busy, setBusy] = useState(false);
  const [another, setAnother] = useState(false);
  const [reply, setReply] = useState<(PayReply & { sent: string }) | null>(null);
  // The same number is sent again after a lost connection, so the backend can refuse a second charge
  const reference = useRef(String(Date.now()));

  const needsPin = user?.user?.pin_enabled == 1;
  const balance = Number(user?.balances?.wallet ?? 0);
  const refField = order.refField === undefined ? "ref" : order.refField;
  const { data: history } = useHistory();
  const number = (order.body as { number?: string }).number;
  // After a lost connection "Try again" is safe (same order number), so there is nothing to warn about
  const waiting = number && problem?.kind !== "unsure" ? stillPending(history, number, order.amount) : undefined;
  const blocked = (needsPin && pin.length < 4) || (!!waiting && !another);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || blocked) return;
    setBusy(true);
    setProblem(null);
    const retry = problem?.kind === "unsure" && !!refField;
    const sent = reference.current;
    try {
      const answer = await pay(
        order.path,
        { ...order.body, ...(refField && { [refField]: refField === "ref" ? Number(sent) : `REF-${sent}` }), ...(needsPin && { pin }) },
        { retry, headers: order.headers }
      );
      queryClient.invalidateQueries();
      if ((answer.pending ? order.onPending : order.onPaid)?.(answer) === false) return;
      setReply({ ...answer, sent });
    } catch (e) {
      const error = e instanceof PayError ? e : new PayError("failed", "Something went wrong. Please try again.");
      if (error.kind !== "unsure") reference.current = String(Date.now());
      if (error.kind === "pin") setPin("");
      setProblem(error);
    }
    setBusy(false);
  };

  if (reply?.pending) return <Pending order={order} message={reply.message} />;
  if (reply) return <Done order={order} reply={reply} onAgain={onAgain} />;

  const button = order.button ?? `Pay ${money(order.amount)}`;
  return (
    <form onSubmit={send} className="contents">
      <Sheet
        title="Confirm and pay"
        step={step}
        steps={steps}
        onBack={busy ? undefined : onBack}
        footer={
          <Button type="submit" busy={busy} disabled={blocked} className="w-full">
            {problem?.kind === "unsure" ? "Try again" : button}
          </Button>
        }
      >
        <div className="text-center">
          <span className="block text-sm text-pf-muted">{order.amountLabel ?? "You pay"}</span>
          <span className="block break-words text-[32px] font-bold leading-10 tabular-nums">{money(order.amount)}</span>
        </div>
        {waiting && (
          <div className="flex flex-col gap-1 rounded-[14px] bg-[#FFF8E6] px-3.5 pb-1 pt-3">
            <p className="flex gap-2.5 text-sm text-pf-wait">
              <Clock size={18} className="mt-px shrink-0" aria-hidden="true" />
              <span>
                <b className="block font-semibold">You already have an order like this pending</b>
                {money(waiting.amount)} for {number}, {shortDate(waiting.created_at)}. We are still checking it with the network. If you pay again, you may be charged twice.
              </span>
            </p>
            <Link href="/user/transactions" className="ml-7 inline-flex min-h-[44px] items-center self-start text-sm font-semibold text-primary underline underline-offset-4">
              Open my history
            </Link>
            <label className="-mx-3.5 flex min-h-[48px] cursor-pointer items-center gap-2.5 border-t border-[#F0E2B8] px-3.5 text-sm">
              <input type="checkbox" checked={another} onChange={(e) => setAnother(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
              I want to buy another one
            </label>
          </div>
        )}
        <KeyValues
          className="rounded-[14px] bg-pf-soft px-3.5"
          rows={[
            ...order.rows,
            ["Pay with", order.payWith],
            ["Balance after", order.payWith === "Main wallet" && balance >= order.amount && money(balance - order.amount)],
          ]}
        />
        {problem && problem.kind !== "pin" && (
          <div className="flex flex-col gap-1">
            <Note icon={CircleAlert} tone={problem.kind === "unsure" ? "wait" : "bad"}>
              {problem.message}
            </Note>
            {problem.kind === "unsure" && (
              <Link href="/user/transactions" className="inline-flex min-h-[44px] items-center self-center text-sm font-semibold text-primary underline underline-offset-4">
                Open my history
              </Link>
            )}
          </div>
        )}
        {needsPin ? (
          <div className="flex flex-col items-center gap-1 pt-1">
            <PinBoxes value={pin} onChange={setPin} error={problem?.kind === "pin"} />
            {problem?.kind === "pin" && (
              <p role="alert" className="mt-1.5 text-center text-sm text-pf-bad">
                {problem.message}
              </p>
            )}
            <Link href="/user/settings/reset-transaction-pin" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-primary hover:underline">
              Forgot PIN?
            </Link>
          </div>
        ) : (
          <Note>
            Anyone holding your phone can pay without a PIN. You can{" "}
            <Link href="/user/settings" className="font-semibold text-primary underline underline-offset-2">
              turn one on in Settings
            </Link>
            .
          </Note>
        )}
      </Sheet>
    </form>
  );
};

/** Charged, but the network has not confirmed it. No "Buy again" here: that is how people pay twice. */
const Pending = ({ order, message }: { order: Order; message?: string }) => (
  <Sheet
    title="Order pending"
    footer={
      <div className="grid grid-cols-2 gap-2.5">
        <Link href="/user" className={buttonClass("line")}>
          Back to home
        </Link>
        <Link href="/user/transactions" className={buttonClass()}>
          My history
        </Link>
      </div>
    }
  >
    <div role="status" className="flex flex-col items-center gap-2 pt-2 text-center">
      <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-full bg-[#FFF4D6] text-pf-wait">
        <Clock size={30} strokeWidth={2} />
      </span>
      <p className="mt-2 text-xl font-semibold leading-7">Your order is pending</p>
      <p className="max-w-md text-sm text-pf-muted [overflow-wrap:anywhere]">{message?.replace(/^your order is pending and we/i, "We").replace(/^your order is pending\.\s*/i, "")}</p>
    </div>
    <KeyValues className="rounded-[14px] bg-pf-soft px-3.5" rows={[...order.rows, ["Amount", money(order.amount)], ["Status", "Pending"]]} />
  </Sheet>
);

/** What the backend says while the network is still working on it. */
const STILL_GOING = /progress|pending|submitted|soon|processing/i;

const Done = ({ order, reply, onAgain }: { order: Order; reply: PayReply & { sent: string }; onAgain: () => void }) => {
  const router = useRouter();
  const { data: history, isFetching } = useHistory();
  const [receipt, setReceipt] = useState<Transactions | null>(null);
  const mine = history?.find((t) => [String(reply.ref ?? ""), reply.sent].includes(String((t as { ref?: string | number }).ref ?? "-"))) as (Transactions & { token?: string }) | undefined;
  const token = cleanToken(reply.token) || cleanToken(mine?.token);
  const waiting = STILL_GOING.test(reply.message ?? "") || STILL_GOING.test(mine?.status ?? "");
  const Icon = waiting ? Clock : Check;

  return (
    <Sheet
      title="Done"
      footer={
        <Button className="w-full" onClick={() => router.push("/user", { scroll: false })}>
          Back to home
        </Button>
      }
    >
      <div role="status" className="flex flex-col items-center gap-2 pt-2 text-center">
        <span aria-hidden="true" className={clsx("grid h-16 w-16 place-items-center rounded-full", waiting ? "bg-[#FFF4D6] text-pf-wait" : "bg-[#E6F2EC] text-pf-good")}>
          <Icon size={30} strokeWidth={2} />
        </span>
        <p className="mt-2 text-xl font-semibold leading-7 [overflow-wrap:anywhere]">{order.done.title}</p>
        {!order.done.hideReply && reply.message && <p className="max-w-md text-sm text-pf-muted [overflow-wrap:anywhere]">{reply.message}</p>}
      </div>
      {token && <BigCode label="Token" value={token} />}
      {order.done.note}
      <div className={clsx("grid gap-2.5", !order.done.once && "grid-cols-2")}>
        {mine || isFetching ? (
          <Button look="line" busy={!mine} onClick={() => setReceipt(mine!)}>
            Receipt
          </Button>
        ) : (
          <Link href="/user/transactions" className={buttonClass("line")}>
            My history
          </Link>
        )}
        {!order.done.once && (
          <Button look="line" onClick={onAgain}>
            Buy again
          </Button>
        )}
      </div>
      <ReceiptDialog transaction={receipt} onClose={() => setReceipt(null)} />
    </Sheet>
  );
};

