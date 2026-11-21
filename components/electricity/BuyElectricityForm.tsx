"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, BadgeCheck } from "lucide-react";
import clsx from "clsx";

import { ElectricityTransaction } from "@/components/Transactions/ElectricityTransactions";
import { StepCard } from "@/components/bills/StepCard";
import { NetworkTiles } from "@/components/bills/NetworkTiles";
import { AmountInput } from "@/components/bills/AmountInput";
import { NumberDisclaimer } from "@/components/bills/NumberDisclaimer";
import { OrderSummary } from "@/components/bills/OrderSummary";
import { ConfirmPurchaseModal } from "@/components/bills/ConfirmPurchaseModal";
import { BillsPageHeader } from "@/components/bills/BillsPageHeader";
import { billsFont } from "@/components/bills/font";
import { Spinner } from "@/components/Spinner";

import { BuyElectricityFormValues, buyElectricitySchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useBuyElectricity } from "@/hooks/billsPayments/useBuyElectricity";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import { ElectricityProvider, useElectricityProviders } from "@/hooks/queries/useElectricityProviders";
import { useValidateCustomer } from "@/hooks/useValidateCustomer";
import { formatAmount } from "@/utils/formatNumber";

const QUICK_AMOUNTS = [1000, 2000, 3000, 5000, 10000, 20000];
const METER_TYPES = ["PREPAID", "POSTPAID"] as const;
type MeterType = (typeof METER_TYPES)[number];
const PHONE_PATTERN = /^0[0-9]{10}$/;

const fieldClass = (invalid: boolean) =>
  clsx(
    "h-14 w-full rounded-xl border bg-white px-4 text-base tabular-nums text-slate-900 outline-none transition placeholder:text-slate-400",
    "focus:border-primary focus:ring-2 focus:ring-primary/20",
    invalid ? "border-red-400" : "border-slate-300",
  );

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
      <AlertCircle size={14} aria-hidden="true" />
      {message}
    </p>
  ) : null;

export const BuyElectricityForm = () => {
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: buyElectricity, isPending } = useBuyElectricity();
  const { data: providers = [], isLoading: providersLoading, error: providersError } = useElectricityProviders();
  const validateMeter = useValidateCustomer();

  const form = useForm<BuyElectricityFormValues>({
    defaultValues: { provider: "", payment: "PREPAID", promo: "0", ref: "", number: "", amount: undefined, phone: "", pin: "" },
    mode: "all",
    resolver: yupResolver(buyElectricitySchema),
    context: { wallet: user?.balances?.wallet },
  });
  const {
    formState: { errors },
    register,
    setValue,
    getValues,
    watch,
  } = form;

  const [meterType, setMeterType] = useState<MeterType>("PREPAID");
  const [provider, setProvider] = useState<ElectricityProvider | null>(null);
  const [verified, setVerified] = useState<{
    key: string;
    customerName: string;
    customerAddress?: string;
  } | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const submit = usePurchaseFlow<any>(buyElectricity, { onDone: () => setConfirmOpen(false) });

  const meterValue = (watch("number") ?? "").trim();
  const amountValue = watch("amount");
  const phoneValue = watch("phone") ?? "";
  const amount = Number(amountValue) || 0;

  // a verification belongs to one disco + meter type + meter number; changing any of them voids it
  const verifyKey = `${provider?.code}|${meterType}|${meterValue}`;
  const isVerified = !!verified && verified.key === verifyKey;
  const meterReady = meterValue.length >= 6;

  const amountReady = amount > 0 && !errors.amount;
  const overBalance = errors.amount?.type === "max-balance";
  const phoneReady = PHONE_PATTERN.test(phoneValue) && !errors.phone;
  const cashback = provider ? ((parseFloat(provider.discount) || 0) / 100) * amount : 0;

  const blockedReason = !provider
    ? "Choose your electricity company"
    : !meterReady
      ? "Enter your meter number"
      : !isVerified
        ? "Verify the meter number"
        : !amountReady
          ? overBalance
            ? "Fund your wallet to continue"
            : "Enter a valid amount"
          : !phoneReady
            ? "Enter a valid phone number"
            : null;

  const tiles = useMemo(
    () => providers.map((p) => ({ id: p.code, label: p.name, image: null })),
    [providers],
  );

  const handleType = (type: MeterType) => {
    setMeterType(type);
    setValue("payment", type);
  };

  const handleProvider = (code: string) => {
    const selected = providers.find((p) => p.code === code);
    if (!selected) return;
    setProvider(selected);
    setValue("provider", selected.code);
    setVerifyError(null);
  };

  const handleQuickPick = (value: number) =>
    setValue("amount", String(value) as unknown as number, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

  const handleVerify = () => {
    if (!provider || !meterReady) return;
    setVerifyError(null);
    const key = verifyKey;
    validateMeter.mutate(
      { provider: provider.code, number: meterValue, service: "electricity", type: meterType },
      {
        onSuccess: (d) => setVerified({ key, customerName: d.customerName, customerAddress: d.customerAddress }),
        onError: (error) => {
          setVerified(null);
          setVerifyError(error.message);
        },
      },
    );
  };

  const handleConfirm = () => submit({ ...getValues() });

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

  return (
    <div className={clsx(billsFont.className, "w-full")}>
      <div className="mx-auto w-full max-w-6xl">
        <BillsPageHeader
          title="Electricity"
          subtitle="Buy prepaid tokens or pay postpaid bills with cashback."
          balance={user?.balances?.wallet}
        />

        <form
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="flex flex-col gap-5">
            <StepCard step={1} title="Meter type" done>
              <div role="radiogroup" aria-label="Meter type" className="grid grid-cols-2 gap-3">
                {METER_TYPES.map((type) => (
                  <label key={type} className="relative block">
                    <input
                      type="radio"
                      name="meter-type"
                      className="peer sr-only"
                      checked={meterType === type}
                      onChange={() => handleType(type)}
                    />
                    <span
                      className={clsx(
                        "flex min-h-[56px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800",
                        "transition duration-200 hover:border-slate-300",
                        "peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-1 peer-checked:ring-primary",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
                      )}
                    >
                      {type === "PREPAID" ? "Prepaid" : "Postpaid"}
                    </span>
                  </label>
                ))}
              </div>
            </StepCard>

            <StepCard step={2} title="Electricity company" done={!!provider}>
              {providersError ? (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {providersError.message || "Could not load providers. Please try again."}
                </p>
              ) : providersLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-busy="true">
                  {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="h-[88px] rounded-xl bg-slate-100 motion-safe:animate-pulse" />
                  ))}
                </div>
              ) : (
                <NetworkTiles
                  name="electricity-provider"
                  ariaLabel="Electricity company"
                  items={tiles}
                  value={provider?.code ?? null}
                  onChange={handleProvider}
                />
              )}
            </StepCard>

            <StepCard
              step={3}
              title="Meter number"
              hint="We'll confirm the account name and address before you pay."
              done={isVerified}
            >
              <label htmlFor="meter-number" className="mb-2 block text-sm font-medium text-slate-700">
                Meter number
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="meter-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Enter your meter number"
                  aria-invalid={!!errors.number}
                  aria-describedby={errors.number ? "meter-number-error" : undefined}
                  {...register("number")}
                  onKeyPress={(e) => {
                    if (!/^\d+$/.test(e.key)) e.preventDefault();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleVerify();
                    }
                  }}
                  className={clsx(fieldClass(!!errors.number), "min-w-0 flex-1")}
                />
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={!provider || !meterReady || validateMeter.isPending || isVerified}
                  className={clsx(
                    "flex h-14 min-w-[120px] items-center justify-center rounded-xl px-5 text-sm font-semibold transition",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                    "bg-primary text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500",
                  )}
                >
                  {validateMeter.isPending ? <Spinner /> : isVerified ? "Verified" : "Verify"}
                </button>
              </div>
              <FieldError id="meter-number-error" message={errors.number?.message} />
              {!provider && meterReady && (
                <p className="mt-2 text-xs text-slate-500">Choose your electricity company to verify this meter.</p>
              )}
              {verifyError && (
                <p role="alert" className="mt-3 flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  <AlertCircle size={16} aria-hidden="true" />
                  {verifyError}
                </p>
              )}
              {isVerified && verified && (
                <div role="status" className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
                  <BadgeCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold">{verified.customerName}</p>
                    {verified.customerAddress && <p className="break-words text-emerald-700">{verified.customerAddress}</p>}
                  </div>
                </div>
              )}
            </StepCard>

            <StepCard step={4} title="How much?" hint="Pick a quick amount or type your own." done={amountReady}>
              <AmountInput
                register={register("amount")}
                error={errors.amount}
                value={amountValue}
                quickAmounts={QUICK_AMOUNTS}
                onQuickPick={handleQuickPick}
              />
            </StepCard>

            <StepCard step={5} title="Your phone number" hint="We'll send the token and receipt details here." done={phoneReady}>
              <label htmlFor="electricity-phone" className="mb-2 block text-sm font-medium text-slate-700">
                Phone number
              </label>
              <input
                id="electricity-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={11}
                placeholder="08012345678"
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "electricity-phone-error" : undefined}
                {...register("phone")}
                onKeyPress={(e) => {
                  if (!/^\d+$/.test(e.key)) e.preventDefault();
                }}
                className={fieldClass(!!errors.phone)}
              />
              <FieldError id="electricity-phone-error" message={errors.phone?.message} />
              <NumberDisclaimer />
            </StepCard>
          </div>

          <OrderSummary
            rows={[
              { label: "Type", value: meterType === "PREPAID" ? "Prepaid" : "Postpaid" },
              { label: "Company", value: provider?.name ?? "—" },
              { label: "Meter number", value: meterReady ? meterValue : "—" },
              { label: "Account name", value: isVerified && verified ? verified.customerName : "—" },
              { label: "Cashback", value: provider && amount > 0 ? `₦${formatAmount(cashback)}` : "—" },
              { label: "Pay with", value: "Main wallet" },
            ]}
            total={`₦${formatAmount(amount)}`}
            insufficientBalance={overBalance}
            blockedReason={blockedReason}
            ctaLabel="Review & pay"
            onProceed={() => !blockedReason && setConfirmOpen(true)}
          />
        </form>

        <section className="mt-12" aria-label="Recent electricity purchases">
          <ElectricityTransaction />
        </section>
      </div>

      <ConfirmPurchaseModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        header={
          <div className="min-w-0">
            <p className="text-sm text-slate-500">
              {meterType === "PREPAID" ? "Prepaid" : "Postpaid"} electricity
            </p>
            <p className="truncate font-semibold text-slate-900">{provider?.name}</p>
          </div>
        }
        rows={[
          { label: "Meter number", value: meterValue },
          { label: "Account name", value: verified?.customerName ?? "" },
          ...(verified?.customerAddress ? [{ label: "Address", value: verified.customerAddress }] : []),
          { label: "Phone", value: phoneValue },
          { label: "Cashback", value: `₦${formatAmount(cashback)}` },
          { label: "Pay with", value: "Main wallet" },
        ]}
        total={`₦${formatAmount(amount)}`}
        confirmLabel="Pay now"
        isSubmitting={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
