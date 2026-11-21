"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, BadgeCheck } from "lucide-react";
import Image from "next/image";
import clsx from "clsx";

import { TvTransaction } from "@/components/Transactions/TvTransactions";
import { StepCard } from "@/components/bills/StepCard";
import { NetworkTiles } from "@/components/bills/NetworkTiles";
import { PlanGrid } from "@/components/bills/PlanGrid";
import { NumberDisclaimer } from "@/components/bills/NumberDisclaimer";
import { OrderSummary } from "@/components/bills/OrderSummary";
import { ConfirmPurchaseModal } from "@/components/bills/ConfirmPurchaseModal";
import { BillsPageHeader } from "@/components/bills/BillsPageHeader";
import { billsFont } from "@/components/bills/font";
import { Spinner } from "@/components/Spinner";

import { BuyTvFormValues, buyTvSchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useBuyTv } from "@/hooks/billsPayments/useBuyTv";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import { TvPlan, useTvPlans } from "@/hooks/queries/useTvPlans";
import { useValidateCustomer } from "@/hooks/useValidateCustomer";
import { TV_PROVIDERS } from "@/utils/tv/providers";
import { formatAmount } from "@/utils/formatNumber";

export const BuyTvForm = () => {
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: buyTv, isPending } = useBuyTv();
  const validateCard = useValidateCustomer();

  const form = useForm<BuyTvFormValues>({
    defaultValues: { coded: "", payment: "", promo: "0", ref: "", number: "", type: "", price: "", pin: undefined },
    mode: "all",
    resolver: yupResolver(buyTvSchema),
  });
  const {
    formState: { errors },
    register,
    setValue,
    getValues,
    watch,
  } = form;

  const [providerName, setProviderName] = useState<string | null>(null);
  const [plan, setPlan] = useState<TvPlan | null>(null);
  /** the number we verified, and who it belongs to */
  const [verified, setVerified] = useState<{ number: string; customerName: string } | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: plans = [], isFetching: plansLoading, error: plansError } = useTvPlans(providerName);
  const submit = usePurchaseFlow<any>(buyTv, { onDone: () => setConfirmOpen(false) });

  const provider = TV_PROVIDERS.find((p) => p.name === providerName) ?? null;
  const numberValue = (watch("number") ?? "").trim();
  const numberValid = !errors.number && /^\d{10,11}$/.test(numberValue);
  // editing the number after verifying invalidates the verification
  const isVerified = !!verified && verified.number === numberValue;

  const price = plan ? parseFloat(plan.price) : 0;
  const cashback = plan ? (parseFloat(plan.discount) / 100) * price || 0 : 0;
  const walletBalance = Number(user?.balances?.wallet);
  const overBalance = !!plan && !Number.isNaN(walletBalance) && walletBalance < price;

  const blockedReason = !provider
    ? "Choose a provider to continue"
    : !plan
      ? "Choose a package"
      : overBalance
        ? "Fund your wallet to continue"
        : !numberValid
          ? "Enter a valid smart card number"
          : !isVerified
            ? "Verify the smart card number"
            : null;

  const tiles = useMemo(
    () => TV_PROVIDERS.map((p) => ({ id: p.name, label: p.label, image: p.image })),
    [],
  );

  const handleProvider = (name: string) => {
    if (name === providerName) return;
    setProviderName(name);
    setPlan(null);
    setVerified(null);
    setVerifyError(null);
    setValue("coded", "");
    setValue("price", "");
  };

  const handlePlan = (coded: string) => {
    const selected = plans.find((p) => p.coded === coded);
    if (!selected) return;
    setPlan(selected);
    setValue("coded", selected.coded);
    setValue("name", selected.name);
    setValue("type", selected.type);
    setValue("price", selected.price);
  };

  const handleVerify = () => {
    if (!providerName || !numberValid) return;
    setVerifyError(null);
    validateCard.mutate(
      { provider: providerName, number: numberValue, service: "tv" },
      {
        onSuccess: (details) => setVerified({ number: numberValue, customerName: details.customerName }),
        onError: (error) => {
          setVerified(null);
          setVerifyError(error.message);
        },
      },
    );
  };

  const handleProceed = () => {
    if (!blockedReason) setConfirmOpen(true);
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

  const providerCell = provider ? (
    <span className="inline-flex items-center gap-2">
      <Image src={provider.image} alt="" width={20} height={20} className="rounded-full" />
      {provider.label}
    </span>
  ) : (
    "—"
  );

  return (
    <div className={clsx(billsFont.className, "w-full")}>
      <div className="mx-auto w-full max-w-6xl">
        <BillsPageHeader
          title="TV subscription"
          subtitle="Renew GOtv, DStv, StarTimes or Showmax in seconds."
          balance={user?.balances?.wallet}
        />

        <form
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="flex flex-col gap-5">
            <StepCard step={1} title="Choose a provider" done={!!provider}>
              <NetworkTiles
                name="tv-provider"
                ariaLabel="Cable provider"
                items={tiles}
                value={providerName}
                onChange={handleProvider}
              />
            </StepCard>

            <StepCard step={2} title="Pick a package" hint="Cheapest first." done={!!plan}>
              {plansError && provider ? (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {plansError.message || "Could not load packages. Please try again."}
                </p>
              ) : (
                <PlanGrid
                  plans={plans}
                  loading={plansLoading}
                  hasNetwork={!!provider}
                  selectedCode={plan?.coded ?? null}
                  onSelect={handlePlan}
                  label="TV package"
                  name="tv-package"
                  chooseHint="Choose a provider above to see its packages."
                  emptyHint="No packages available for this provider right now."
                />
              )}
              {overBalance && (
                <p role="alert" className="mt-4 flex items-center gap-1.5 text-sm text-red-600">
                  <AlertCircle size={14} aria-hidden="true" />
                  This package is more than your wallet balance.
                </p>
              )}
            </StepCard>

            <StepCard
              step={3}
              title="Smart card / IUC number"
              hint="We'll confirm the account name before you pay."
              done={isVerified}
            >
              <label htmlFor="tv-number" className="mb-2 block text-sm font-medium text-slate-700">
                Number
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="tv-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Enter smart card number"
                  aria-invalid={!!errors.number}
                  aria-describedby={errors.number ? "tv-number-error" : undefined}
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
                  className={clsx(
                    "h-14 min-w-0 flex-1 rounded-xl border bg-white px-4 text-base tabular-nums text-slate-900 outline-none transition placeholder:text-slate-400",
                    "focus:border-primary focus:ring-2 focus:ring-primary/20",
                    errors.number ? "border-red-400" : "border-slate-300",
                  )}
                />
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={!providerName || !numberValid || validateCard.isPending || isVerified}
                  className={clsx(
                    "flex h-14 min-w-[120px] items-center justify-center rounded-xl px-5 text-sm font-semibold transition",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                    "bg-primary text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500",
                  )}
                >
                  {validateCard.isPending ? <Spinner /> : isVerified ? "Verified" : "Verify"}
                </button>
              </div>

              {errors.number && (
                <p id="tv-number-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle size={14} aria-hidden="true" />
                  {errors.number.message}
                </p>
              )}
              {!errors.number && !providerName && numberValid && (
                <p className="mt-2 text-xs text-slate-500">Choose a provider to verify this number.</p>
              )}
              {verifyError && (
                <p role="alert" className="mt-3 flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  <AlertCircle size={16} aria-hidden="true" />
                  {verifyError}
                </p>
              )}
              {isVerified && verified && (
                <p
                  role="status"
                  className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
                >
                  <BadgeCheck size={18} aria-hidden="true" />
                  <span>
                    Account holder: <strong className="font-semibold">{verified.customerName}</strong>
                  </span>
                </p>
              )}

              <NumberDisclaimer />
            </StepCard>
          </div>

          <OrderSummary
            rows={[
              { label: "Provider", value: providerCell },
              { label: "Package", value: plan?.name ?? "—" },
              { label: "Smart card", value: numberValid ? numberValue : "—" },
              { label: "Account name", value: isVerified && verified ? verified.customerName : "—" },
              { label: "Cashback", value: plan ? `₦${formatAmount(cashback)}` : "—" },
              { label: "Pay with", value: "Main wallet" },
            ]}
            total={`₦${formatAmount(price)}`}
            insufficientBalance={overBalance}
            blockedReason={blockedReason}
            ctaLabel="Review & pay"
            onProceed={handleProceed}
          />
        </form>

        <section className="mt-12" aria-label="Recent TV subscriptions">
          <TvTransaction />
        </section>
      </div>

      <ConfirmPurchaseModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        header={
          <>
            {provider && <Image src={provider.image} alt="" width={44} height={44} className="rounded-full" />}
            <div className="min-w-0">
              <p className="text-sm text-slate-500">TV subscription</p>
              <p className="truncate font-semibold text-slate-900">{plan?.name}</p>
            </div>
          </>
        }
        rows={[
          { label: "Provider", value: provider?.label ?? "" },
          { label: "Smart card", value: numberValue },
          { label: "Account name", value: verified?.customerName ?? "" },
          { label: "Cashback", value: `₦${formatAmount(cashback)}` },
          { label: "Pay with", value: "Main wallet" },
        ]}
        total={`₦${formatAmount(price)}`}
        confirmLabel="Pay now"
        isSubmitting={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
