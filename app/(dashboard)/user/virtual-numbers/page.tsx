"use client";

import { ButtonLink, Card, Chevron, Empty, LoadFailed, Page, Row, Skeleton } from "@/components/calm/ui";
import { Flag } from "@/components/esim/Flag";
import { NumberLive, NumberStatus } from "@/components/numbers/NumberLive";
import { GuideButton } from "@/components/services/HowItWorks";
import { ServiceDialog } from "@/components/services/ServiceDialog";
import { useMyNumbers } from "@/hooks/queries/useNumbers";
import { useServiceOff } from "@/hooks/queries/useShop";
import { isOpen, MyNumber, nicePhone, numberPlace } from "@/utils/numbers";
import { shortDate } from "@/utils/transactions";
import { MessageSquareText, Plus } from "lucide-react";
import { useState } from "react";

const List = ({ title, numbers, open }: { title: string; numbers: MyNumber[]; open: (id: number) => void }) =>
  numbers.length > 0 && (
    <section>
      <h2 className="mb-2 font-semibold">{title}</h2>
      <Card flush className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-8">
        {numbers.map((n) => (
          <Row
            key={n.id}
            wrap
            className="border-t border-pf-line first:border-t-0 lg:[&:nth-child(2)]:border-t-0"
            lead={<Flag code={n.country} size={26} />}
            title={n.service}
            sub={
              <>
                <span className="block">{n.phone ? nicePhone(n.phone) : numberPlace(n)}</span>
                <span className="block">{shortDate(n.bought_at)}</span>
                <span className="mt-0.5 block">
                  <NumberStatus number={n} />
                </span>
              </>
            }
            end={<Chevron />}
            onClick={() => open(n.id)}
          />
        ))}
      </Card>
    </section>
  );

const MyNumbers = () => {
  const { data: numbers, isError, refetch } = useMyNumbers();
  const selling = !useServiceOff()("virtual_number");
  const [open, setOpen] = useState(0);
  const close = () => {
    setOpen(0);
    refetch();
  };
  const buy = (
    <ButtonLink href="/user/buy-number" size="sm" className="shrink-0">
      <Plus size={18} aria-hidden="true" />
      Get a number
    </ButtonLink>
  );

  return (
    <Page>
      {isError ? (
        <Card>
          <LoadFailed what="Your numbers" onRetry={() => refetch()} />
        </Card>
      ) : !numbers ? (
        <Skeleton className="h-48" />
      ) : numbers.length ? (
        <>
          <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-3">
            <p className="text-pf-muted">Open one to see its code</p>
            <div className="flex flex-wrap gap-2.5">
              <GuideButton guide="number" />
              {selling && buy}
            </div>
          </div>
          <List title="Open now" numbers={numbers.filter(isOpen)} open={setOpen} />
          <List title="Finished" numbers={numbers.filter((n) => !isOpen(n))} open={setOpen} />
        </>
      ) : (
        <Card>
          <Empty icon={MessageSquareText} title="No numbers yet">
            Get a foreign number to receive a code by SMS.
          </Empty>
          <div className="flex flex-wrap justify-center gap-2.5 pb-4">
            <GuideButton guide="number" />
            {selling && buy}
          </div>
        </Card>
      )}
      {open > 0 && (
        <ServiceDialog title="Your number" need="none" onClose={close}>
          {() => <NumberLive id={open} onClose={close} />}
        </ServiceDialog>
      )}
    </Page>
  );
};

export default MyNumbers;
