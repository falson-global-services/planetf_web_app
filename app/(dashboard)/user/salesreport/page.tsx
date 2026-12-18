"use client";

import { Card, CardHead, Field, IconTile, LoadFailed, money, Page, Pills, Select, Skeleton } from "@/components/calm/ui";
import { useToken } from "@/hooks/auth/useToken";
import { fetchDailyReprt } from "@/mutation/fetchDailyReport";
import { fetchMontlyReprt } from "@/mutation/fetchMontlyReport";
import { fetchYearlyReport } from "@/mutation/fetchYearlyReport";
import { ReportData } from "@/types/transaction";
import { today } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";
import { Smartphone, Tv, Wifi, Zap } from "lucide-react";
import { useState } from "react";

type Span = "day" | "month" | "year";
const LOAD = { day: fetchDailyReprt, month: fetchMontlyReprt, year: fetchYearlyReport };
const KINDS = [
  { key: "data", title: "Data", icon: Wifi },
  { key: "airtime", title: "Airtime", icon: Smartphone },
  { key: "electricity", title: "Electricity", icon: Zap },
  { key: "tv", title: "TV", icon: Tv },
] as const;

const SalesReport = () => {
  const { token } = useToken();
  const [span, setSpan] = useState<Span>("month");
  const [date, setDate] = useState(today());
  // Midday, so no time zone can move it to the day before
  const { data, isError, refetch } = useQuery<ReportData | null>({
    queryKey: ["report", span, date],
    queryFn: async () => (await LOAD[span]({ date: `${date}T12:00:00.000Z` }))?.data?.data ?? null,
    enabled: !!token,
  });

  const rows = KINDS.map((k) => ({ ...k, count: Number(data?.[k.key] ?? 0), amount: Number(data?.[`${k.key}_amount`] ?? 0) })).sort((a, b) => b.amount - a.amount);
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const count = rows.reduce((sum, r) => sum + r.count, 0);
  const year = Number(today().slice(0, 4));
  const when = new Date(`${date}T12:00:00`).toLocaleDateString("en-NG", span === "day" ? { day: "numeric", month: "long", year: "numeric" } : span === "month" ? { month: "long", year: "numeric" } : { year: "numeric" });

  return (
    <Page className="max-w-[880px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Pills<Span>
          label="Report for"
          options={[
            { value: "day", label: "One day" },
            { value: "month", label: "One month" },
            { value: "year", label: "One year" },
          ]}
          value={span}
          onChange={setSpan}
        />
        <div className="sm:w-56">
          {span === "year" ? (
            <Select label="Year" value={date.slice(0, 4)} onChange={(e) => setDate(`${e.target.value}${date.slice(4)}`)}>
              {Array.from({ length: year - 2019 }, (_, i) => (
                <option key={i}>{year - i}</option>
              ))}
            </Select>
          ) : (
            <Field
              label={span === "day" ? "Day" : "Month"}
              type={span === "day" ? "date" : "month"}
              max={span === "day" ? today() : today().slice(0, 7)}
              value={span === "day" ? date : date.slice(0, 7)}
              onChange={(e) => e.target.value && setDate(span === "day" ? e.target.value : `${e.target.value}-01`)}
            />
          )}
        </div>
      </div>
      {isError ? (
        <Card>
          <LoadFailed what="Your report" onRetry={() => refetch()} />
        </Card>
      ) : data === undefined ? (
        <>
          <Skeleton className="h-[126px] !bg-pf-line" />
          <Skeleton className="h-[300px] !bg-pf-line" />
        </>
      ) : (
        <>
          <Card>
            <p className="text-sm text-pf-muted">Total sales, {when}</p>
            <p className="text-[32px] font-bold leading-[42px] tabular-nums [overflow-wrap:anywhere]">{money(total)}</p>
            <p className="text-[13px] text-pf-muted">
              {count.toLocaleString("en-NG")} purchase{count === 1 ? "" : "s"}
            </p>
          </Card>
          <Card>
            <CardHead title="By product" />
            <ul className="mt-2 flex flex-col gap-5">
              {rows.map((r) => (
                <li key={r.key} className="flex items-center gap-3">
                  <IconTile icon={r.icon} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap justify-between gap-x-3 font-medium">
                      <span>{r.title}</span>
                      <span className="font-semibold tabular-nums">{money(r.amount)}</span>
                    </div>
                    <div aria-hidden="true" className="my-1.5 h-1.5 overflow-hidden rounded-full bg-pf-soft">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${total ? (r.amount / total) * 100 : 0}%` }} />
                    </div>
                    <p className="text-[13px] leading-[19px] text-pf-muted">
                      {r.count.toLocaleString("en-NG")} purchase{r.count === 1 ? "" : "s"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </Page>
  );
};

export default SalesReport;
