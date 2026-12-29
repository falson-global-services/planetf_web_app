import airtel from "@/images/airtel.png";
import mtn from "@/images/mtn.png";
import { ArrowRight, Bell, CheckCircle2, Clock, Undo2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import css from "./landing.module.css";
import { after, H2, LINK, WRAP } from "./parts";

const PLANS = [
  { logo: mtn, who: "My line", what: "MTN data", when: "Every month" },
  { logo: airtel, who: "Mum", what: "₦1,000 airtime", when: "Every week" },
  { logo: mtn, who: "Shop line", what: "₦500 airtime", when: "Every day" },
];

const ANSWERS = [
  { icon: CheckCircle2, status: "Delivered", tint: "bg-[#D9F5E5] text-[#065F46]", text: "Your token or pin is saved with your receipt." },
  { icon: Clock, status: "Pending", tint: "bg-[#FFF3B0] text-[#6B5200]", text: "We are waiting for the provider, so please don't pay twice." },
  { icon: Undo2, status: "Reversed", tint: "bg-pf-tint text-primary", text: "The order failed and the money is back in your wallet." },
];

const CARD = "flex min-w-0 flex-col overflow-hidden rounded-[32px] bg-white shadow-[0_24px_60px_-30px_rgba(12,52,66,0.35)]";
const TITLE = "text-[1.5rem] font-semibold leading-8 tracking-[-0.015em] text-pf-ink sm:text-[1.75rem] sm:leading-9";

export const NeverRunOut = () => (
  <section id="about" className="scroll-mt-[-78px] bg-[linear-gradient(180deg,#FFFFFF,#E6F4F5_30%,#E6F4F5_75%,#FFFFFF)] py-20 lg:py-28">
    <div className={WRAP}>
      <h2 data-show className={`${H2} mx-auto max-w-[20ch] text-center`}>Less to worry about, every day</h2>
      <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-2 lg:gap-5">
        <div data-show className={CARD}>
          <div aria-hidden="true" className="bg-[linear-gradient(160deg,#164E63,#2F8B9C)] px-4 pt-6 sm:px-10 sm:pt-10">
            <div className="rounded-t-[24px] bg-white px-4 pb-4 pt-5 sm:px-6">
              <p className="flex items-center gap-2.5 rounded-2xl bg-[#FFF3B0] p-3.5 text-sm leading-5 text-pf-ink">
                <Bell size={18} strokeWidth={1.75} className={`${css.bell} shrink-0`} />
                Tomorrow we buy airtime for Mum.
              </p>
              <div className="divide-y divide-pf-line">
                {PLANS.map((p, i) => (
                  <div key={p.who} style={after(350 + i * 140)} className={`${css.slide} flex items-center gap-3 py-3.5`}>
                    <Image src={p.logo} alt="" className="h-10 w-10 rounded-full" />
                    <span className="min-w-0 flex-1 text-[15px] font-medium leading-5 text-pf-ink">
                      {p.who}
                      <span className="mt-0.5 block text-[13px] font-normal text-pf-muted">{p.what}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-pf-tint px-3 py-1.5 text-xs font-medium text-primary">{p.when}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-6 sm:p-8">
            <h3 className={TITLE}>Never run out again</h3>
            <p className="mt-2 max-w-[44ch] flex-1 leading-7 text-pf-muted">Choose what you buy often. PlanetF reminds you, or buys it for you from your wallet. Pause or stop any time.</p>
            <Link href="/user/never-run-out" prefetch={false} className={`${LINK} mt-4 inline-flex min-h-[44px] items-center gap-2 self-start`}>
              Set up a plan <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div data-show style={after(150)} className={CARD}>
          <div className="flex flex-1 flex-col p-6 sm:p-8">
            <h3 className={TITLE}>You always know where your money is</h3>
            <p className="mt-2 max-w-[44ch] leading-7 text-pf-muted">Every order ends with a clear answer, and we notify you when it changes.</p>
          </div>
          <dl className="grid gap-3 bg-pf-gold p-4 sm:p-10">
            {ANSWERS.map(({ icon: Icon, status, tint, text }, i) => (
              <div key={status} style={after(450 + i * 180)} className={`${css.slide} flex items-start gap-3.5 rounded-[20px] bg-white p-4 shadow-[0_12px_28px_-16px_rgba(107,82,0,0.5)]`}>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${tint}`}>
                  <Icon size={21} strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <dt className="font-semibold leading-6 text-pf-ink">{status}</dt>
                  <dd className="text-sm leading-6 text-pf-muted">{text}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  </section>
);
