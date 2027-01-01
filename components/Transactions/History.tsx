"use client";

import { Button, Card, Empty, Field, LoadFailed, Page, Pills, Rows, Skeleton } from "@/components/calm/ui";
import { ReceiptDialog } from "@/components/Transactions/ReceiptDialog";
import { TransactionRow } from "@/components/Transactions/TransactionRow";
import { useToken } from "@/hooks/auth/useToken";
import { usePeople } from "@/hooks/queries/usePeople";
import { getPendingTransaction } from "@/query/getPendingTransactions";
import { getReversedTransaction } from "@/query/getReversedTransactions";
import { getSuccessTransaction } from "@/query/getSuccessTransactions";
import { getTransaction } from "@/query/getTransactions";
import { Transactions } from "@/types/transaction";
import { csvOf, saveFile } from "@/utils/download";
import { normalisePhone, today } from "@/utils/refills";
import { hasTracker, isWaiting } from "@/utils/orders";
import { niceName, personFor, splitDescription } from "@/utils/transactions";
import { useQuery } from "@tanstack/react-query";
import { differenceInCalendarDays, format, isThisYear } from "date-fns";
import { CalendarDays, Download, ReceiptText, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const VIEWS = {
  all: { label: "All", url: "/user/transactions", load: getTransaction },
  pending: { label: "Pending", url: "/user/transactions/pending-transaction", load: getPendingTransaction },
  success: { label: "Success", url: "/user/transactions/success-transaction", load: getSuccessTransaction },
  reversed: { label: "Reversed", url: "/user/transactions/reversed-transaction", load: getReversedTransaction },
};
export type HistoryView = keyof typeof VIEWS;

const FIRST_DAY = "2024-01-01";
const SHOW = 20;

const groupOf = (iso: string) => {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "Earlier";
  const days = differenceInCalendarDays(new Date(), date);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "Earlier this week";
  return format(date, isThisYear(date) ? "MMMM" : "MMMM yyyy");
};

export const History = ({ view }: { view: HistoryView }) => {
  const router = useRouter();
  const { token } = useToken();
  const { data: people } = usePeople();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showDates, setShowDates] = useState(false);
  const [wanted, setWanted] = useState("");
  const [shown, setShown] = useState(SHOW);
  const [open, setOpen] = useState<Transactions | null>(null);
  const { data, isPending, isError, refetch } = useQuery<Transactions[]>({
    queryKey: ["transactions", view, from, to],
    queryFn: async () => (await VIEWS[view].load(from || FIRST_DAY, to || today()))?.data ?? [],
    enabled: !!token,
  });

  const found = useMemo(() => {
    const words = wanted.trim().toLowerCase();
    if (!words) return data ?? [];
    const phone = normalisePhone(words);
    return (data ?? []).filter((t) => {
      const { number } = splitDescription(t.description);
      const hay = [t.name, niceName(t.name), t.description, t.amount, t.status, (t as { ref?: string }).ref, personFor(number, people)].join(" ").toLowerCase();
      return hay.includes(words) || (phone && hay.includes(phone));
    });
  }, [data, wanted, people]);

  const waiting = (data ?? []).filter((t) => isWaiting(t.status) && hasTracker(t)).length;

  const groups = useMemo(() => {
    const result: { title: string; items: Transactions[] }[] = [];
    found.slice(0, shown).forEach((t) => {
      const title = groupOf(t.created_at);
      if (result[result.length - 1]?.title === title) result[result.length - 1].items.push(t);
      else result.push({ title, items: [t] });
    });
    return result;
  }, [found, shown]);

  const HEADS = ["Date", "Service", "Description", "Amount", "Balance before", "Balance after", "Status", "Reference"];
  const table = () =>
    found.map((t) => [format(new Date(t.created_at), "yyyy-MM-dd HH:mm"), niceName(t.name), t.description, t.amount, t.i_wallet, t.f_wallet, t.status, (t as { ref?: string }).ref ?? ""]);

  const savePdf = async () => {
    try {
      const { default: JsPdf } = await import("jspdf");
      const pdf = new JsPdf("l", "mm", "a4");
      const widths = [32, 36, 92, 24, 28, 28, 22, 20];
      let y = 24;
      const line = (cells: (string | number)[], bold = false) => {
        pdf.setFont("helvetica", bold ? "bold" : "normal");
        const lines = cells.map((c, i) => pdf.splitTextToSize(String(c ?? "").replace(/₦/g, "NGN "), widths[i] - 3) as string[]);
        const height = Math.max(...lines.map((l) => l.length)) * 4 + 3;
        if (y + height > 198) {
          pdf.addPage();
          y = 14;
        }
        let x = 8;
        lines.forEach((l, i) => {
          pdf.text(l, x, y);
          x += widths[i];
        });
        y += height;
      };
      pdf.setFontSize(14);
      pdf.text("PlanetF transactions", 8, 14);
      pdf.setFontSize(8);
      line(HEADS, true);
      table().forEach((row) => line(row));
      pdf.save("planetf-transactions.pdf");
    } catch {
      toast.error("We couldn't make the PDF. Please try again.");
    }
  };

  const change = (next: () => void) => {
    next();
    setShown(SHOW);
  };

  return (
    <Page>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="lg:max-w-md lg:flex-1 [&_label]:sr-only">
          <Field label="Search transactions" type="search" placeholder="Number, name or reference" before={<Search size={19} className="shrink-0 text-pf-muted" aria-hidden="true" />} value={wanted} onChange={(e) => change(() => setWanted(e.target.value))} />
        </div>
        <div className="flex min-w-0 items-center gap-2 lg:pb-1">
          <div className="min-w-0 flex-1">
            <Pills label="Show" options={(Object.keys(VIEWS) as HistoryView[]).map((v) => ({ value: v, label: VIEWS[v].label }))} value={view} onChange={(v) => router.push(VIEWS[v].url)} />
          </div>
        </div>
        <Button look="line" size="sm" aria-expanded={showDates} onClick={() => setShowDates(!showDates)} className="self-start lg:mb-1">
          <CalendarDays size={17} aria-hidden="true" /> {from || to ? "Dates chosen" : "Choose dates"}
        </Button>
      </div>
      {showDates && (
        <Card className="grid grid-cols-2 gap-3 sm:max-w-md">
          <Field label="From" type="date" min={FIRST_DAY} max={to || today()} value={from} onChange={(e) => change(() => setFrom(e.target.value))} />
          <Field label="To" type="date" min={from || FIRST_DAY} max={today()} value={to} onChange={(e) => change(() => setTo(e.target.value))} />
          {(from || to) && (
            <Button
              look="plain"
              size="sm"
              className="col-span-2 justify-self-start !px-0"
              onClick={() =>
                change(() => {
                  setFrom("");
                  setTo("");
                })
              }
            >
              Clear dates
            </Button>
          )}
        </Card>
      )}
      {waiting > 0 && (
        <p role="status" className="rounded-[14px] bg-pf-soft px-3.5 py-3 text-sm">
          <b className="font-semibold">{waiting === 1 ? "We are checking 1 order for you." : `We are checking ${waiting} orders for you.`}</b> Please don&apos;t buy {waiting === 1 ? "it" : "them"} again. Tap an order to see where it is.
        </p>
      )}
      <Card className="!py-1.5">
        {isError ? (
          <LoadFailed what="Your transactions" onRetry={() => refetch()} />
        ) : isPending ? (
          <div aria-label="Loading" className="flex flex-col gap-3 py-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <Skeleton key={n} className="h-12" />
            ))}
          </div>
        ) : !found.length ? (
          <Empty icon={ReceiptText} title={wanted ? "No match" : "Nothing here yet"}>
            {wanted ? "Try another number, name or reference." : from || to ? "There are no transactions on these dates." : view === "all" ? "What you buy will show here." : `You have no ${VIEWS[view].label.toLowerCase()} transactions.`}
          </Empty>
        ) : (
          <>
            {groups.map((g) => (
              <section key={g.title}>
                <h2 className="pb-0.5 pt-3 text-[13px] font-medium text-pf-muted">{g.title}</h2>
                <Rows>
                  {g.items.map((t, i) => (
                    <TransactionRow key={t.id ?? i} transaction={t} people={people} onOpen={setOpen} />
                  ))}
                </Rows>
              </section>
            ))}
            {found.length > shown && (
              <Button look="soft" className="my-2 w-full" onClick={() => setShown(shown + SHOW)}>
                Show more
              </Button>
            )}
          </>
        )}
      </Card>
      {!!found.length && (
        <div className="grid grid-cols-2 gap-2.5 sm:flex">
          <Button look="line" onClick={() => saveFile("planetf-transactions.csv", csvOf([HEADS, ...table()]))} className="sm:min-w-[150px]">
            <Download size={18} aria-hidden="true" /> CSV
          </Button>
          <Button look="line" onClick={savePdf} className="sm:min-w-[150px]">
            <Download size={18} aria-hidden="true" /> PDF
          </Button>
        </div>
      )}
      <ReceiptDialog transaction={open} onClose={() => setOpen(null)} />
    </Page>
  );
};
