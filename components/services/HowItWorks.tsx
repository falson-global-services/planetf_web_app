"use client";

import { Button, Note } from "@/components/calm/ui";
import { Flag } from "@/components/esim/Flag";
import { useEsimShop } from "@/hooks/queries/useEsims";
import { useServiceOff } from "@/hooks/queries/useShop";
import { EsimKind } from "@/utils/esims";
import { Check, ChevronDown, ChevronRight, CircleHelp, Copy, MessageSquareText, QrCode, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { ServiceDialog, Sheet } from "./ServiceDialog";

type Guide = "esim" | "number";
type Part = { title: string; picture?: React.ReactNode; text: React.ReactNode };

/* ---------- the pictures: small copies of the screens people will really see ---------- */

const Scene = ({ children }: { children: React.ReactNode }) => (
  <div aria-hidden="true" className="flex h-[232px] items-end justify-center overflow-hidden rounded-[18px] bg-pf-tint px-4 sm:h-[248px]">
    <div className="flex h-[212px] w-[236px] flex-col gap-2.5 rounded-t-[28px] border-[5px] border-b-0 border-[#0A222C] bg-white px-3 pt-2.5 text-[13px] leading-[18px] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-300 sm:h-[226px] sm:w-[256px]">
      <span className="mx-auto mb-0.5 h-1.5 w-14 shrink-0 rounded-full bg-[#0A222C]" />
      {children}
    </div>
  </div>
);

const Line = ({ code, title, sub, lit }: { code: string; title: string; sub: string; lit?: boolean }) => (
  <div className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 ${lit ? "bg-primary text-white" : "border border-pf-line"}`}>
    <Flag code={code} size={20} />
    <span className="min-w-0">
      <b className="block font-semibold">{title}</b>
      <span className={lit ? "text-white/85" : "text-pf-muted"}>{sub}</span>
    </span>
  </div>
);

const Turn = ({ name, on }: { name: string; on: boolean }) => (
  <div className="flex items-center justify-between gap-2 border-b border-pf-line pb-2 last:border-0">
    <span className="font-medium">{name}</span>
    <span className={`flex h-[22px] w-9 shrink-0 items-center rounded-full p-0.5 ${on ? "justify-end bg-primary" : "bg-pf-field"}`}>
      <span className="h-[18px] w-[18px] rounded-full bg-white" />
    </span>
  </div>
);

const Points = ({ yes, no }: { yes: string[]; no: string[] }) => (
  <ul className="flex flex-col gap-3">
    {[...yes.map((text) => ({ text, ok: true })), ...no.map((text) => ({ text, ok: false }))].map(({ text, ok }) => (
      <li key={text} className="flex gap-3">
        <span className="sr-only">{ok ? "Yes:" : "No:"}</span>
        <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${ok ? "bg-pf-tint text-primary" : "bg-[#FDF3F2] text-pf-bad"}`}>
          {ok ? <Check size={15} strokeWidth={2.5} /> : <X size={15} strokeWidth={2.5} />}
        </span>
        <span className="min-w-0 pt-px">{text}</span>
      </li>
    ))}
  </ul>
);

/* ---------- the four types of eSIM ---------- */

const NO_NUMBER = "It has no phone number, so no normal calls or SMS.";
const COVERED = "It only works in the countries the plan covers.";

/** One entry for each type MCD sells. Say only what is true for every plan of that type. */
export const ESIM_TYPES: Record<EsimKind, { name: string; best: string; line: string; can: string[]; cannot: string[] }> = {
  country: {
    name: "One country",
    best: "A trip to one place",
    line: "Mobile data in the one country you choose. No phone number.",
    can: ["Use data in the country you choose.", "Pick how much data you want and for how many days.", "Chat and call on WhatsApp over the data."],
    cannot: ["It does not work in any other country.", NO_NUMBER],
  },
  global: {
    name: "Many countries",
    best: "A trip through several countries",
    line: "Mobile data in several countries with one eSIM. No phone number.",
    can: ["Use one eSIM in all the countries the plan covers.", "Cross a border without buying again.", "See the full list of countries before you pay."],
    cannot: [COVERED, NO_NUMBER],
  },
  lifetime_365d: {
    name: "Lasts a year",
    best: "Travelling often, or keeping backup data",
    line: "Mobile data to use any time within 365 days. No phone number.",
    can: ["Use the data slowly, over up to 365 days.", "Keep it in your phone for the next trip."],
    cannot: ["The 365 days start when you buy it, not when you travel.", "Unused data ends after 365 days, unless you add data before then.", COVERED, NO_NUMBER],
  },
  voice_sms: {
    name: "UK or US number",
    best: "Calls and SMS with a foreign number",
    line: "A real UK (+44) or US (+1) number for calls and SMS, with data.",
    can: ["Call, and send and receive SMS, with your own +44 or +1 number.", "Use the data in the plan too, also for WhatsApp calls."],
    cannot: ["The minutes may not cover calls to Nigeria. Use WhatsApp for those.", "The days start when you buy it, not when you travel.", "You lose the number for good when the plan ends, unless you add a plan before then.", "Don't count on it for bank codes. Some banks and apps refuse these numbers."],
  },
};

const Types = () => {
  const shop = useEsimShop();
  const numbersOff = useServiceOff()("virtual_number");
  const all = Object.entries(ESIM_TYPES) as [EsimKind, (typeof ESIM_TYPES)[EsimKind]][];
  // Only the types that have plans today
  const sold = shop.data ? all.filter(([id]) => shop.data.kinds.some((k) => k.id === id)) : all;
  return (
    <>
      <p>Tap a type to see what it can and can&apos;t do.</p>
      <div className="flex flex-col gap-2">
        {sold.map(([id, type]) => (
          <details key={id} name="esim-type" className="group rounded-[14px] border border-pf-line open:border-primary">
            <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 rounded-[14px] px-3.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <b className="block font-semibold">{type.name}</b>
                <span className="block text-[13px] leading-[19px] text-pf-muted">{type.best}</span>
              </span>
              <ChevronDown size={18} className="shrink-0 text-pf-muted transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="px-3.5 pb-3.5 pt-1 text-sm">
              <Points yes={type.can} no={type.cannot} />
            </div>
          </details>
        ))}
      </div>
      {!numbersOff && <Note>Only need one code to open an account? Buy a virtual number, not an eSIM.</Note>}
    </>
  );
};

/* ---------- the words ---------- */

const PARTS: Record<Guide, Part[]> = {
  number: [
    {
      title: "What is a virtual number?",
      picture: (
        <Scene>
          <b className="text-sm font-semibold">Numbers for one code</b>
          <Line code="US" title="+1 202 555 0198" sub="United States" lit />
          <Line code="GB" title="+44 7700 900123" sub="United Kingdom" />
        </Scene>
      ),
      text: "It is a phone number from another country that you use for a few minutes. It receives one code by SMS, so you can open an account on an app like WhatsApp or Telegram.",
    },
    {
      title: "Put the number in the app",
      picture: (
        <Scene>
          <b className="text-center text-sm font-semibold">Enter your phone number</b>
          <div className="flex items-center gap-2 rounded-xl border border-pf-field px-2.5 py-2">
            <Flag code="US" size={16} />
            United States
          </div>
          <div className="rounded-xl border-2 border-primary px-2.5 py-2 text-[15px] font-semibold tabular-nums">+1 202 555 0198</div>
          <div className="rounded-full bg-primary py-2 text-center font-semibold text-white">Send code by SMS</div>
        </Scene>
      ),
      text: "Pick a country and an app, then pay from your wallet. Copy your number, enter it in the app, and choose the same country there. Ask for the code by SMS, not by a call.",
    },
    {
      title: "Get your code here",
      picture: (
        <Scene>
          <div className="flex items-center gap-2 text-pf-muted">
            <MessageSquareText size={17} className="text-primary" />
            Your code is here
          </div>
          <div className="flex items-center justify-between rounded-xl bg-pf-soft px-3 py-3">
            <b className="text-[26px] font-bold leading-8 tracking-[0.08em]">482910</b>
            <Copy size={18} className="text-primary" />
          </div>
          <div className="rounded-xl border border-pf-line whitespace-nowrap px-3 py-2 text-pf-muted">WhatsApp code: 482-910</div>
        </Scene>
      ),
      text: "Come back to PlanetF, copy the code and finish in the app. You have about 15 minutes. If no code comes, we confirm it, then return your money to your wallet.",
    },
    {
      title: "Before you buy",
      text: (
        <>
          <Points
            yes={["Add your own email and turn on two-step verification in the app straight away.", "Buy a new number each time you need a code."]}
            no={["You can't call, chat or get another code on this number later.", "Don't use it for a bank, a payment app or an account you can't afford to lose."]}
          />
          <Note>Never share your code. PlanetF staff will not ask you for it.</Note>
        </>
      ),
    },
  ],
  esim: [
    {
      title: "What is an eSIM?",
      picture: (
        <Scene>
          <b className="text-sm font-semibold">SIMs in this phone</b>
          <Line code="NG" title="Your Nigerian SIM" sub="Stays in your phone" />
          <Line code="GB" title="Travel eSIM" sub="Data for your trip" lit />
        </Scene>
      ),
      text: "It is a SIM that is already inside your phone, so there is no plastic card to put in. You buy data for the country you are visiting and install it with a code.",
    },
    { title: "Which type do you need?", text: <Types /> },
    {
      title: "Check your phone first",
      picture: (
        <Scene>
          <div className="py-1.5 text-center text-[28px] font-bold leading-9 tracking-wide">*#06#</div>
          <div className="rounded-xl border-2 border-primary px-2.5 py-2">
            <b className="block font-semibold">EID</b>
            <span className="tabular-nums text-pf-muted">8904 9032 0000 …</span>
          </div>
          <div className="rounded-xl border border-pf-line px-2.5 py-2">
            <b className="block font-semibold">IMEI</b>
          </div>
        </Scene>
      ),
      text: "Dial *#06# on the phone you will travel with and look for a line that starts with EID. Then look for Add eSIM in its settings. You need both, and the phone must not be locked to one network.",
    },
    {
      title: "Install it before you leave",
      picture: (
        <Scene>
          <b className="text-center text-sm font-semibold">Your eSIM is ready</b>
          <QrCode size={90} strokeWidth={1.4} className="mx-auto text-[#0A222C]" />
          <div className="rounded-full bg-primary py-2 text-center font-semibold text-white">Install</div>
        </Scene>
      ),
      text: (
        <>
          <p>After you pay, we show you a QR code. Scan it on Wi-Fi with the phone that will use the eSIM.</p>
          <p>On most plans, your days start when you connect abroad. We show the rule for your plan after you pay.</p>
          <Note>Is PlanetF open on that same phone? On a newer iPhone, tap Install. On an older iPhone or Android, copy the code instead.</Note>
        </>
      ),
    },
    {
      title: "Turn it on when you land",
      picture: (
        <Scene>
          <div className="flex items-center gap-2">
            <Flag code="GB" size={16} />
            <b className="font-semibold">Travel eSIM</b>
          </div>
          <Turn name="Mobile data" on />
          <Turn name="Data roaming" on />
          <div className="mt-1 flex items-center gap-2">
            <Flag code="NG" size={16} />
            <b className="font-semibold">Nigerian SIM</b>
          </div>
          <Turn name="Data roaming" on={false} />
        </Scene>
      ),
      text: "In your phone settings, choose the eSIM for mobile data and turn on data roaming for it. Keep data roaming off on your Nigerian SIM. Calls and SMS on that SIM can still cost money abroad.",
    },
    {
      title: "Before you buy",
      text: (
        <>
          <Points
            yes={["Your WhatsApp keeps your Nigerian number.", "Need more data later? You can add it to most eSIMs without installing a new one.", "Need normal calls and SMS? Choose the UK or US number type."]}
            no={["An eSIM cannot be returned after it has been installed. We tell you before you pay if a type cannot be returned at all.", "Don't delete the eSIM from your phone while you still need it."]}
          />
          <Note>Keep your QR code to yourself. Anyone who installs it can use your data.</Note>
        </>
      ),
    },
  ],
};

/* ---------- showing it ---------- */

const key = (guide: Guide) => `pf-guide-${guide}`;

/** Opens by itself the first time on this phone or computer. */
export const useGuide = (guide: Guide) => {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(() => {
    try {
      // "Buy again" comes with a country, from someone who has used it before
      return typeof window !== "undefined" && !localStorage.getItem(key(guide)) && !new URLSearchParams(window.location.search).get("country");
    } catch {
      return false; // no storage: better to never open by itself than to open every time
    }
  });
  // Once is enough, however they leave it: skipped, finished or closed
  useEffect(() => {
    if (!open) return;
    try {
      localStorage.setItem(key(guide), "1");
    } catch {}
  }, [open, guide]);
  const show = (part = 0) => {
    setAt(part);
    setOpen(true);
  };
  return { open, at, show, close: () => setOpen(false) };
};

/** The walk-through, inside a pop-up that is already open. */
export const HowItWorks = ({ guide, start = 0, onDone, last }: { guide: Guide; /** the part to open on */ start?: number; onDone: () => void; /** words of the button on the last part */ last: string }) => {
  const [at, setAt] = useState(start);
  const parts = PARTS[guide];
  const part = parts[at];
  const end = at === parts.length - 1;
  return (
    <Sheet
      title={part.title}
      step={at + 1}
      steps={parts.length}
      onBack={at ? () => setAt(at - 1) : undefined}
      footer={
        end ? (
          <Button className="w-full" onClick={onDone}>
            {last}
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <Button look="line" onClick={onDone}>
              Skip
            </Button>
            <Button onClick={() => setAt(at + 1)}>Next</Button>
          </div>
        )
      }
    >
      {part.picture}
      {typeof part.text === "string" ? <p>{part.text}</p> : part.text}
    </Sheet>
  );
};

/** The part of the eSIM guide that compares the types. */
export const TYPES_PART = 1;

/** The line that opens it again, on the first step of buying. */
export const GuideLink = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex min-h-[52px] w-full items-center gap-3 rounded-[14px] bg-pf-soft px-3.5 py-2.5 text-left font-medium hover:bg-pf-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
    <CircleHelp size={20} className="shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0 flex-1">{children}</span>
    <ChevronRight size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />
  </button>
);

/** The same walk-through from a normal page. */
export const GuideButton = ({ guide }: { guide: Guide }) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button look="line" size="sm" className="shrink-0" onClick={() => setOpen(true)}>
        How it works
      </Button>
      {open && (
        <ServiceDialog title="How it works" need="none" onClose={close}>
          {() => <HowItWorks guide={guide} onDone={close} last="Got it" />}
        </ServiceDialog>
      )}
    </>
  );
};
