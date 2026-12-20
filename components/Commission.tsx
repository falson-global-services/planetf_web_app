"use client";

import { Button, ButtonLink, Card, CardHead, Empty, IconTile, LoadFailed, Logo, money, networkName, Page, Row, Rows, Segments, Skeleton, Chevron } from "@/components/calm/ui";
import { TRANSFER_URL } from "@/components/shell/menu";
import { useUser } from "@/hooks/auth/useUser";
import { useCommissionList } from "@/hooks/queries/useCommissionList";
import { useCommissionRecord } from "@/hooks/queries/useCommissionRecord";
import { niceName, shortDate } from "@/utils/transactions";
import { Percent, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Rate = { network?: string; discount?: string | number; name?: string; type?: string; level1?: string };
type Rates = Record<string, Rate[] | undefined>;
type Entry = { id?: number; type?: string; name?: string; amount: string; description?: string; created_at: string };

const TITLES: Record<string, string> = { airtime: "Airtime", airtime2cash: "Airtime to Cash", cabletv: "TV", electricity: "Electricity" };
const VIEWS = { rates: "/user/commission/commission-list", earned: "/user/commission/commission-record" };

const percent = (value?: string | number) => (value === undefined || value === null || value === "" ? "" : `${String(value).replace(/%+/g, "")}%`);
const nameOf = (kind: string, rate: Rate) => {
  if (kind === "airtime" || kind === "airtime2cash") return networkName(rate.network ?? "");
  const name = (kind === "cabletv" ? rate.type ?? rate.name : rate.name) ?? "";
  return niceName(name.split(" - ").slice(-1)[0]);
};
const logoOf = (kind: string, rate: Rate) => rate.network ?? (kind === "cabletv" ? rate.type ?? rate.name : rate.name) ?? "";
// The reseller list keeps its own rate under level1, except for airtime to cash and electricity
const resellerRate = (kind: string, rate?: Rate) => rate && percent(kind === "airtime" || kind === "cabletv" ? rate.level1 ?? rate.discount : rate.discount);

export const Commission = ({ view }: { view: keyof typeof VIEWS }) => {
  const router = useRouter();
  const { data: user } = useUser();
  const isReseller = user?.user?.status === "reseller";

  return (
    <Page className="lg:!grid lg:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
        <Segments
          label="Show"
          options={[
            { value: "rates", label: "Your rates" },
            { value: "earned", label: "What you earned" },
          ]}
          value={view}
          onChange={(v) => router.push(VIEWS[v])}
        />
        {view === "rates" ? <RateList isReseller={isReseller} /> : <Earned />}
      </div>
      <div className="flex min-w-0 flex-col gap-3.5 max-lg:order-first lg:gap-5">
        <Card>
          <p className="text-sm text-pf-muted">Commission balance</p>
          <p className="text-[28px] font-bold leading-10 tabular-nums">{user ? money(user.balances?.agent_commision) : "₦--"}</p>
          <ButtonLink href={`${TRANSFER_URL}?from=commission`} className="mt-3 w-full">
            Move to wallet
          </ButtonLink>
        </Card>
        {user && !isReseller && (
          <Card flush className="max-lg:hidden">
            <Row href="/user/upgrade" lead={<IconTile icon={Store} />} title="Earn more on every sale" sub="Become a reseller" end={<Chevron />} />
          </Card>
        )}
      </div>
    </Page>
  );
};

const RateList = ({ isReseller }: { isReseller: boolean }) => {
  const { data, isError, refetch } = useCommissionList();
  if (isError) {
    return (
      <Card>
        <LoadFailed what="Your rates" onRetry={() => refetch()} />
      </Card>
    );
  }
  if (!data) return <Skeleton className="h-96 !bg-pf-line" />;
  const mine = (data.data ?? {}) as unknown as Rates;
  const reseller = (data.reseller ?? {}) as unknown as Rates;
  return (
    <>
      {Object.entries(mine).map(
        ([kind, rates]) =>
          !!rates?.length && (
            <Card key={kind} className="pb-1.5 lg:pb-3">
              <CardHead title={TITLES[kind] ?? niceName(kind)} />
              <Rows>
                {rates.map((rate, i) => {
                  const other = reseller[kind]?.find((r) => logoOf(kind, r) === logoOf(kind, rate));
                  const theirs = resellerRate(kind, other);
                  const own = percent(rate.discount);
                  const main = isReseller ? theirs || own : own;
                  return (
                    <Row
                      key={i}
                      wrap
                      lead={<Logo name={logoOf(kind, rate)} size={36} />}
                      title={nameOf(kind, rate)}
                      end={
                        <span className="shrink-0 text-right">
                          <span className="block font-semibold tabular-nums">{main || "None"}</span>
                          {!isReseller && theirs && theirs !== own && <span className="block text-[13px] leading-[19px] text-pf-muted">Reseller {theirs}</span>}
                        </span>
                      }
                    />
                  );
                })}
              </Rows>
            </Card>
          )
      )}
    </>
  );
};

const Earned = () => {
  const { data, isError, refetch, isPending } = useCommissionRecord();
  const [shown, setShown] = useState(20);
  // The backend sends either the list or a page of it
  const page = data?.data as unknown;
  const entries = (Array.isArray(data) ? data : Array.isArray(page) ? page : ((page as { data?: Entry[] })?.data ?? [])) as Entry[];
  return (
    <Card className="!py-1.5">
      {isError ? (
        <LoadFailed what="Your records" onRetry={() => refetch()} />
      ) : isPending ? (
        <Skeleton className="my-3 h-48" />
      ) : !entries.length ? (
        <Empty icon={Percent} title="Nothing here yet">
          Commission from your sales will show here.
        </Empty>
      ) : (
        <>
          <Rows>
            {entries.slice(0, shown).map((e, i) => (
              <Row
                key={e.id ?? i}
                wrap
                lead={<IconTile icon={Percent} />}
                title={e.description || niceName(e.name ?? "Commission")}
                sub={shortDate(e.created_at)}
                end={<span className={`shrink-0 font-semibold tabular-nums ${/debit/i.test(e.type ?? "") ? "" : "text-pf-good"}`}>{/debit/i.test(e.type ?? "") ? "-" : "+"}{money(e.amount)}</span>}
              />
            ))}
          </Rows>
          {entries.length > shown && (
            <Button look="soft" className="my-2 w-full" onClick={() => setShown(shown + 20)}>
              Show more
            </Button>
          )}
        </>
      )}
    </Card>
  );
};
