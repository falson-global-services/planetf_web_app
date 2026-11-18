import { AlertCircle } from "lucide-react";
import clsx from "clsx";
import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { formatAmount } from "@/utils/formatNumber";

type Props = {
  register: UseFormRegisterReturn;
  error?: FieldError;
  /** current value as typed, used to highlight a matching quick amount */
  value: string | number | undefined;
  quickAmounts: number[];
  onQuickPick: (amount: number) => void;
};

export const AmountInput = ({ register, error, value, quickAmounts, onQuickPick }: Props) => (
  <div className="flex flex-col gap-4">
    <div role="group" aria-label="Quick amounts" className="flex flex-wrap gap-2">
      {quickAmounts.map((amount) => {
        const active = Number(value) === amount;
        return (
          <button
            key={amount}
            type="button"
            aria-pressed={active}
            onClick={() => onQuickPick(amount)}
            className={clsx(
              "min-h-[44px] rounded-full border px-5 text-sm font-medium tabular-nums transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              active
                ? "border-primary bg-primary text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
            )}
          >
            ₦{formatAmount(amount).replace(".00", "")}
          </button>
        );
      })}
    </div>

    <div>
      <label htmlFor="airtime-amount" className="mb-2 block text-sm font-medium text-slate-700">
        Amount
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-slate-500"
        >
          ₦
        </span>
        <input
          id="airtime-amount"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Enter amount"
          aria-invalid={!!error}
          aria-describedby={error ? "airtime-amount-error" : undefined}
          {...register}
          onKeyPress={(event) => {
            if (!/^\d+$/.test(event.key)) event.preventDefault();
          }}
          className={clsx(
            "h-14 w-full rounded-xl border bg-white pl-9 pr-4 text-base tabular-nums text-slate-900 outline-none transition placeholder:text-slate-400",
            "focus:border-primary focus:ring-2 focus:ring-primary/20",
            error ? "border-red-400" : "border-slate-300",
          )}
        />
      </div>
      {error && (
        <p id="airtime-amount-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle size={14} aria-hidden="true" />
          {error.message}
        </p>
      )}
    </div>
  </div>
);
