"use client";

import { Logo, money, Status } from "@/components/calm/ui";
import { Transactions } from "@/types/transaction";
import { Person } from "@/utils/refills";
import { detailOf, iconForTransaction, niceName, shortDate } from "@/utils/transactions";

type Props = { transaction: Transactions; people?: Person[]; onOpen: (t: Transactions) => void };

export const TransactionRow = ({ transaction: t, people, onOpen }: Props) => (
  <button
    type="button"
    onClick={() => onOpen(t)}
    className="flex min-h-[68px] w-full items-center gap-3 py-3 text-left focus-visible:rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
  >
    <Logo name={t.name} icon={iconForTransaction(t.name)} />
    <span className="min-w-0 flex-1">
      <span className="block truncate font-medium">{niceName(t.name)}</span>
      <span className="flex text-[13px] leading-[19px] text-pf-muted">
        <span className="truncate">{detailOf(t, people)}</span>
        <span className="shrink-0">, {shortDate(t.created_at)}</span>
      </span>
    </span>
    <span className="flex shrink-0 flex-col items-end">
      <span className="font-semibold tabular-nums">{money(t.amount)}</span>
      <Status>{t.status}</Status>
    </span>
  </button>
);
