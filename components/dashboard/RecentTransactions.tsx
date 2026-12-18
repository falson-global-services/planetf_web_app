"use client";

import { Card, CardHead, LoadFailed, Rows, Skeleton, TextLink } from "@/components/calm/ui";
import { ReceiptDialog } from "@/components/Transactions/ReceiptDialog";
import { TransactionRow } from "@/components/Transactions/TransactionRow";
import { useHistory, usePeople } from "@/hooks/queries/usePeople";
import { Transactions } from "@/types/transaction";
import { useState } from "react";

export const RecentTransactions = () => {
  const { data: transactions, isError, refetch } = useHistory();
  const { data: people } = usePeople();
  const [receipt, setReceipt] = useState<Transactions | null>(null);

  return (
    <Card className="pb-1.5 lg:pb-3">
      <CardHead title="Recent transactions">
        <TextLink href="/user/transactions">See all</TextLink>
      </CardHead>
      {isError ? (
        <LoadFailed what="Your transactions" onRetry={() => refetch()} />
      ) : !transactions ? (
        <div aria-label="Loading" className="flex flex-col gap-3 py-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-12" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <p className="py-3 text-pf-muted">Nothing yet. What you buy will show here.</p>
      ) : (
        <Rows>
          {transactions.slice(0, 5).map((t) => (
            <TransactionRow key={t.id} transaction={t} people={people} onOpen={setReceipt} />
          ))}
        </Rows>
      )}
      <ReceiptDialog transaction={receipt} onClose={() => setReceipt(null)} />
    </Card>
  );
};
