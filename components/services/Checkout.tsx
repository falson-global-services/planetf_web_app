"use client";

import { BigCode, Button, buttonClass, KeyValue, KeyValues, money, Note } from "@/components/calm/ui";
import { ReceiptDialog } from "@/components/Transactions/ReceiptDialog";
import { useUser } from "@/hooks/auth/useUser";
import { useHistory } from "@/hooks/queries/usePeople";
import { Transactions } from "@/types/transaction";
import { cleanToken, pay, PayError, PayReply } from "@/utils/purchase";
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
  done: { title: string; note?: React.ReactNode; hideReply?: boolean };
  /** runs once the order is accepted; return false when it leaves this page itself */
  onPaid?: (reply: PayReply) => void | false;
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
  const [reply, setReply] = useState<(PayReply & { sent: string }) | null>(null);
  // The same number is sent again after a lost connection, so the backend can refuse a second charge
  const reference = useRef(String(Date.now()));

  const needsPin = user?.user?.pin_enabled == 1;
  const balance = Number(user?.balances?.wallet ?? 0);
  const refField = order.refField === undefined ? "ref" : order.refField;

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || (needsPin && pin.length < 4)) return;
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
      if (order.onPaid?.(answer) === false) return;
      setReply({ ...answer, sent });
    } catch (e) {
      const error = e instanceof PayError ? e : new PayError("failed", "Something went wrong. Please try again.");
      if (error.kind !== "unsure") reference.current = String(Date.now());
      if (error.kind === "pin") setPin("");
      setProblem(error);
    }
    setBusy(false);
  };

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
          <Button type="submit" busy={busy} disabled={needsPin && pin.length < 4} className="w-full">
            {problem?.kind === "unsure" ? "Try again" : button}
          </Button>
        }
      >
        <div className="text-center">
          <span className="block text-sm text-pf-muted">{order.amountLabel ?? "You pay"}</span>
          <span className="block break-words text-[32px] font-bold leading-10 tabular-nums">{money(order.amount)}</span>
        </div>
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
      <div className="grid grid-cols-2 gap-2.5">
        {mine || isFetching ? (
          <Button look="line" busy={!mine} onClick={() => setReceipt(mine!)}>
            Receipt
          </Button>
        ) : (
          <Link href="/user/transactions" className={buttonClass("line")}>
            My history
          </Link>
        )}
        <Button look="line" onClick={onAgain}>
          Buy again
        </Button>
      </div>
      <ReceiptDialog transaction={receipt} onClose={() => setReceipt(null)} />
    </Sheet>
  );
};

