"use client";

import { Button, Card, CardHead, digits, Field, money, Note, QuickAmounts } from "@/components/calm/ui";
import { UserProfile } from "@/types/auth";
import { api, errorText } from "@/utils/refills";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { usePaystackPayment } from "react-paystack";
import { toast } from "sonner";

/**
 * Pay into the wallet with a bank card. Shown only when the admin has turned Paystack on and saved its live key.
 * The order is written down on the backend first: Paystack's message to the backend, not this page, adds the money.
 */
export const CardPayment = ({ user }: { user: UserProfile }) => {
  const payment = user.payment as unknown as Record<string, string | undefined>;
  const key = payment?.fund_paystack_details?.trim() ?? "";
  if (payment?.fund_paystack !== "1" || !key.startsWith("pk_live_") || !user.user?.email) return null;
  return <PayWithCard publicKey={key} email={user.user.email} charge={Number(payment.funding_charges) || 0} min={Number(payment.min_funding) || 100} max={Number(payment.max_funding) || Infinity} />;
};

const PayWithCard = ({ publicKey, email, charge, min, max }: { publicKey: string; email: string; charge: number; min: number; max: number }) => {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const open = usePaystackPayment({ publicKey });
  const naira = Number(amount) || 0;
  const fee = charge > 0 ? charge : 0;

  const start = async () => {
    if (naira < min) return setProblem(`The smallest amount is ${money(min)}`);
    if (naira > max) return setProblem(`The largest amount is ${money(max)}`);
    setProblem("");
    setBusy(true);
    const reference = `PFW${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;
    try {
      await api("post", "fundwallet", { amount: naira, medium: "Paystack", ref: reference });
      open({
        config: { reference, email, amount: naira * 100, currency: "NGN" },
        onSuccess: () => {
          setAmount("");
          toast.success("Payment received. Your wallet fills in a moment.");
          // The money lands when Paystack tells the backend, usually within seconds
          [3000, 10000].forEach((wait) => setTimeout(() => queryClient.invalidateQueries(), wait));
        },
      });
    } catch (e) {
      setProblem(errorText(e));
    }
    setBusy(false);
  };

  return (
    <Card className="flex flex-col gap-4">
      <CardHead title="Pay with card" />
      <Field label="Amount" naira placeholder="0" value={amount} onChange={(e) => setAmount(digits(e.target.value, 7))} error={problem || undefined} />
      <QuickAmounts amounts={[1000, 2000, 5000, 10000, 20000, 50000]} value={amount} onPick={(n) => setAmount(String(n))} />
      {fee > 0 && <Note>{money(fee)} charge. {naira > fee ? `You get ${money(naira - fee)} in your wallet.` : ""}</Note>}
      <Button onClick={start} busy={busy}>
        Continue to card
      </Button>
    </Card>
  );
};
