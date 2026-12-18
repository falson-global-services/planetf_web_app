"use client";

import { Button, digits, Field, LoadFailed, Logo, money, QuickAmounts, Segments, Select, Skeleton, Verified } from "@/components/calm/ui";
import { useElectricityProviders } from "@/hooks/queries/useElectricityProviders";
import { useHistory } from "@/hooks/queries/usePeople";
import { useCustomerCheck } from "@/hooks/useCustomerCheck";
import { UserProfile } from "@/types/auth";
import { normalisePhone } from "@/utils/refills";
import { usedBefore } from "@/utils/transactions";
import { useState } from "react";
import { Checkout, Order } from "./Checkout";
import { ForCard, isPhone, PhoneField, SavedStrip } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

type MeterType = "PREPAID" | "POSTPAID";

export const ElectricityService = ({ user }: { user: UserProfile }) => {
  const { data: companies, isPending, isError, refetch } = useElectricityProviders();
  const { data: history } = useHistory();
  const [type, setType] = useState<MeterType>("PREPAID");
  const [provider, setProvider] = useState("");
  const [meter, setMeter] = useState("");
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState(normalisePhone(user.user?.phoneno ?? ""));
  const [onAmount, setOnAmount] = useState(false);
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const { customer, checking, error } = useCustomerCheck(provider && meter.length >= 6 ? { provider, number: meter, service: "electricity", type } : null);

  const company = companies?.find((c) => c.code === provider);
  // "IKEDC - Ikeja Electric" reads better as "Ikeja Electric"
  const nameOf = (name: string) => name.split(" - ").slice(-1)[0].trim();
  const naira = Number(amount) || 0;
  const cashback = (naira * (parseFloat(company?.discount ?? "") || 0)) / 100;
  const kind = type === "PREPAID" ? "Prepaid" : "Postpaid";

  if (order) {
    return (
      <Checkout
        order={order}
        step={3}
        steps={3}
        onBack={() => setOrder(null)}
        onAgain={() => {
          setOrder(null);
          setAmount("");
          setTried(false);
          setOnAmount(false);
        }}
      />
    );
  }

  if (!onAmount || !customer || !company) {
    const before = usedBefore(history, /./)
      .flatMap((b) => {
        const code = companies?.find((c) => b.name.toUpperCase().split(/[^A-Z]+/).includes(c.code.toUpperCase().split(/[^A-Z]/)[0]))?.code;
        return code ? [{ key: b.number, label: b.number.slice(-4), number: b.number, company: code }] : [];
      })
      .slice(0, 6);
    return (
      <Sheet
        title="Which meter?"
        step={1}
        steps={3}
        footer={
          <Button className="w-full" disabled={!customer} busy={checking} onClick={() => setOnAmount(true)}>
            Continue
          </Button>
        }
      >
        <SavedStrip
          title="Meters used before"
          items={before}
          number={meter}
          onPick={(item) => {
            setMeter(item?.number ?? "");
            if (item?.company) setProvider(item.company);
          }}
        />
        <Segments<MeterType>
          label="Kind of meter"
          options={[
            { value: "PREPAID", label: "Prepaid" },
            { value: "POSTPAID", label: "Postpaid" },
          ]}
          value={type}
          onChange={setType}
        />
        {isPending ? (
          <Skeleton className="h-[78px]" />
        ) : isError ? (
          <LoadFailed what="The electricity companies" onRetry={() => refetch()} />
        ) : (
          <Select label="Electricity company" value={provider} onChange={(e) => setProvider(e.target.value)} before={provider ? <Logo name={provider} size={30} /> : undefined}>
            <option value="" disabled>
              Choose a company
            </option>
            {companies.map((c) => (
              <option key={c.code} value={c.code}>
                {nameOf(c.name)} ({c.code})
              </option>
            ))}
          </Select>
        )}
        <Field
          label={type === "PREPAID" ? "Meter number" : "Meter or account number"}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Type the number on the meter"
          value={meter}
          onChange={(e) => setMeter(digits(e.target.value, 16))}
          error={error}
          hint={meter && !provider ? "Choose the electricity company to check this number" : undefined}
        />
        {checking && <Skeleton className="h-[62px]" />}
        {customer && <Verified name={customer.customerName} detail={customer.customerAddress} />}
      </Sheet>
    );
  }

  const next = () => {
    setTried(true);
    if (!naira || !isPhone(phone)) return;
    setOrder({
      path: "/electricity",
      body: { provider, amount, payment: "wallet", promo: "0", number: meter, phone: normalisePhone(phone) },
      amount: naira,
      payWith: "Main wallet",
      rows: [
        ["Buying", `${nameOf(company.name)}, ${kind.toLowerCase()}`],
        ["Meter", meter],
        ["Name", customer.customerName],
        ["Address", customer.customerAddress],
        ["Phone", normalisePhone(phone)],
        ["Cashback", cashback > 0 && money(cashback)],
      ],
      done: { title: type === "PREPAID" ? `${money(naira)} of light for ${customer.customerName}` : `${money(naira)} paid for ${customer.customerName}` },
    });
  };

  return (
    <Sheet
      title="How much do you want?"
      step={2}
      steps={3}
      onBack={() => setOnAmount(false)}
      footer={<PayBar amount={naira} note={cashback > 0 ? `${money(cashback)} cashback` : undefined} button="Pay now" onClick={next} />}
    >
      <ForCard company={provider} title={customer.customerName} detail={`${kind}, ${meter}`} onChange={() => setOnAmount(false)} />
      <div className="flex flex-col gap-2.5">
        <Field label="Amount" naira placeholder="0" value={amount} onChange={(e) => setAmount(digits(e.target.value, 7))} error={tried && !naira ? "Enter an amount" : undefined} />
        <QuickAmounts amounts={[1000, 2000, 5000, 10000, 20000, 50000]} value={amount} onPick={(n) => setAmount(String(n))} />
      </div>
      <PhoneField label={type === "PREPAID" ? "Send the token to" : "Phone number"} value={phone} onChange={setPhone} error={tried && !isPhone(phone) ? "Enter the 11-digit phone number" : undefined} />
    </Sheet>
  );
};
