"use client";

import { TRANSFER_URL } from "@/components/shell/menu";
import { useTransferCheck } from "@/components/shell/useTransferCheck";
import { UserProfile } from "@/types/auth";
import { formatAmount } from "@/utils/formatNumber";
import { ArrowLeftRight, Eye, EyeOff, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// The backend sends the latest 100 at most
const MOST_TRANSACTIONS = 100;
const HIDDEN_KEY = "planetf_hide_balance";
const action = "flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors";

type Props = { balances: UserProfile["balances"]; transactionCount?: number };

export const WalletCard = ({ balances, transactionCount }: Props) => {
  const [hidden, setHidden] = useState(false);
  const checkTransfer = useTransferCheck();

  useEffect(() => setHidden(localStorage.getItem(HIDDEN_KEY) === "1"), []);

  const toggle = () => {
    localStorage.setItem(HIDDEN_KEY, hidden ? "0" : "1");
    setHidden(!hidden);
  };
  const money = (value: string) => (hidden ? "••••" : `₦${formatAmount(value)}`);

  const smaller = [
    { title: "Bonus", value: money(balances.bonus), url: "/user/refer" },
    { title: "Commission", value: money(balances.agent_commision), url: "/user/commission/commission-record" },
    { title: "Transactions", value: transactionCount === undefined ? "–" : transactionCount >= MOST_TRANSACTIONS ? `${MOST_TRANSACTIONS}+` : transactionCount, url: "/user/salesreport" },
  ];

  return (
    <section aria-label="Wallet" className="flex flex-col overflow-hidden rounded-[20px] bg-primary text-white">
      <div className="flex flex-1 flex-col px-5 pb-5 pt-3.5 lg:px-7 lg:pb-7 lg:pt-6">
        <div className="flex items-center gap-1 text-sm text-[#D5E4E9]">
          Main balance
          <button
            type="button"
            onClick={toggle}
            aria-label={hidden ? "Show balances" : "Hide balances"}
            className="-my-1 grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"
          >
            {hidden ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        <p className="break-words text-[34px] font-bold leading-[44px] tracking-tight tabular-nums lg:text-[42px] lg:leading-[56px]">
          {money(balances.wallet)}
        </p>
        <div className="mt-auto grid grid-cols-[1.2fr_1fr] gap-2 pt-4 lg:pt-7">
          <Link href="/user/fundwallet" className={`${action} bg-pf-gold text-pf-ink hover:bg-[#FFE04A]`}>
            <Plus size={18} aria-hidden="true" />
            Add Money
          </Link>
          <Link href={TRANSFER_URL} onClick={(e) => checkTransfer(e, TRANSFER_URL)} className={`${action} bg-[#245F76] hover:bg-[#2D6E88]`}>
            <ArrowLeftRight size={18} aria-hidden="true" />
            Transfer
          </Link>
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-x-3 bg-pf-deep px-5 lg:px-7">
        {smaller.map((item) => (
          <Link key={item.title} href={item.url} className="py-3">
            <span className="block text-[13px] leading-[18px] text-[#C5D9E0]">{item.title}</span>
            <span className="block font-semibold tabular-nums">{item.value}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};
