import Link from "next/link";
import React from "react";
import { PlayButton } from "./PlayButton";
import css from "./landing.module.css";
import { WRAP, YELLOW } from "./parts";

/** The planet from the top of the page again, now rising over the footer */
export const GetApp = () => (
  <section className={`${WRAP} !px-3 pb-3 sm:!px-8 sm:pb-8`}>
    <div data-show data-from="small" className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#C3E6EB,#F3FAFA)] px-5 pb-28 pt-14 text-center sm:pb-40 sm:pt-20 lg:rounded-[40px]">
      <span aria-hidden="true" className={`${css.rising} absolute left-1/2 top-[calc(100%-88px)] h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_8%,#2F8B9C,#164E63_30%,#0C3442_60%)] shadow-[0_0_0_14px_rgba(255,255,255,0.3),0_0_90px_30px_rgba(255,255,255,0.6)] sm:top-[calc(100%-120px)] sm:h-[1500px] sm:w-[1500px]`} />
      <h2 className="relative mx-auto max-w-[14ch] text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0C3442] sm:text-[3.5rem]">Pay your next bill with PlanetF</h2>
      <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/onboarding" className={`${YELLOW} min-h-[56px] w-full max-w-[22rem] sm:w-auto`}>
          Create an account
        </Link>
        <PlayButton className="w-full max-w-[22rem] sm:w-auto" />
      </div>
    </div>
  </section>
);
