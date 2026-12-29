import secure from "@/images/app/secure.webp";
import { FileCheck2, KeyRound, UserCheck } from "lucide-react";
import React from "react";
import { Count } from "./Motion";
import { Phone } from "./Phone";
import css from "./landing.module.css";
import { after, WRAP } from "./parts";

const POINTS = [
  { icon: KeyRound, title: "Your PIN on every order", text: "Nothing leaves your wallet without your 4 digits." },
  { icon: UserCheck, title: "The name comes first", text: "Check the name on a meter or TV card before you pay." },
  { icon: FileCheck2, title: "Proof you can keep", text: "Every order has a receipt to share, save or print." },
];

export const Safety = () => (
  <section className={`${WRAP} !px-3 sm:!px-8`}>
    <div data-show data-from="small" className="grid overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_80%_100%,#2F8B9C,#164E63_45%,#0C3442)] text-white lg:grid-cols-[1.15fr_1fr] lg:rounded-[40px]">
      <div className="px-5 pt-12 sm:px-12 lg:py-16 lg:pl-16 lg:pr-0">
        <h2 className="max-w-[14ch] text-balance text-[2.125rem] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[3rem] lg:text-[3.5rem]">Fast to pay, hard to go wrong</h2>
        <ul className="mt-9 grid gap-6">
          {POINTS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} data-show data-from="left" style={after(i * 140)} className="flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-pf-gold">
                <Icon size={23} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-lg font-semibold">{title}</span>
                <span className="block leading-7 text-[#C9DADF]">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-9 border-t border-white/15 pt-6 leading-7 text-[#C9DADF]">
          <span className="block text-[2.5rem] font-semibold leading-tight text-pf-gold">
            <Count to={20000} />+
          </span>
          happy customers. Owned and run in Nigeria by Falson Global Services.
        </p>
      </div>
      <div className="relative mt-10 h-[430px] sm:h-[480px] lg:mt-0 lg:h-auto">
        <div className={`${css.climb} absolute left-1/2 top-0 -ml-[135px] w-[270px] lg:-ml-[150px] lg:top-14 lg:w-[300px]`}>
          <Phone screen={secure} className="rotate-[6deg]" sizes="300px" />
        </div>
      </div>
    </div>
  </section>
);
