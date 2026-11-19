"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, BadgeCheck, Building2, Search, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import clsx from "clsx";

import { BillsPageHeader } from "@/components/bills/BillsPageHeader";
import { billsFont } from "@/components/bills/font";
import { Spinner } from "@/components/Spinner";

import { BizFormValues, bizVeificationSchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useVerifyBiz } from "@/hooks/billsPayments/useUpgradeToReseller";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import { promptForPin } from "@/hooks/promptForPin";

type Outcome = { kind: "success" | "error"; business: string; message: string };

export const BizVerificationForm = () => {
  const { data: user, isLoading: userLoading, refetch } = useUser();
  const { isPinEnabled } = useEnabledPin();
  const { mutate: verify, isPending } = useVerifyBiz();

  const form = useForm<BizFormValues>({
    defaultValues: { biz: "", ref: "", pin: undefined },
    mode: "all",
    resolver: yupResolver(bizVeificationSchema),
  });
  const {
    formState: { errors },
    register,
    handleSubmit,
    reset,
    setFocus,
    watch,
  } = form;

  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const query = (watch("biz") ?? "").trim();
  // the field is validated "on all"; also treat whitespace-only as empty
  const canSubmit = query.length > 0 && !isPending;

  const onSubmit = async (values: BizFormValues) => {
    const business = values.biz.trim();
    if (!business) return;
    const payload: BizFormValues = { ...values, biz: business };

    if (isPinEnabled) {
      const pin = await promptForPin();
      if (!pin) return;
      payload.pin = pin;
    }

    setOutcome(null);
    verify(payload, {
      onError: (error: unknown) => {
        const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
        toast.error(message);
        setOutcome({ kind: "error", business, message });
        requestAnimationFrame(() => resultRef.current?.focus());
      },
      onSuccess: (response: any) => {
        const message = response?.data?.message ?? "Verification complete.";
        toast.success(message);
        setOutcome({ kind: "success", business, message });
        refetch(); // the lookup may be charged to the wallet
        requestAnimationFrame(() => resultRef.current?.focus());
      },
    });
  };

  const checkAnother = () => {
    reset({ biz: "", ref: "", pin: undefined });
    setOutcome(null);
    requestAnimationFrame(() => setFocus("biz"));
  };

  if (userLoading) {
    return (
      <div className={clsx(billsFont.className, "mx-auto w-full max-w-3xl")} aria-busy="true">
        <div className="mb-6 h-12 w-64 rounded-xl bg-white motion-safe:animate-pulse" />
        <div className="h-64 rounded-2xl bg-white motion-safe:animate-pulse" />
      </div>
    );
  }

  return (
    <div className={clsx(billsFont.className, "w-full")}>
      <div className="mx-auto w-full max-w-3xl">
        <BillsPageHeader
          title="Business verification"
          subtitle="Confirm a business before you deal with it. Results are instant."
          balance={user?.balances?.wallet}
        />

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <section
            aria-labelledby="biz-heading"
            className="rounded-2xl bg-white p-4 ring-1 ring-slate-200/80 shadow-customShadow2 sm:p-6"
          >
            <h2 id="biz-heading" className="text-base font-semibold text-slate-900">
              Which business?
            </h2>
            <p className="mb-4 text-sm text-slate-500">Enter the registered name of the business.</p>
            <label htmlFor="biz-name" className="mb-2 block text-sm font-medium text-slate-700">
              Business name
            </label>
            <div className="relative">
              <Building2
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="biz-name"
                type="text"
                autoComplete="off"
                placeholder="e.g. 5star inn company"
                aria-invalid={!!errors.biz}
                aria-describedby={errors.biz ? "biz-name-error" : undefined}
                disabled={isPending}
                {...register("biz")}
                className={clsx(
                  "h-14 w-full rounded-xl border bg-white pl-11 pr-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400",
                  "focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50",
                  errors.biz ? "border-red-400" : "border-slate-300",
                )}
              />
            </div>
            {errors.biz && (
              <p id="biz-name-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.biz.message}
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className={clsx(
                "mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold transition duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                canSubmit
                  ? "bg-primary text-white hover:opacity-90 active:scale-[0.99]"
                  : "cursor-not-allowed bg-slate-200 text-slate-500",
              )}
            >
              {isPending ? (
                <Spinner />
              ) : (
                <>
                  <Search size={18} aria-hidden="true" />
                  Verify business
                </>
              )}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck size={14} aria-hidden="true" />
              {isPinEnabled ? "You'll be asked for your transaction PIN." : "Searches are private to your account."}
            </p>
          </section>

          <div ref={resultRef} tabIndex={-1} aria-live="polite" className="outline-none">
            {outcome && (
              <section
                aria-label="Verification result"
                className={clsx(
                  "rounded-2xl p-5 ring-1 sm:p-6",
                  outcome.kind === "success" ? "bg-emerald-50 ring-emerald-200" : "bg-red-50 ring-red-200",
                )}
              >
                <div className="flex items-start gap-3">
                  {outcome.kind === "success" ? (
                    <BadgeCheck size={24} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle size={24} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm text-slate-500">{outcome.business}</p>
                    <p
                      className={clsx(
                        "mt-1 break-words text-base font-semibold",
                        outcome.kind === "success" ? "text-emerald-900" : "text-red-900",
                      )}
                    >
                      {outcome.message}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={checkAnother}
                  className="mt-4 min-h-[44px] rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Check another business
                </button>
              </section>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
