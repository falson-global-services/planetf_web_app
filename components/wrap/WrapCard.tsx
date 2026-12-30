"use client";

import { useWrap } from "@/hooks/queries/useWrap";
import Link from "next/link";
import { useMemo } from "react";
import { MOONS, planet } from "./planet";
import { bandsOf } from "./picture";

/** On the home page while the Wrap is showing: their own planet, waiting to be opened. */
export const WrapCard = () => {
  const { data: wrap } = useWrap();
  const svg = useMemo(() => wrap && planet({ bands: bandsOf(wrap), months: wrap.months, moons: MOONS, lights: wrap.helped, crown: true }), [wrap]);
  if (!wrap || !svg) return null;
  return (
    <section className="flex flex-col overflow-hidden rounded-[18px] bg-[#0B2733] text-white sm:flex-row sm:items-center lg:rounded-[20px]">
      <div aria-hidden="true" className="mx-auto mt-4 h-[176px] w-[220px] shrink-0 sm:order-2 sm:mx-6 sm:my-4 sm:h-[184px] sm:w-[230px] [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="min-w-0 flex-1 px-5 pb-5 pt-2 sm:p-6">
        <h2 className="text-[22px] font-semibold leading-7 lg:text-2xl lg:leading-8">Your {wrap.year} made a planet</h2>
        <p className="mt-1.5 text-[#A9C6CE]">See your habits, who you were on PlanetF this year, and wear your crown.</p>
        <Link href="/user/wrap" className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#F9D206] px-6 font-semibold text-pf-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2733] sm:w-auto">
          {wrap.opened ? "See it again" : "See my Wrap"}
        </Link>
      </div>
    </section>
  );
};
