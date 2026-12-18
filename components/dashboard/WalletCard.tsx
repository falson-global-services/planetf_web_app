"use client";

import { buttonClass, money } from "@/components/calm/ui";
import { TRANSFER_URL } from "@/components/shell/menu";
import { useHistory } from "@/hooks/queries/usePeople";
import { UserProfile } from "@/types/auth";
import clsx from "clsx";
import { ArrowLeftRight, Eye, EyeOff, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// The backend sends the latest 100 at most
const MOST_TRANSACTIONS = 100;
const HIDDEN_KEY = "planetf_hide_balance";

export const WalletCard = ({ balances }: { balances: UserProfile["balances"] }) => {
  const [hidden, setHidden] = useState(false);
  const count = useHistory().data?.length;

  useEffect(() => setHidden(localStorage.getItem(HIDDEN_KEY) === "1"), []);
  const toggle = () => {
    localStorage.setItem(HIDDEN_KEY, hidden ? "0" : "1");
    setHidden(!hidden);
  };
  const show = (value: string) => (hidden ? "••••" : money(value));
  const main = show(balances.wallet);

  const smaller = [
    { title: "Bonus", value: show(balances.bonus), url: "/user/refer" },
    { title: "Commission", value: show(balances.agent_commision), url: "/user/commission/commission-record" },
    { title: "Transactions", value: count === undefined ? "–" : count >= MOST_TRANSACTIONS ? `${MOST_TRANSACTIONS}+` : count, url: "/user/salesreport" },
  ];

  return (
    <section aria-label="Wallet" className="flex min-w-0 flex-col rounded-[18px] bg-primary px-4 pb-4 pt-3 text-white lg:rounded-[20px] lg:px-6 lg:pb-6 lg:pt-5">
      <div className="flex items-center gap-1 text-[#D5E4E9]">
        Main balance
        <button type="button" onClick={toggle} aria-label={hidden ? "Show balances" : "Hide balances"} className="-my-2 grid h-11 w-11 place-items-center rounded-full hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {hidden ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      <p className={clsx("break-words font-bold tabular-nums leading-[1.25]", main.length > 14 ? "text-[26px]" : "text-[34px] lg:text-[38px] xl:text-[42px]")}>{main}</p>
      <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
        <Link href="/user/fundwallet" className={`${buttonClass("gold")} !px-2 whitespace-nowrap`}>
          <Plus size={18} aria-hidden="true" />
          Add Money
        </Link>
        <Link href={TRANSFER_URL} className={`${buttonClass()} whitespace-nowrap border border-white/45 !px-2 hover:bg-white/10`}>
          <ArrowLeftRight size={18} aria-hidden="true" />
          Transfer
        </Link>
      </div>
      <div className="mt-3.5 flex flex-wrap justify-between gap-x-3 border-t border-white/20 pt-1 lg:mt-5">
        {smaller.map((item) => (
          <Link key={item.title} href={item.url} className="rounded-lg pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <span className="block text-[13px] leading-[19px] text-[#D5E4E9]">{item.title}</span>
            <span className="block font-semibold tabular-nums">{item.value}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};
