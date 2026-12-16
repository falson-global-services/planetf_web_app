"use client";

import { NewBadge } from "@/components/NewBadge";
import { MenuItem, PRODUCTS } from "@/components/shell/menu";
import { useTransferCheck } from "@/components/shell/useTransferCheck";
import clsx from "clsx";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";

const more: MenuItem = { title: "More", url: "/user/products", icon: MoreHorizontal };

const Tile = ({ item, className }: { item: MenuItem; className?: string }) => {
  const checkTransfer = useTransferCheck();
  const Icon = item.icon;
  return (
    <Link
      href={item.url}
      onClick={(e) => checkTransfer(e, item.url)}
      className={clsx("group relative flex flex-col items-center gap-2 text-center text-[13px] font-medium leading-5 lg:text-sm", className)}
    >
      <span
        className={clsx(
          "grid h-[52px] w-[52px] place-items-center rounded-[15px] text-primary transition-colors group-hover:bg-[#CFE5E9] lg:h-16 lg:w-16 lg:rounded-[18px]",
          item === more ? "bg-[#E9EEF0]" : "bg-pf-tint"
        )}
      >
        <Icon className="h-[23px] w-[23px] lg:h-7 lg:w-7" strokeWidth={1.75} aria-hidden="true" />
      </span>
      {item.title}
      {item.isNew && <NewBadge className="absolute -top-2 left-1/2 ml-2" />}
    </Link>
  );
};

/** Three products and More on a phone. A computer has room for all of them. */
export const ProductGrid = () => (
  <section aria-label="Products" className="rounded-2xl bg-white px-2 py-4 lg:rounded-[20px] lg:px-7 lg:pb-7 lg:pt-5">
    <h2 className="mb-6 hidden text-[17px] font-semibold lg:block">What do you want to buy?</h2>
    <div className="grid grid-cols-4 gap-x-1 lg:grid-cols-6 lg:gap-x-2 lg:gap-y-7">
      {PRODUCTS.map((item, i) => (
        <Tile key={item.url} item={item} className={i > 2 ? "max-lg:hidden" : undefined} />
      ))}
      <Tile item={more} className="lg:hidden" />
    </div>
  </section>
);
