import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { formatAmount } from "@/utils/formatNumber";
import { getNetworkImage } from "@/utils/data/networks";
import type { DataPlan } from "@/types/data";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
    <dt className="text-white/70">{label}</dt>
    <dd className="min-w-0 text-right font-medium text-white break-words">{children}</dd>
  </div>
);

type Props = {
  plan: DataPlan | null;
  recipientCount: number;
  paymentLabel: string | null;
  /** why the button is disabled, shown under it; null when ready */
  blockedReason: string | null;
  insufficientBalance: boolean;
  onProceed: () => void;
};

/** Receipt-style summary. Sticky on large screens so the CTA is always in reach. */
export const OrderSummary = ({
  plan,
  recipientCount,
  paymentLabel,
  blockedReason,
  insufficientBalance,
  onProceed,
}: Props) => {
  const unit = Number(plan?.price ?? 0) || 0;
  const total = unit * Math.max(recipientCount, 1);
  const image = getNetworkImage(plan?.network);
  const disabled = blockedReason !== null;

  return (
    <aside
      aria-label="Order summary"
      className="rounded-2xl bg-primary p-5 text-white shadow-customShadow sm:p-6 lg:sticky lg:top-36"
    >
      <h2 className="text-base font-semibold">Order summary</h2>

      <dl className="mt-3 divide-y divide-dashed divide-white/20">
        <Row label="Network">
          {plan ? (
            <span className="inline-flex items-center gap-2">
              {image && (
                <Image src={image} alt="" width={20} height={20} className="rounded-full" />
              )}
              {plan.network}
            </span>
          ) : (
            "—"
          )}
        </Row>
        <Row label="Plan">{plan?.name ?? "—"}</Row>
        <Row label="Recipients">{recipientCount || "—"}</Row>
        <Row label="Pay with">{paymentLabel ?? "—"}</Row>
      </dl>

      <div className="mt-2 border-t border-dashed border-white/20 pt-4">
        <p className="text-sm text-white/70">Total</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">₦{formatAmount(total)}</p>
        {recipientCount > 1 && (
          <p className="mt-1 text-xs text-white/70">
            ₦{formatAmount(unit)} × {recipientCount} numbers
          </p>
        )}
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
        Continue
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
