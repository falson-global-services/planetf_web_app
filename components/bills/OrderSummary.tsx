import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import clsx from "clsx";

export type SummaryRow = { label: string; value: React.ReactNode };

type Props = {
  rows: SummaryRow[];
  /** already formatted, e.g. "₦1,350.00" */
  total: string;
  /** defaults to "Total" */
  totalLabel?: string;
  totalNote?: string;
  /** why the button is disabled, shown under it; null when ready */
  blockedReason: string | null;
  insufficientBalance?: boolean;
  ctaLabel?: string;
  onProceed: () => void;
};

/** Receipt-style summary. Sticky on large screens so the CTA is always in reach. */
export const OrderSummary = ({
  rows,
  total,
  totalLabel = "Total",
  totalNote,
  blockedReason,
  insufficientBalance,
  ctaLabel = "Continue",
  onProceed,
}: Props) => {
  const disabled = blockedReason !== null;

  return (
    <aside
      aria-label="Order summary"
      className="rounded-2xl bg-primary p-5 text-white shadow-customShadow sm:p-6 lg:sticky lg:top-36"
    >
      <h2 className="text-base font-semibold">Order summary</h2>

      <dl className="mt-3 divide-y divide-dashed divide-white/20">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4 py-2.5 text-sm">
            <dt className="text-white/70">{row.label}</dt>
            <dd className="min-w-0 break-words text-right font-medium text-white">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-2 border-t border-dashed border-white/20 pt-4">
        <p className="text-sm text-white/70">{totalLabel}</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">{total}</p>
        {totalNote && <p className="mt-1 text-xs text-white/70">{totalNote}</p>}
      </div>

      {insufficientBalance && (
        <p role="alert" className="mt-4 rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-50">
          Amount exceeds your wallet balance.{" "}
          <Link href="/user/fundwallet" className="font-semibold underline underline-offset-2">
            Fund wallet
          </Link>
        </p>
      )}

      <button
        type="button"
        onClick={onProceed}
        disabled={disabled}
        className={clsx(
          "mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold transition duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
          disabled
            ? "cursor-not-allowed bg-white/15 text-white/60"
            : "bg-[#F9D206] text-[#222222] hover:brightness-95 active:scale-[0.99]",
        )}
      >
        {ctaLabel}
        <ArrowRight size={18} aria-hidden="true" />
      </button>

      <p className="mt-3 min-h-[20px] text-center text-xs text-white/70" aria-live="polite">
        {blockedReason}
      </p>

      <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-white/60">
        <ShieldCheck size={14} aria-hidden="true" />
        Always double-check the number before you pay
      </p>
    </aside>
  );
};
