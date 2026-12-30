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
    <Link
      href="/user/wrap"
      className="flex items-center gap-3 rounded-[18px] bg-[#0B2733] py-2.5 pl-3 pr-3.5 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:gap-4 lg:rounded-[20px] lg:px-5"
    >
      <span aria-hidden="true" className="h-14 w-16 shrink-0 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-5 lg:text-base">Your {wrap.year} Wrap</span>
        <span className="mt-0.5 block text-[13px] leading-[18px] text-[#A9C6CE] max-[359px]:hidden">See who you were and wear your crown</span>
      </span>
      <span className="shrink-0 whitespace-nowrap rounded-[10px] bg-[#F9D206] px-3.5 py-2 text-sm font-semibold leading-5 text-pf-ink">{wrap.opened ? "See again" : "See it"}</span>
    </Link>
  );
};
