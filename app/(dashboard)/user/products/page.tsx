"use client";
import { NewBadge } from "@/components/NewBadge";
import { News } from "@/components/dashboard/News";
import { PRODUCTS } from "@/components/shell/menu";
import { useTransferCheck } from "@/components/shell/useTransferCheck";
import { useUser } from "@/hooks/auth/useUser";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import React from "react";

const Products = () => {
  const { data: user } = useUser();
  const checkTransfer = useTransferCheck();

  return (
    <main className="flex flex-col gap-3 text-[15px] lg:gap-5">
      <h1 className="text-2xl font-semibold">All products</h1>
      <News text={user?.news} />
      <ul className="grid rounded-2xl bg-white px-4 py-1 max-sm:divide-y max-sm:divide-pf-line sm:grid-cols-2 sm:gap-x-8 sm:py-3 xl:grid-cols-3 xl:px-7">
        {PRODUCTS.map(({ title, url, icon: Icon, isNew }) => (
          <li key={url}>
            <Link href={url} onClick={(e) => checkTransfer(e, url)} className="flex min-h-[56px] items-center gap-3 font-medium hover:text-primary sm:min-h-[64px]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-pf-tint text-primary">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="flex-1">{title}</span>
              {isNew && <NewBadge />}
              <ChevronRight size={17} className="text-pf-muted" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Products;
