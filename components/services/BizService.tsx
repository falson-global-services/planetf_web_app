"use client";

import { Field, KeyValue, KeyValues, LoadFailed, money, Skeleton } from "@/components/calm/ui";
import { api } from "@/utils/refills";
import { PayReply } from "@/utils/purchase";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Checkout, Order } from "./Checkout";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

const label = (key: string) => {
  const words = key.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** The registry's answer, whatever it contains, as label and value lines. */
const linesOf = (data: unknown): KeyValue[] => {
  if (typeof data === "string") return data.trim() ? [["Result", data]] : [];
  const record = Array.isArray(data) ? data[0] : data;
  if (!record || typeof record !== "object") return [];
  return Object.entries(record).flatMap(([key, value]): KeyValue[] => {
    if (value === null || value === "" || /(^|_)id$/i.test(key)) return [];
    if (typeof value === "object") return linesOf(value);
    return [[label(key), String(value)]];
  });
};

export const BizService = () => {
  const { data: price, isPending, isError, refetch } = useQuery({ queryKey: ["biz-price"], queryFn: () => api<string>("get", "ninvalidation-price"), retry: 1, staleTime: 1000 * 60 * 5 });
  const [biz, setBiz] = useState("");
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [result, setResult] = useState<KeyValue[]>([]);
  const cost = Number(price ?? 0);

  if (order) {
    return (
      <Checkout
        order={{ ...order, done: { ...order.done, note: result.length ? <KeyValues rows={result} className="rounded-[14px] bg-pf-soft px-3.5" /> : undefined } }}
        step={2}
        steps={2}
        onBack={() => setOrder(null)}
        onAgain={() => {
          setOrder(null);
          setBiz("");
          setTried(false);
          setResult([]);
        }}
      />
    );
  }

  const next = () => {
    setTried(true);
    if (!biz.trim()) return;
    setOrder({
      path: "/bizverification",
      body: { biz: biz.trim() },
      amount: cost,
      payWith: "Main wallet",
      rows: [["Checking", biz.trim()]],
      done: { title: `Here is what we found for ${biz.trim()}` },
      onPaid: (reply: PayReply) => setResult(linesOf(reply.data)),
    });
  };

  return (
    <Sheet title="Check a business" step={1} steps={2} footer={<PayBar amount={cost} note="for each check" button="Check business" onClick={next} disabled={isPending || isError} />}>
      <p className="text-pf-muted">See if a business is registered before you pay them.</p>
      {isError && <LoadFailed what="The price" onRetry={() => refetch()} />}
      {isPending ? (
        <Skeleton className="h-[78px]" />
      ) : (
        <Field label="Business name" autoComplete="off" placeholder="5star inn company" value={biz} onChange={(e) => setBiz(e.target.value)} error={tried && !biz.trim() ? "Enter the name of the business" : undefined} />
      )}
    </Sheet>
  );
};
