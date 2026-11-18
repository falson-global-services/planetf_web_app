"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import clsx from "clsx";

import { AirtimeTransaction } from "@/components/Transactions/AirtimeTransactions";
import { StepCard } from "@/components/bills/StepCard";
import { NetworkTiles } from "@/components/bills/NetworkTiles";
import { AmountInput } from "@/components/bills/AmountInput";
import { RecipientInput } from "@/components/bills/RecipientInput";
import { NumberDisclaimer } from "@/components/bills/NumberDisclaimer";
import { OrderSummary } from "@/components/bills/OrderSummary";
import { ConfirmPurchaseModal } from "@/components/bills/ConfirmPurchaseModal";
import { BillsPageHeader } from "@/components/bills/BillsPageHeader";
import { billsFont } from "@/components/bills/font";

import { BuyAirtimeFormValues, buyAirtimeSchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useBuyAirtime } from "@/hooks/billsPayments/useBuyAirtime";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import { AirtimeNetwork, useAirtimeNetworks } from "@/hooks/queries/useAirtimeNetworks";
import { getNetworkImage } from "@/utils/data/networks";
import { formatAmount } from "@/utils/formatNumber";

const QUICK_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];
const PHONE_PATTERN = /^0[0-9]{10}$/;

const networkLabel = (n: AirtimeNetwork) => n.network.toUpperCase();
const cashbackRate = (n: AirtimeNetwork | null) =>
  n ? parseFloat(String(n.discount).replace("%", "")) || 0 : 0;

export const BuyAirtimeForm = () => {
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: buyAirtime, isPending } = useBuyAirtime();
  const { data: networks = [], isLoading: networksLoading } = useAirtimeNetworks();

  const form = useForm<BuyAirtimeFormValues>({
    defaultValues: {
      provider: "",
      payment: "",
      promo: "0",
      ref: "",
      number: "",
      amount: undefined,
      discount: "",
      pin: undefined,
    },
    mode: "all",
    resolver: yupResolver(buyAirtimeSchema),
    context: { wallet: user?.balances?.wallet },
  });
  const {
    formState: { errors },
    register,
    setValue,
    getValues,
    watch,
  } = form;

  const [network, setNetwork] = useState<AirtimeNetwork | null>(null);
  const [isMulti, setIsMulti] = useState(false);
  const [numbers, setNumbers] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmedNumber, setConfirmedNumber] = useState("");

  const submit = usePurchaseFlow<any>(buyAirtime, {
    onDone: () => setConfirmOpen(false),
  });

  // ----- derived values ----------------------------------------------------
  const amountValue = watch("amount");
  const numberValue = watch("number");
  const amount = Number(amountValue) || 0;

  const amountReady = amount > 0 && !errors.amount;
  const singleReady = PHONE_PATTERN.test(numberValue ?? "") && !errors.number;
  const recipientsReady = isMulti ? numbers.length > 0 : singleReady;
  const recipientCount = isMulti ? numbers.length : singleReady ? 1 : 0;

  const total = amount * Math.max(recipientCount, 1);
  const cashback = (cashbackRate(network) / 100) * total;
  const overBalance = errors.amount?.type === "max-balance";

  const blockedReason = !network
    ? "Choose a network to continue"
    : !amountReady
      ? overBalance
        ? "Fund your wallet to continue"
        : "Enter a valid amount"
      : !recipientsReady
        ? isMulti
          ? "Add at least one phone number"
          : "Enter a valid phone number"
        : null;

  const recipients = isMulti ? numbers : confirmedNumber ? [confirmedNumber] : [];

  const tiles = useMemo(
    () =>
      networks.map((n) => {
        const rate = cashbackRate(n);
        return {
          id: String(n.network),
          label: networkLabel(n),
          image: getNetworkImage(networkLabel(n)),
          badge: rate > 0 ? `${rate}% cashback` : undefined,
        };
      }),
    [networks],
  );

  // ----- handlers ----------------------------------------------------------
  const handleSelectNetwork = (id: string) => {
    const selected = networks.find((n) => String(n.network) === id);
    if (!selected) return;
    setNetwork(selected);
    setValue("provider", selected.network);
  };

  const handleQuickPick = (value: number) =>
    setValue("amount", String(value) as unknown as number, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

  const handleProceed = () => {
    if (blockedReason) return;
    setConfirmedNumber(getValues().number);
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    const values = getValues();
    submit({
      ...values,
      // per-number amount; the API distributes it to each recipient
      amount: values.amount,
      number: isMulti ? numbers.join(",") : values.number,
      provider: values.provider?.toUpperCase() || "",
    });
  };

  // ----- render ------------------------------------------------------------
  if (userLoading) {
    return (
      <div className={clsx(billsFont.className, "mx-auto w-full max-w-6xl")} aria-busy="true">
        <div className="mb-6 h-12 w-64 rounded-xl bg-white motion-safe:animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-96 rounded-2xl bg-white motion-safe:animate-pulse" />
          <div className="h-96 rounded-2xl bg-white motion-safe:animate-pulse" />
        </div>
      </div>
    );
  }

  const networkLogo = network ? getNetworkImage(networkLabel(network)) : null;
  const networkCell = network ? (
    <span className="inline-flex items-center gap-2">
      {networkLogo && <Image src={networkLogo} alt="" width={20} height={20} className="rounded-full" />}
      {networkLabel(network)}
    </span>
  ) : (
    "—"
  );

  return (
    <div className={clsx(billsFont.className, "w-full")}>
      <div className="mx-auto w-full max-w-6xl">
        <BillsPageHeader
          title="Buy airtime"
          subtitle="Instant airtime top-up with cashback on every network."
          balance={user?.balances?.wallet}
        />

        <form
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="flex flex-col gap-5">
            <StepCard step={1} title="Choose a network" hint="Cashback rates are shown on each network." done={!!network}>
              {networksLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-busy="true">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="h-[88px] rounded-xl bg-slate-100 motion-safe:animate-pulse" />
                  ))}
                </div>
              ) : (
                <NetworkTiles
                  name="airtime-network"
                  ariaLabel="Network provider"
                  items={tiles}
                  value={network ? String(network.network) : null}
                  onChange={handleSelectNetwork}
                />
              )}
            </StepCard>

            <StepCard step={2} title="How much?" hint="Pick a quick amount or type your own." done={amountReady}>
              <AmountInput
                register={register("amount")}
                error={errors.amount}
                value={amountValue}
                quickAmounts={QUICK_AMOUNTS}
                onQuickPick={handleQuickPick}
              />
            </StepCard>

            <StepCard step={3} title="Who is it for?" hint="Send to one number or many at once." done={recipientsReady}>
              <RecipientInput
                isMulti={isMulti}
                onModeChange={setIsMulti}
                register={register("number")}
                singleError={errors.number}
                numbers={numbers}
                onNumbersChange={setNumbers}
              />
              <NumberDisclaimer />
            </StepCard>
          </div>

          <OrderSummary
            rows={[
              { label: "Network", value: networkCell },
              { label: "Amount", value: amount > 0 ? `₦${formatAmount(amount)}` : "—" },
              { label: "Recipients", value: recipientCount || "—" },
              { label: "Cashback", value: network && amount > 0 ? `₦${formatAmount(cashback)}` : "—" },
              { label: "Pay with", value: "Main wallet" },
            ]}
            total={`₦${formatAmount(total)}`}
            totalNote={recipientCount > 1 ? `₦${formatAmount(amount)} × ${recipientCount} numbers` : undefined}
            insufficientBalance={overBalance}
            blockedReason={blockedReason}
            onProceed={handleProceed}
          />
        </form>

        <section className="mt-12" aria-label="Recent airtime purchases">
          <AirtimeTransaction />
        </section>
      </div>

      <ConfirmPurchaseModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        header={
          <>
            {networkLogo && <Image src={networkLogo} alt="" width={44} height={44} className="rounded-full" />}
            <div className="min-w-0">
              <p className="text-sm text-slate-500">Airtime top-up</p>
              <p className="truncate font-semibold text-slate-900">{network ? networkLabel(network) : ""}</p>
            </div>
          </>
        }
        rows={[
          { label: "Recipients", value: recipients.join(", ") },
          ...(recipients.length > 1 ? [{ label: "Amount each", value: `₦${formatAmount(amount)}` }] : []),
          { label: "Cashback", value: `₦${formatAmount(cashback)}` },
          { label: "Pay with", value: "Main wallet" },
        ]}
        total={`₦${formatAmount(amount * Math.max(recipients.length, 1))}`}
        confirmLabel="Buy airtime"
        isSubmitting={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
