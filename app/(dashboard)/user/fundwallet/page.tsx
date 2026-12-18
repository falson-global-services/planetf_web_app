"use client";

import { Button, Card, CardHead, copyText, IconTile, LoadFailed, money, Note, Page, Row, Rows, Skeleton, Status } from "@/components/calm/ui";
import { ReceiptDialog } from "@/components/Transactions/ReceiptDialog";
import { useToken } from "@/hooks/auth/useToken";
import { useUser } from "@/hooks/auth/useUser";
import moniepoint from "@/images/moniepoint.png";
import netbank from "@/images/netb.png";
import premium from "@/images/premiumbank.jpg";
import safehaven from "@/images/safehaven.jpg";
import sterling from "@/images/sterling.png";
import wema from "@/images/wemab.jpg";
import { getVirtualacount } from "@/query/getVirtualaccounts";
import { getWalletTransaction } from "@/query/getWalletTransactions";
import { Transactions } from "@/types/transaction";
import { today } from "@/utils/refills";
import { shareText } from "@/utils/share";
import { shortDate } from "@/utils/transactions";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownLeft, AtSign, Copy, Landmark, Share2, UserRound } from "lucide-react";
import { CardFallback } from "@/components/wallet/CardFallback";
import dynamic from "next/dynamic";
import Image, { StaticImageData } from "next/image";
import { useState } from "react";

interface Account {
  id: number | string;
  bank_name: string;
  account_number: string;
  account_name: string;
  provider: string;
}

const BANKS: [RegExp, StaticImageData][] = [
  [/sterling/i, sterling],
  [/wema/i, wema],
  [/moniepoint/i, moniepoint],
  [/safe ?haven/i, safehaven],
  [/premium/i, premium],
  [/netbank/i, netbank],
];

const chargeFor = (provider: string) => (provider === "monnify" ? "1% charge" : provider === "budpay" ? "₦35 charge" : "₦30 charge");

// Paystack's script reads window, so it only loads in the browser
const CardPayment = dynamic(() => import("@/components/wallet/CardPayment").then((m) => m.CardPayment), { ssr: false });

const AddMoney = () => {
  const { token } = useToken();
  const { data: user } = useUser();
  const [all, setAll] = useState(false);
  const [receipt, setReceipt] = useState<Transactions | null>(null);
  const accounts = useQuery<Account[]>({ queryKey: ["virtual-accounts"], queryFn: async () => (await getVirtualacount())?.data ?? [], enabled: !!token });
  const added = useQuery<Transactions[]>({ queryKey: ["transactions", "funding"], queryFn: async () => (await getWalletTransaction("2024-01-01", today()))?.data ?? [], enabled: !!token });

  const others = user?.others as Record<string, string | undefined> | undefined;
  const messages = Array.from(new Set((accounts.data ?? []).map((a) => others?.[`${["monnify", "budpay"].includes(a.provider) ? a.provider : "paylony"}_funding_message`]?.trim()).filter(Boolean)));
  const names = Array.from(new Set((accounts.data ?? []).map((a) => a.account_name).filter(Boolean)));
  const userName = user?.user?.user_name;

  return (
    <Page className="lg:!grid lg:grid-cols-[minmax(0,1.9fr)_minmax(300px,1fr)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
        <Card>
          <CardHead title="Bank transfer" />
          <p className="text-[13px] leading-[19px] text-pf-muted">Send to any of these from your bank app. Your wallet fills by itself.</p>
          {accounts.isError ? (
            <LoadFailed what="Your account numbers" onRetry={() => accounts.refetch()} />
          ) : !accounts.data ? (
            <div aria-label="Loading" className="mt-3 flex flex-col gap-3">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : !accounts.data.length ? (
            <p className="py-4">Your account numbers are not ready yet. Please check again in a few minutes.</p>
          ) : (
            <>
              <Rows className="mt-1.5">
                {accounts.data.map((a) => {
                  const logo = BANKS.find(([name]) => name.test(a.bank_name))?.[1];
                  return (
                    <div key={a.id} className="flex min-h-[72px] items-center gap-3 py-3">
                      {logo ? (
                        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[13px] border border-pf-line bg-white">
                          <Image src={logo} alt="" className="h-8 w-8 object-contain" />
                        </span>
                      ) : (
                        <IconTile icon={Landmark} />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] leading-[19px] text-pf-muted">
                          {a.bank_name}, {chargeFor(a.provider)}
                        </span>
                        <span className="block text-lg font-semibold leading-6 tabular-nums">{a.account_number}</span>
                      </span>
                      <Button look="line" size="sm" aria-label={`Copy ${a.bank_name} account number`} onClick={() => copyText(a.account_number, "Account number copied")} className="shrink-0 max-[359px]:!px-3">
                        <Copy size={16} aria-hidden="true" /> <span className="max-[359px]:sr-only">Copy</span>
                      </Button>
                    </div>
                  );
                })}
              </Rows>
              <div className="mt-2 flex flex-col gap-2">
                {names.map((name) => (
                  <Note key={name} icon={UserRound}>
                    Account name: {name}
                  </Note>
                ))}
                {messages.map((m) => (
                  <Note key={m}>{m}</Note>
                ))}
              </div>
            </>
          )}
        </Card>
        {user && (
          <CardFallback>
            <CardPayment user={user} />
          </CardFallback>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
        {userName && (
          <Card flush>
            <Row
              lead={<IconTile icon={AtSign} />}
              title="Ask someone to fund you"
              sub={`Share your username, @${userName}`}
              end={<Share2 size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />}
              onClick={() => shareText(`Please send money to my PlanetF wallet. My username is ${userName}.`)}
            />
          </Card>
        )}
        <Card className="pb-1.5">
          <CardHead title="Money added">
            {(added.data?.length ?? 0) > 5 && (
              <Button look="plain" size="sm" className="-my-2 !px-0" onClick={() => setAll(!all)}>
                {all ? "Show less" : "See all"}
              </Button>
            )}
          </CardHead>
          {added.isError ? (
            <LoadFailed what="This list" onRetry={() => added.refetch()} />
          ) : !added.data ? (
            <Skeleton className="my-3 h-12" />
          ) : !added.data.length ? (
            <p className="py-3 text-pf-muted">Nothing yet. Money you add will show here.</p>
          ) : (
            <Rows>
              {added.data.slice(0, all ? undefined : 5).map((t) => (
                <Row
                  key={t.id}
                  onClick={() => setReceipt(t)}
                  lead={<IconTile icon={ArrowDownLeft} />}
                  title={/paystack|flutterwave|card/i.test(t.description) ? "Card" : "Bank transfer"}
                  sub={shortDate(t.created_at)}
                  end={
                    <span className="flex shrink-0 flex-col items-end">
                      <span className="font-semibold tabular-nums">{money(t.amount)}</span>
                      {!/success|deliver/i.test(t.status) && <Status>{t.status}</Status>}
                    </span>
                  }
                />
              ))}
            </Rows>
          )}
        </Card>
      </div>
      <ReceiptDialog transaction={receipt} onClose={() => setReceipt(null)} />
    </Page>
  );
};

export default AddMoney;
