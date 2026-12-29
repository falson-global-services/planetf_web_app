"use client";

import { Button, ButtonLink, Chevron, Field, Note, Pick, Rows, Segments, Skeleton } from "@/components/calm/ui";
import { Flag } from "@/components/esim/Flag";
import { NumberLive } from "@/components/numbers/NumberLive";
import { useNumberServices, useNumberShop } from "@/hooks/queries/useNumbers";
import { countryName } from "@/utils/esims";
import { NumberKind, NumberService as App } from "@/utils/numbers";
import { Clock, Search, ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { ALSO, plain, Problem } from "./EsimService";
import { GuideLink, HowItWorks, useGuide } from "./HowItWorks";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

/** The apps most people need a number for, shown first. */
const FIRST = ["whatsapp", "telegram", "facebook", "instagram", "google", "tiktok"];
const rank = (a: App) => (FIRST.findIndex((f) => plain(a.name).startsWith(f)) + 100) % 100;

export const NumberService = () => {
  const shop = useNumberShop();
  const guide = useGuide("number");
  const radio = useId();
  const [country, setCountry] = useState("");
  const [kind, setKind] = useState<NumberKind>("real");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [bought, setBought] = useState(0);
  const kindNow: NumberKind = country === "US" ? kind : "standard";
  const apps = useNumberServices(kindNow, country);
  const app = apps.data?.find((a) => a.code === picked);

  if (bought) return <NumberLive id={bought} />;
  if (guide.open) return <HowItWorks guide="number" last="Choose a country" onDone={guide.close} />;

  const back = () => {
    setOrder(null);
    apps.refetch(); // a changed price may be why they came back
  };
  if (order) return <Checkout order={order} step={3} steps={3} onBack={back} onAgain={back} />;

  if (shop.data?.verify) {
    return (
      <Sheet
        title="Confirm your details first"
        footer={
          <ButtonLink href="/user/kyc" className="w-full">
            Verify my identity
          </ButtonLink>
        }
      >
        <div className="flex gap-3">
          <ShieldCheck size={24} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <p>{shop.data.verify}</p>
        </div>
      </Sheet>
    );
  }
  if (shop.data?.left_today === 0) {
    return (
      <Sheet
        title="That is all for today"
        footer={
          <ButtonLink href="/user/virtual-numbers" className="w-full">
            My numbers
          </ButtonLink>
        }
      >
        <div className="flex gap-3">
          <Clock size={24} className="mt-0.5 shrink-0 text-pf-wait" aria-hidden="true" />
          <p>You have bought the most numbers allowed in one day. Please come back tomorrow.</p>
        </div>
      </Sheet>
    );
  }

  const words = plain(search.trim());
  const searchBox = (label: string, placeholder: string) => (
    <Field label={label} type="search" autoComplete="off" placeholder={placeholder} value={search} onChange={(e) => setSearch(e.target.value)} before={<Search size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />} />
  );

  if (country) {
    const change = () => {
      setCountry("");
      setPicked("");
      setSearch("");
    };
    const pay = () =>
      app &&
      setOrder({
        path: "/virtual-numbers",
        body: { kind: kindNow, country, service: app.code, amount: app.price, payment: "wallet" },
        amount: app.price,
        payWith: "Main wallet",
        rows: [["Number for", app.name], ["Country", countryName(country)], ["You get", "One code by SMS"], ["Time to use it", "15 minutes"]],
        done: { title: "Your number is ready" },
        onPending: (reply: { number_id?: unknown }) => {
          const id = Number(reply.number_id);
          if (!id) return;
          setBought(id);
          return false;
        },
      });
    const shown = (apps.data ?? []).filter((a) => plain(a.name).includes(words)).sort((a, b) => rank(a) - rank(b));
    return (
      <Sheet title="Which app is it for?" step={2} steps={3} onBack={change} footer={app && <PayBar amount={app.price} note={app.name} button="Continue" onClick={pay} />}>
        <div className="flex items-center gap-3 rounded-[14px] bg-pf-soft py-2.5 pl-3.5 pr-1.5">
          <Flag code={country} size={26} />
          <span className="min-w-0 flex-1 break-words font-semibold">{countryName(country)}</span>
          <button type="button" onClick={change} className="min-h-[44px] shrink-0 rounded-lg px-2.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Change
          </button>
        </div>
        {country === "US" && (
          <div className="flex flex-col gap-2">
            <Segments<NumberKind>
              label="Kind of number"
              options={[
                { value: "real", label: "Real SIM" },
                { value: "standard", label: "Standard" },
              ]}
              value={kind}
              onChange={(k) => {
                setKind(k);
                setPicked("");
              }}
            />
            <p className="text-[13px] leading-[19px] text-pf-muted">{kind === "real" ? "From a real US phone network. Better for apps that refuse internet numbers." : "Some apps refuse these. Try Real SIM if yours does."}</p>
          </div>
        )}
        <Note icon={TriangleAlert} tone="wait">
          For one code only. Don&apos;t use it for an account you cannot afford to lose, because you cannot receive another code on it later.
        </Note>
        {(apps.data?.length ?? 0) > 6 && searchBox("App or website", "Search, for example WhatsApp")}
        {apps.isPending ? (
          <Skeleton className="h-64" />
        ) : apps.isError ? (
          <Problem error={apps.error} onRetry={() => apps.refetch()} />
        ) : shown.length ? (
          <div role="radiogroup" aria-label="App or website" className="flex flex-col gap-2">
            {shown.map((a) => (
              <Pick key={a.code} name={radio} checked={picked === a.code} onPick={() => setPicked(a.code)} lookClassName="min-h-[56px] items-center gap-3 px-3.5 py-2">
                <span className="min-w-0 flex-1 break-words font-medium">{a.name}</span>
                <span className="shrink-0 font-semibold tabular-nums">₦{a.price.toLocaleString("en-NG")}</span>
              </Pick>
            ))}
          </div>
        ) : (
          <div role="status" className="flex flex-col items-start gap-2 py-2 text-pf-muted">
            {words ? `We don't have a number for "${search.trim()}" here.` : "There are no numbers for this country right now."}
            <Button look="line" size="sm" onClick={change}>
              Try another country
            </Button>
          </div>
        )}
      </Sheet>
    );
  }

  const places = (shop.data?.countries ?? []).map((code) => ({ code, name: countryName(code) }));
  const found = words ? places.filter((p) => plain(p.name).includes(words) || p.code.toLowerCase() === words || ALSO[p.code]?.split(" ").some((w) => w.startsWith(words))) : places;
  return (
    <Sheet title="Which country?" step={1} steps={3}>
      <p className="text-pf-muted">Get a foreign number to receive a code by SMS, for example to open a WhatsApp account.</p>
      <GuideLink onClick={() => guide.show()}>How virtual numbers work</GuideLink>
      {shop.isPending ? (
        <Skeleton className="h-64" />
      ) : shop.isError ? (
        <Problem error={shop.error} onRetry={() => shop.refetch()} />
      ) : (
        <>
          {places.length > 8 && searchBox("Country", "Search a country")}
          {found.length ? (
            <Rows>
              {found.map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => {
                    setCountry(p.code);
                    setSearch("");
                  }}
                  className="flex min-h-[60px] w-full items-center gap-3 py-2 text-left focus-visible:rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Flag code={p.code} />
                  <span className="min-w-0 flex-1 break-words font-medium">{p.name}</span>
                  <Chevron />
                </button>
              ))}
            </Rows>
          ) : (
            <p role="status" className="py-3 text-pf-muted">
              We don&apos;t have numbers for &quot;{search.trim()}&quot;.
            </p>
          )}
          <Note>No code within 15 minutes? We confirm it, then return your money to your wallet.</Note>
        </>
      )}
    </Sheet>
  );
};
