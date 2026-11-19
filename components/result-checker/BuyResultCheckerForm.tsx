"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, Minus, Plus } from "lucide-react";
import { showAlert } from "@/hooks/showAlert";
import clsx from "clsx";

import { EducationTransaction } from "@/components/Transactions/EducationTransactions";
import { StepCard } from "@/components/bills/StepCard";
import { NetworkTiles } from "@/components/bills/NetworkTiles";
import { NumberDisclaimer } from "@/components/bills/NumberDisclaimer";
import { OrderSummary } from "@/components/bills/OrderSummary";
import { ConfirmPurchaseModal } from "@/components/bills/ConfirmPurchaseModal";
import { BillsPageHeader } from "@/components/bills/BillsPageHeader";
import { billsFont } from "@/components/bills/font";

import { BuyCheckerFormValues, buyCheckerSchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useCheckResult } from "@/hooks/billsPayments/useCheckResult";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import { EducationProduct, useEducationProducts } from "@/hooks/queries/useEducationProducts";
import { formatAmount } from "@/utils/formatNumber";

const PHONE_PATTERN = /^0[0-9]{10}$/;
const MAX_QUANTITY = 50;

const stepperButton =
  "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40";

export const BuyResultCheckerForm = () => {
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: buyChecker, isPending } = useCheckResult();
  const { data: products = [], isLoading: productsLoading, error: productsError } = useEducationProducts();

  const form = useForm<BuyCheckerFormValues>({
    defaultValues: { coded: "", quantity: "1", payment: "", promo: "0", ref: "", number: "", amount: "", cumulativeAmount: "", pin: undefined },
    mode: "all",
    resolver: yupResolver(buyCheckerSchema),
  });
  const {
    formState: { errors },
    register,
    setValue,
    getValues,
    watch,
  } = form;

  const [product, setProduct] = useState<EducationProduct | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const submit = usePurchaseFlow<any>(buyChecker, { onDone: () => setConfirmOpen(false) });

  const quantityValue = watch("quantity") ?? "";
  const phoneValue = watch("number") ?? "";
  const quantity = /^\d+$/.test(quantityValue) ? parseInt(quantityValue, 10) : 0;
  const unitPrice = product ? parseFloat(product.price) || 0 : 0;
  const quantityValid = quantity >= 1 && quantity <= MAX_QUANTITY;
  const total = quantityValid ? unitPrice * quantity : 0;

  const walletBalance = Number(user?.balances?.wallet);
  const overBalance = !!product && quantityValid && !Number.isNaN(walletBalance) && walletBalance < total;
  const phoneReady = PHONE_PATTERN.test(phoneValue) && !errors.number;

  const blockedReason = !product
    ? "Choose an exam type"
    : !quantityValid
      ? `Enter a quantity from 1 to ${MAX_QUANTITY}`
      : overBalance
        ? "Fund your wallet to continue"
        : !phoneReady
          ? "Enter a valid phone number"
          : null;

  const tiles = useMemo(
    () => products.map((p) => ({ id: p.code, label: p.name, image: null, badge: `₦${formatAmount(p.price).replace(".00", "")}` })),
    [products],
  );

  const handleProduct = (code: string) => {
    const selected = products.find((p) => p.code === code);
    if (!selected) return;
    setProduct(selected);
    setValue("coded", selected.code);
    setValue("amount", selected.price);
  };

  const setQuantity = (next: number) =>
    setValue("quantity", String(Math.min(Math.max(next, 1), MAX_QUANTITY)), { shouldValidate: true, shouldDirty: true });

  const handleProceed = () => {
    if (blockedReason) return;
    // unchanged rule: only accounts with a verified BVN can buy
    if (user?.user?.bvn !== true) {
      showAlert({
        title: "Account Restricted",
        html: "Your account was restricted based on CBN requirement. Kindly update your info to continue enjoying PlanetF services.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Update Info",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) window.open("https://planet-f-kyc.vercel.app/", "_blank");
      });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    const values = getValues();
    submit({ ...values, quantity: String(quantity), cumulativeAmount: total.toFixed(2), amount: total.toFixed(2) });
  };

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
          title="Result checker"
          subtitle="Buy WAEC, NECO and other exam result PINs instantly."
          balance={user?.balances?.wallet}
        />

        <form
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="flex flex-col gap-5">
            <StepCard step={1} title="Choose an exam" hint="The price per PIN is shown on each card." done={!!product}>
              {productsError ? (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {productsError.message || "Could not load products. Please try again."}
                </p>
              ) : productsLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-busy="true">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="h-[88px] rounded-xl bg-slate-100 motion-safe:animate-pulse" />
                  ))}
                </div>
              ) : (
                <NetworkTiles
                  name="exam-type"
                  ariaLabel="Exam type"
                  items={tiles}
                  value={product?.code ?? null}
                  onChange={handleProduct}
                />
              )}
            </StepCard>

            <StepCard step={2} title="How many PINs?" done={quantityValid}>
              <label htmlFor="checker-quantity" className="mb-2 block text-sm font-medium text-slate-700">
                Quantity
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  className={stepperButton}
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(quantity - 1)}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <input
                  id="checker-quantity"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={String(MAX_QUANTITY).length}
                  aria-invalid={!!quantityValue && !quantityValid}
                  {...register("quantity")}
                  onKeyPress={(e) => {
                    if (!/^\d+$/.test(e.key)) e.preventDefault();
                  }}
                  className={clsx(
                    "h-14 w-24 rounded-xl border bg-white px-4 text-center text-base font-semibold tabular-nums text-slate-900 outline-none transition",
                    "focus:border-primary focus:ring-2 focus:ring-primary/20",
                    quantityValue && !quantityValid ? "border-red-400" : "border-slate-300",
                  )}
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  className={stepperButton}
                  disabled={quantity >= MAX_QUANTITY}
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
              {quantityValue && !quantityValid && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle size={14} aria-hidden="true" />
                  Enter a quantity from 1 to {MAX_QUANTITY}.
                </p>
              )}
            </StepCard>

            <StepCard step={3} title="Your phone number" hint="The PINs are sent to this number." done={phoneReady}>
              <label htmlFor="checker-phone" className="mb-2 block text-sm font-medium text-slate-700">
                Phone number
              </label>
              <input
                id="checker-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={11}
                placeholder="08012345678"
                aria-invalid={!!errors.number}
                aria-describedby={errors.number ? "checker-phone-error" : undefined}
                {...register("number")}
                onKeyPress={(e) => {
                  if (!/^\d+$/.test(e.key)) e.preventDefault();
                }}
                className={clsx(
                  "h-14 w-full rounded-xl border bg-white px-4 text-base tabular-nums text-slate-900 outline-none transition placeholder:text-slate-400",
                  "focus:border-primary focus:ring-2 focus:ring-primary/20",
                  errors.number ? "border-red-400" : "border-slate-300",
                )}
              />
              {errors.number && (
                <p id="checker-phone-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle size={14} aria-hidden="true" />
                  {errors.number.message}
                </p>
              )}
              <NumberDisclaimer />
            </StepCard>
          </div>

          <OrderSummary
            rows={[
              { label: "Exam", value: product?.name ?? "—" },
              { label: "Price per PIN", value: product ? `₦${formatAmount(unitPrice)}` : "—" },
              { label: "Quantity", value: quantityValid ? quantity : "—" },
              { label: "Phone", value: phoneReady ? phoneValue : "—" },
              { label: "Pay with", value: "Main wallet" },
            ]}
            total={`₦${formatAmount(total)}`}
            totalNote={quantityValid && quantity > 1 && product ? `₦${formatAmount(unitPrice)} × ${quantity} PINs` : undefined}
            insufficientBalance={overBalance}
            blockedReason={blockedReason}
            ctaLabel="Review & pay"
            onProceed={handleProceed}
          />
        </form>

        <section className="mt-12" aria-label="Recent result checker purchases">
          <EducationTransaction />
        </section>
      </div>

      <ConfirmPurchaseModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        header={
          <div className="min-w-0">
            <p className="text-sm text-slate-500">Result checker PIN</p>
            <p className="truncate font-semibold text-slate-900">{product?.name}</p>
          </div>
        }
        rows={[
          { label: "Quantity", value: quantity },
          { label: "Price per PIN", value: `₦${formatAmount(unitPrice)}` },
          { label: "Phone", value: phoneValue },
          { label: "Pay with", value: "Main wallet" },
        ]}
        total={`₦${formatAmount(total)}`}
        confirmLabel="Pay now"
        isSubmitting={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
