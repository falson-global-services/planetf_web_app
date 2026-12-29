import { Code2, LucideIcon, Rocket, Store, UserPlus } from "lucide-react";
import Link from "next/link";
import React from "react";
import css from "./landing.module.css";
import { after, H2, ON_LIGHT, TEAL, WRAP } from "./parts";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: UserPlus, title: "Create an account", text: "Then upgrade to reseller. You see the one-time fee before you pay." },
  { icon: Store, title: "Sell from your wallet", text: "You get reseller prices, and commission on what you sell." },
  { icon: Code2, title: "Connect our API", text: "Have your own website or app? The documentation lists every request." },
  { icon: Rocket, title: "Test, then go live", text: "Check that orders go through well before you open to customers." },
];

export const BecomeReseller = () => (
  <section id="resellers" className={`${WRAP} grid scroll-mt-[-78px] items-center gap-10 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-32`}>
    <div data-show data-from="left">
      <h2 className={H2}>Turn PlanetF into your own business</h2>
      <p className="mt-5 max-w-[32rem] text-[1.0625rem] leading-7 text-pf-muted sm:text-lg sm:leading-8">
        Sell airtime, data and bills from your phone or your shop, or connect your own website with our API.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-start xl:flex-row">
        <Link href="/user/upgrade" prefetch={false} className={TEAL}>
          Become a reseller
        </Link>
        <a href="https://documenter.getpostman.com/view/9781740/UzXKWymx" target="_blank" rel="noopener noreferrer" className={ON_LIGHT}>
          Read the API docs
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
    <ol className="grid gap-4 sm:grid-cols-2 sm:pb-8 lg:gap-5">
      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <li
          key={title}
          data-show
          style={after(i * 130)}
          className={`rounded-[28px] p-6 transition-colors duration-200 lg:p-7 ${i === 0 ? "bg-pf-gold" : "bg-pf-tint hover:bg-[#D3E9EC]"} ${i % 2 ? "sm:translate-y-8" : ""}`}
        >
          <span className="flex items-center justify-between">
            <span style={after(300 + i * 130)} className={`${css.pop} grid h-12 w-12 place-items-center rounded-2xl bg-white text-pf-ink`}>
              <Icon size={23} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="text-[2.25rem] font-semibold leading-none text-pf-ink/25">{i + 1}</span>
          </span>
          <span className="mt-6 block text-xl font-semibold leading-7 text-pf-ink">{title}</span>
          <span className="mt-1 block leading-7 text-[#33424A]">{text}</span>
        </li>
      ))}
    </ol>
  </section>
);
