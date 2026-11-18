import Link from "next/link";
import { Wallet } from "lucide-react";
import { formatAmount } from "@/utils/formatNumber";

type Props = {
  title: string;
  subtitle: string;
  /** main wallet balance */
  balance: string | number | undefined;
};

export const BillsPageHeader = ({ title, subtitle, balance }: Props) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
    <Link
      href="/user/fundwallet"
      className="flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-sm ring-1 ring-slate-200 transition hover:ring-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <Wallet size={16} className="text-primary" aria-hidden="true" />
      <span className="text-slate-500">Wallet</span>
      <span className="font-semibold tabular-nums text-slate-900">
        ₦{formatAmount(Number(balance))}
      </span>
    </Link>
  </header>
);
