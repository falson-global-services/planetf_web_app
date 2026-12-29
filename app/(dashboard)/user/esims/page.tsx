"use client";

import { EsimReady, Steps } from "@/components/esim/EsimReady";
import { Flag } from "@/components/esim/Flag";
import { SimStatus } from "@/components/esim/SimStatus";
import { Button, ButtonLink, Card, Empty, KeyValues, LoadFailed, money, Note, Page, Skeleton } from "@/components/calm/ui";
import { Checkout, Order } from "@/components/services/Checkout";
import { latest, PlanCards } from "@/components/services/EsimService";
import { PayBar } from "@/components/services/PayBar";
import { GuideButton } from "@/components/services/HowItWorks";
import { ServiceDialog, Sheet } from "@/components/services/ServiceDialog";
import { useEsimTopups, useMyEsims } from "@/hooks/queries/useEsims";
import { useServiceOff } from "@/hooks/queries/useShop";
import { dataSize, EsimPlan, MyEsim, placeOf, planLine, whenToInstall } from "@/utils/esims";
import { api, errorText } from "@/utils/refills";
import { useQueryClient } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";
import { CircleAlert, Globe, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const day = (iso: string) => format(new Date(iso), "d MMM yyyy");

const Line = ({ esim }: { esim: MyEsim }) => (
  <div className="flex items-center gap-3">
    <Flag code={esim.country} size={26} />
    <div className="min-w-0 flex-1">
      <h2 className="break-words font-semibold">{placeOf(esim)}</h2>
      <p className="text-[13px] leading-[19px] text-pf-muted">{planLine(esim)}</p>
    </div>
    <SimStatus esim={esim} />
  </div>
);

const DataLeft = ({ esim }: { esim: MyEsim }) => (
  <div>
    {esim.total_mb > 0 && (
      <>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[22px] font-semibold leading-8 tabular-nums">{dataSize(esim.left_mb)} left</span>
          <span className="shrink-0 text-[13px] text-pf-muted">of {dataSize(esim.total_mb)}</span>
        </div>
        <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-pf-soft">
          <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (esim.left_mb / esim.total_mb) * 100)}%` }} />
        </div>
      </>
    )}
    <p className="mt-2 text-[13px] leading-[19px] text-pf-muted">
      {[esim.ends_at && `Ends ${day(esim.ends_at)}`, esim.checked_at && `Checked ${formatDistanceToNow(new Date(esim.checked_at), { addSuffix: true })}`].filter(Boolean).join(". ")}
    </p>
  </div>
);

const AskRefund = ({ esim, onClose }: { esim: MyEsim; onClose: () => void }) => {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const send = async () => {
    setBusy(true);
    setProblem("");
    try {
      await api("post", `esims/${esim.id}/refund`);
      queryClient.invalidateQueries({ queryKey: ["esims"] });
      toast.success("Request sent. We will notify you.");
      onClose();
    } catch (e) {
      setProblem(errorText(e));
      setBusy(false);
    }
  };
  return (
    <Sheet
      title="Ask for a refund"
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <Button look="line" onClick={onClose}>
            Keep my eSIM
          </Button>
          <Button busy={busy} onClick={send}>
            Send request
          </Button>
        </div>
      }
    >
      <Line esim={esim} />
      <KeyValues className="rounded-[14px] bg-pf-soft px-3.5" rows={[["You paid", money(esim.price)], ["Money goes to", "Main wallet"]]} />
      <Steps items={["We check that this eSIM was never installed.", "PlanetF reviews your request.", "If approved, the money returns to your wallet and this eSIM stops working."]} />
      {problem ? (
        <Note icon={CircleAlert} tone="bad">
          {problem}
        </Note>
      ) : (
        <Note>Please don&apos;t install it after you send this request.</Note>
      )}
    </Sheet>
  );
};

const AddData = ({ esim }: { esim: MyEsim }) => {
  const { data: plans, isError, error, refetch } = useEsimTopups(esim.id);
  const [picked, setPlan] = useState<EsimPlan | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const plan = latest(picked, plans);
  const back = () => {
    setOrder(null);
    refetch();
  };
  if (order) return <Checkout order={order} step={2} steps={2} onBack={back} onAgain={() => setOrder(null)} />;
  return (
    <Sheet
      title="Add data"
      step={1}
      steps={2}
      footer={
        plan && (
          <PayBar
            amount={plan.price}
            note={planLine(plan)}
            button="Continue"
            onClick={() =>
              setOrder({
                path: `/esims/${esim.id}/topup`,
                body: { plan: plan.code, amount: plan.price, payment: "wallet" },
                amount: plan.price,
                payWith: "Main wallet",
                rows: [["Adding to", `${placeOf(esim)} eSIM`], ["Data", plan.label || plan.name], ["Lasts", plan.days > 0 && `${plan.days} days`]],
                done: { title: "Your data has been added", hideReply: true },
              })
            }
          />
        )
      }
    >
      <Line esim={esim} />
      {isError ? (
        <div role="alert" className="text-pf-muted">
          <p>{errorText(error)}</p>
          <button type="button" onClick={() => refetch()} className="min-h-[44px] font-semibold text-primary underline underline-offset-4">
            Try again
          </button>
        </div>
      ) : !plans ? (
        <Skeleton className="h-48" />
      ) : plans.length ? (
        <PlanCards plans={plans} value={plan?.code} onPick={setPlan} />
      ) : (
        <p className="text-pf-muted">There is no extra data for this eSIM right now.</p>
      )}
      <Note>The data goes to the eSIM already in your phone. There is nothing new to install.</Note>
    </Sheet>
  );
};

const SimCard = ({ esim, selling, open }: { esim: MyEsim; selling: boolean; open: (what: "install" | "refund" | "data") => void }) => {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    try {
      const fresh = await api<MyEsim>("post", `esims/${esim.id}/usage`);
      queryClient.setQueryData<MyEsim[]>(["esims"], (all) => all?.map((e) => (e.id === fresh.id ? fresh : e)));
    } catch (e) {
      toast.error(errorText(e));
    }
    setBusy(false);
  };
  const words = "text-sm text-pf-muted";

  return (
    <Card className="flex flex-col gap-4">
      <Line esim={esim} />
      {esim.status === "active" && <DataLeft esim={esim} />}
      {esim.number && (esim.status === "ready" || esim.status === "active") && (
        <p className={words}>
          Your number: <b className="whitespace-nowrap font-semibold tabular-nums text-pf-ink">{esim.number}</b>
        </p>
      )}
      {esim.status === "preparing" && (
        <>
          <p className={words}>You have paid. We will notify you when it is ready, so please don&apos;t pay again.</p>
          <ButtonLink look="line" size="sm" href="/user/help">
            Get help
          </ButtonLink>
        </>
      )}
      {esim.status === "refund_asked" && <p className={words}>We are reviewing your request for {money(esim.price)}. Please don&apos;t install this eSIM.</p>}
      {esim.status === "refunded" && <p className={words}>{money(esim.price)} went back to your main wallet.</p>}
      {esim.status === "ready" && <p className={words}>{esim.note ? `Refund not approved: ${esim.note}` : whenToInstall(esim.starts)}</p>}
      {esim.status === "ready" && (
        <div className={esim.can_refund ? "grid grid-cols-2 gap-2.5" : "grid"}>
          {esim.can_refund && (
            <Button look="line" size="sm" onClick={() => open("refund")}>
              Ask for a refund
            </Button>
          )}
          <Button size="sm" onClick={() => open("install")}>
            Install
          </Button>
        </div>
      )}
      {esim.status === "active" && (
        <div className={esim.can_topup && selling ? "grid grid-cols-2 gap-2.5" : "grid"}>
          <Button look="line" size="sm" busy={busy} onClick={check}>
            Check usage
          </Button>
          {esim.can_topup && selling && (
            <Button size="sm" onClick={() => open("data")}>
              Add data
            </Button>
          )}
        </div>
      )}
      {/* Some types count as in use from the purchase, before anyone has installed them */}
      {esim.status === "active" && esim.left_mb >= esim.total_mb && (
        <Button look="plain" size="sm" onClick={() => open("install")}>
          Not installed yet? Install it
        </Button>
      )}
      {esim.status === "ended" && (
        <div className="flex items-center justify-between gap-3">
          <p className={words}>{esim.ends_at && `Ended ${day(esim.ends_at)}`}</p>
          {selling && (
            <ButtonLink look="line" size="sm" href={`/user/buy-esim${esim.country && (!esim.kind || esim.kind === "country") ? `?country=${esim.country}` : ""}`}>
              Buy again
            </ButtonLink>
          )}
        </div>
      )}
    </Card>
  );
};

const MyEsims = () => {
  const { data: esims, isError, refetch } = useMyEsims();
  const selling = !useServiceOff()("esim");
  const [open, setOpen] = useState<{ what: "install" | "refund" | "data"; esim: MyEsim } | null>(null);
  const close = () => setOpen(null);
  const buy = (
    <ButtonLink href="/user/buy-esim" size="sm" className="shrink-0">
      <Plus size={18} aria-hidden="true" />
      Buy eSIM
    </ButtonLink>
  );

  return (
    <Page>
      {isError ? (
        <Card>
          <LoadFailed what="Your eSIMs" onRetry={() => refetch()} />
        </Card>
      ) : !esims ? (
        <Skeleton className="h-48" />
      ) : esims.length ? (
        <>
          <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-3">
            <p className="text-pf-muted">Mobile data for when you travel</p>
            <div className="flex flex-wrap gap-2.5">
              <GuideButton guide="esim" />
              {selling && buy}
            </div>
          </div>
          <div className="grid items-start gap-3.5 lg:grid-cols-2 lg:gap-5">
            {esims.map((e) => (
              <SimCard key={e.id} esim={e} selling={selling} open={(what) => setOpen({ what, esim: e })} />
            ))}
          </div>
        </>
      ) : (
        <Card>
          <Empty icon={Globe} title="No eSIMs yet">
            Travelling? Get mobile data that is ready when you land, with no plastic SIM.
          </Empty>
          <div className="flex flex-wrap justify-center gap-2.5 pb-4">
            <GuideButton guide="esim" />
            {selling && buy}
          </div>
        </Card>
      )}
      {open && (
        <ServiceDialog title={open.what === "data" ? "Add data" : "Your eSIM"} need={open.what === "data" ? "other" : "none"} onClose={close}>
          {() => (open.what === "install" ? <EsimReady id={open.esim.id} onClose={close} /> : open.what === "refund" ? <AskRefund esim={open.esim} onClose={close} /> : <AddData esim={open.esim} />)}
        </ServiceDialog>
      )}
    </Page>
  );
};

export default MyEsims;
