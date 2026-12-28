"use client";

import { Button, buttonClass, copyText, KeyValues, money, Note, Skeleton } from "@/components/calm/ui";
import { Flag } from "@/components/esim/Flag";
import { Sheet } from "@/components/services/ServiceDialog";
import { useNumber } from "@/hooks/queries/useNumbers";
import { clock, MyNumber, nicePhone, numberPlace } from "@/utils/numbers";
import { api, errorText } from "@/utils/refills";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CircleAlert, Clock, Copy, LucideIcon, RotateCcw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Counts down between two answers from the server, which decides when the time is really over. */
const useSecondsLeft = (seconds: number, since: number) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, Math.round(seconds - Math.max(0, now - since) / 1000));
};

const Big = ({ label, value, copy, spaced }: { label: string; value: string; copy: string; spaced?: boolean }) => (
  <div className="flex flex-col items-center gap-1 rounded-[14px] bg-pf-soft px-3 pb-3.5 pt-4 text-center">
    <span className="text-sm text-pf-muted">{label}</span>
    <span className={`font-bold tabular-nums [overflow-wrap:anywhere] ${spaced ? "text-[34px] leading-[44px] tracking-[0.08em]" : "text-[25px] leading-9 min-[380px]:text-[28px]"}`}>{value}</span>
    <Button look="line" size="sm" className="mt-1.5 bg-white" onClick={() => copyText(copy, `${label} copied`)}>
      <Copy size={17} aria-hidden="true" />
      Copy
    </Button>
  </div>
);

const State = ({ icon: Icon, tone, title, children }: { icon: LucideIcon; tone: "good" | "wait"; title: string; children: React.ReactNode }) => (
  <div role="status" className="flex flex-col items-center gap-2 pt-2 text-center">
    <span aria-hidden="true" className={`grid h-16 w-16 place-items-center rounded-full ${tone === "good" ? "bg-[#E6F2EC] text-pf-good" : "bg-[#FFF4D6] text-pf-wait"}`}>
      <Icon size={30} strokeWidth={2} />
    </span>
    <p className="mt-2 text-xl font-semibold leading-7">{title}</p>
    <p className="max-w-[40ch] text-sm text-pf-muted">{children}</p>
  </div>
);

const Waiting = ({ number, since, footer }: { number: MyNumber; since: number; footer: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const left = useSecondsLeft(number.seconds_left, since);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const cancel = async () => {
    setBusy(true);
    setProblem("");
    try {
      queryClient.setQueryData(["number", number.id], await api<MyNumber>("post", `virtual-numbers/${number.id}/cancel`));
      queryClient.invalidateQueries({ queryKey: ["numbers"] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    } catch (e) {
      setProblem(errorText(e));
      setAsking(false);
    }
    setBusy(false);
  };

  return (
    <Sheet title={`Your ${number.service} number`} footer={footer}>
      <Big label="Number" value={nicePhone(number.phone ?? "")} copy={number.phone ?? ""} />
      <div className="flex items-center gap-3 rounded-[14px] border border-pf-line px-3.5 py-3">
        <Clock size={20} className="shrink-0 text-pf-wait" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span role="status" className="block font-semibold">
            Waiting for your code
          </span>
          <span className="block text-[13px] leading-[19px] text-pf-muted">It shows here by itself</span>
        </span>
        <span role="timer" aria-label="Time left" className="shrink-0 text-lg font-semibold tabular-nums">
          {clock(left)}
        </span>
      </div>
      <ol className="flex flex-col gap-2.5 text-sm">
        {[`Enter this number in ${number.service}. Choose ${numberPlace(number)} as the country.`, "Ask for the code by SMS, not by a call.", "Come back here to copy the code."].map((text, i) => (
          <li key={text} className="flex gap-3">
            <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pf-tint text-[13px] font-semibold text-primary">
              {i + 1}
            </span>
            <span className="min-w-0 pt-px">{text}</span>
          </li>
        ))}
      </ol>
      {problem && (
        <Note icon={CircleAlert} tone="bad">
          {problem}
        </Note>
      )}
      {asking ? (
        <div className="flex flex-col gap-3 rounded-[14px] border border-pf-field px-3.5 py-3.5">
          <p className="text-sm">
            <b className="block font-semibold">Cancel this number?</b>
            Only do this if you have not asked {number.service} for a code. {money(number.price)} returns to your wallet once the cancellation is confirmed.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button look="line" size="sm" disabled={busy} onClick={() => setAsking(false)}>
              Keep it
            </Button>
            <Button size="sm" busy={busy} onClick={cancel}>
              Yes, cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button look="plain" size="sm" className="self-center" onClick={() => setAsking(true)}>
          Cancel this number
        </Button>
      )}
      <Note>You can close this page. We will notify you when the code arrives. If none comes, we refund you after we confirm it.</Note>
    </Sheet>
  );
};

/** One number from "paid" to its code, or to the refund. */
export const NumberLive = ({ id, onClose }: { id: number; onClose?: () => void }) => {
  const { data: number, dataUpdatedAt, isError, error, refetch } = useNumber(id);
  const queryClient = useQueryClient();
  const status = number?.status;
  // The list, the balance and the history follow when this number moves on
  useEffect(() => {
    if (status === "received" || status === "refunded") {
      for (const queryKey of [["numbers"], ["currentUser"], ["transactions"]]) queryClient.invalidateQueries({ queryKey });
    }
  }, [status, queryClient]);

  const done = onClose ? (
    <Button className="w-full" onClick={onClose}>
      Done
    </Button>
  ) : (
    <Link href="/user/virtual-numbers" className={`${buttonClass()} w-full`}>
      {status === "received" || status === "refunded" ? "Done" : "My numbers"}
    </Link>
  );

  if (!number) {
    return (
      <Sheet title="Your number" footer={done}>
        {isError ? (
          <div role="alert" className="text-pf-muted">
            <p>{errorText(error)}</p>
            <button type="button" onClick={() => refetch()} className="min-h-[44px] font-semibold text-primary underline underline-offset-4">
              Try again
            </button>
          </div>
        ) : (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-16" />
          </>
        )}
      </Sheet>
    );
  }

  if (number.status === "waiting" && number.phone) return <Waiting number={number} since={dataUpdatedAt} footer={done} />;

  const about = (
    <div className="flex items-center gap-3">
      <Flag code={number.country} size={26} />
      <span className="min-w-0 flex-1">
        <span className="block break-words font-semibold">{number.service}</span>
        <span className="block text-[13px] leading-[19px] text-pf-muted">{number.phone ? nicePhone(number.phone) : numberPlace(number)}</span>
      </span>
    </div>
  );

  if (number.status === "received") {
    return (
      <Sheet title="Your code is here" footer={done}>
        {about}
        {number.code || number.message ? (
          <>
            {number.code && <Big label="Code" value={number.code} copy={number.code.replace(/\D/g, "") || number.code} spaced />}
            {number.message && (
              <div className="rounded-[14px] border border-pf-line px-3.5 py-3">
                <span className="block text-[13px] leading-[19px] text-pf-muted">Full message</span>
                <span className="block text-sm [overflow-wrap:anywhere]">{number.message}</span>
              </div>
            )}
            <Note icon={ShieldCheck}>Don&apos;t share this code. We remove it after 24 hours.</Note>
          </>
        ) : (
          <Note>We removed this code after 24 hours, to keep your account safe.</Note>
        )}
        <Note icon={CircleAlert} tone="wait">
          This number is not yours to keep. In {number.service}, add your own email or another way to log in, and turn on two-step verification.
        </Note>
      </Sheet>
    );
  }

  return (
    <Sheet title="Your number" footer={done}>
      {number.status === "refunded" ? (
        <State icon={RotateCcw} tone="good" title="Your money is back">
          No code came, so {money(number.price)} is back in your main wallet.
        </State>
      ) : number.status === "checking" ? (
        <State icon={Clock} tone="wait" title="We are checking your refund">
          No code has come. We are confirming it, and will notify you when your money is back. Please don&apos;t enter this number anywhere now.
        </State>
      ) : (
        <State icon={Clock} tone="wait" title="Getting your number">
          Your payment went through. The number shows here by itself. Please don&apos;t pay again.
        </State>
      )}
      <KeyValues className="rounded-[14px] bg-pf-soft px-3.5" rows={[["For", number.service], ["Country", numberPlace(number)], ["Number", number.phone && nicePhone(number.phone)], ["You paid", money(number.price)], ["Order", number.ref]]} />
      {number.status !== "refunded" && (
        <Link href="/user/help" className="inline-flex min-h-[44px] items-center self-center rounded-lg px-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Taking too long? Get help
        </Link>
      )}
    </Sheet>
  );
};

export const NumberStatus = ({ number }: { number: MyNumber }) => {
  const [text, colour] = {
    preparing: ["Getting ready", "text-pf-wait"],
    waiting: ["Waiting for code", "text-pf-wait"],
    received: ["Code received", "text-pf-good"],
    checking: ["Checking refund", "text-pf-wait"],
    refunded: ["Refunded", "text-pf-muted"],
  }[number.status] ?? [number.status, "text-pf-muted"];
  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-[13px] font-medium ${colour}`}>
      {number.status === "received" ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-current" />}
      {text}
    </span>
  );
};
