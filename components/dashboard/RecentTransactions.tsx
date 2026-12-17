"use client";

import { Dialog } from "@/components/ui/dialog";
import { Transactions } from "@/types/transaction";
import { formatAmount } from "@/utils/formatNumber";
import { providerLogo } from "@/utils/providerLogo";
import clsx from "clsx";
import { format } from "date-fns";
import { Gift, GraduationCap, Percent, Receipt as ReceiptIcon, Undo2, Wallet, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

// It brings the PDF tools with it, so it loads only when a receipt is opened
const Receipt = dynamic(() => import("@/components/Transactions/Receipt").then((m) => m.Receipt));

const GREEN = "text-[#0B6B45]";
const AMBER = "text-[#8A5A00]";
const STATUS: Record<string, string> = {
  delivered: GREEN,
  success: GREEN,
  successful: GREEN,
  completed: GREEN,
  pending: AMBER,
  submitted: AMBER,
  reversed: "text-red-700",
  failed: "text-red-700",
  cancelled: "text-red-700",
};

/** Airtime to Cash, gift vouchers and so on have no company, so they keep a plain icon. */
const iconFor = (name = "") => {
  const words = name.toLowerCase();
  if (/fund|withdraw|transfer|charge/.test(words)) return Wallet;
  if (/commission|bonus/.test(words)) return Percent;
  if (/revers/.test(words)) return Undo2;
  if (/gift|voucher|giveaway/.test(words)) return Gift;
  if (/education|result checker/.test(words)) return GraduationCap;
  if (/[a-z]+edc|electric/.test(words)) return Zap;
  return ReceiptIcon;
};

const Mark = ({ name }: { name: string }) => {
  const logo = providerLogo(name);
  const Icon = iconFor(name);
  return (
    <span
      className={clsx(
        "grid h-11 w-[52px] shrink-0 place-items-center rounded-xl text-primary",
        logo ? "border border-pf-line bg-white p-1" : "bg-pf-canvas"
      )}
    >
      {logo ? <Image src={logo} alt="" className="h-full w-full object-contain" /> : <Icon size={20} aria-hidden="true" />}
    </span>
  );
};

type Props = { transactions?: Transactions[]; failed: boolean; onRetry: () => void };

export const RecentTransactions = ({ transactions, failed, onRetry }: Props) => {
  const [receipt, setReceipt] = useState<Transactions | null>(null);

  return (
    <section className="rounded-2xl bg-white px-4 pb-1 pt-2 lg:px-7 lg:py-3">
      <div className="flex min-h-[44px] items-center justify-between">
        <h2 className="text-[17px] font-semibold">Recent transactions</h2>
        <Link href="/user/transactions" className="grid min-h-[44px] place-items-center text-sm font-semibold text-primary">
          See all
        </Link>
      </div>

      {failed ? (
        <p className="pb-4 text-pf-muted">
          Your transactions did not load.{" "}
          <button type="button" onClick={onRetry} className="min-h-[44px] font-semibold text-primary underline underline-offset-4">
            Try again
          </button>
        </p>
      ) : !transactions ? (
        <p className="pb-4 text-pf-muted">Loading…</p>
      ) : transactions.length === 0 ? (
        <p className="pb-4 text-pf-muted">Nothing yet. What you buy will show here.</p>
      ) : (
        <ul className="divide-y divide-pf-line">
          {transactions.slice(0, 5).map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => setReceipt(t)} className="flex w-full items-center gap-3 py-3 text-left">
                <Mark name={t.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium capitalize">{t.name}</span>
                  <span className="block truncate text-[13px] leading-[18px] text-pf-muted">{t.description}</span>
                  <span className="block text-[13px] leading-[18px] text-pf-muted">{format(new Date(t.created_at), "d MMM, HH:mm")}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold tabular-nums">₦{formatAmount(t.amount)}</span>
                  <span className={`block text-[13px] font-medium capitalize leading-[18px] ${STATUS[t.status?.toLowerCase()] ?? "text-pf-muted"}`}>
                    {t.status}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!receipt} onOpenChange={(open) => !open && setReceipt(null)}>
        {receipt && <Receipt action={receipt} />}
      </Dialog>
    </section>
  );
};
