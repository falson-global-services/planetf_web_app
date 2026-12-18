"use client";

import { Card, CardHead, IconTile, TextLink } from "@/components/calm/ui";
import { PRODUCTS } from "@/components/shell/menu";
import { ChevronRight, LayoutGrid } from "lucide-react";
import Link from "next/link";

const CAPTIONS = ["Cashback on every network", "Daily, weekly and monthly", "Prepaid and postpaid", "GOtv, DStv, StarTimes, Showmax"];
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** Three products and More on a phone. Four on a computer, with the rest one click away. */
export const ProductGrid = () => {
  const main = PRODUCTS.slice(0, 4);
  return (
    <Card className="flex flex-col">
      <CardHead title="Buy">
        <TextLink href="/user/products" className="max-lg:!hidden">
          All products <ChevronRight size={16} aria-hidden="true" />
        </TextLink>
      </CardHead>
      <div className="mt-3 grid grid-cols-4 lg:hidden">
        {[...main.slice(0, 3), { title: "More", url: "/user/products", icon: LayoutGrid }].map(({ title, url, icon }) => (
          <Link key={url} href={url} className={`flex min-w-0 flex-col items-center gap-2 rounded-xl text-center text-[13px] font-medium leading-5 ${focus}`}>
            <IconTile icon={icon} className="!h-[54px] !w-[54px] !rounded-2xl" />
            {title}
          </Link>
        ))}
      </div>
      <div className="mt-4 hidden flex-1 grid-cols-2 gap-3 lg:grid">
        {main.map(({ title, url, icon }, i) => (
          <Link key={url} href={url} className={`flex min-w-0 flex-col items-start gap-2 rounded-2xl border border-pf-line p-4 xl:flex-row xl:items-center xl:gap-3.5 transition-colors hover:border-pf-field hover:bg-pf-canvas ${focus}`}>
            <IconTile icon={icon} className="xl:!h-[54px] xl:!w-[54px] xl:!rounded-2xl" />
            <span className="min-w-0">
              <span className="block text-base font-semibold">{title}</span>
              <span className="hidden text-[13px] leading-[18px] text-pf-muted xl:block">{CAPTIONS[i]}</span>
            </span>
          </Link>
        ))}
      </div>
    </Card>
  );
};
