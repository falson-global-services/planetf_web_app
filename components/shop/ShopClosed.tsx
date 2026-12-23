"use client";

import { billsFont } from "@/components/bills/font";
import { Button } from "@/components/calm/ui";
import logo from "@/images/planetf-.png";
import { useShop } from "@/hooks/queries/useShop";
import { useQueryClient } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

/** Shows a notice in place of the website while staff have it closed. */
export const ShopClosed = ({ children }: { children: React.ReactNode }) => {
  const { data, refetch } = useShop();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const [closed, setClosed] = useState(false);
  const [checking, setChecking] = useState(false);
  // A page that was open stays: the customer may be in the middle of a payment. The next page they open is closed.
  const openedOn = useRef<string | null>(null);

  useEffect(() => {
    if (!data) return;
    if (data.open !== 0) {
      openedOn.current = pathname;
      if (closed) {
        setClosed(false);
        queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "shop" });
      }
    } else if (openedOn.current !== pathname) {
      setClosed(true);
    }
  }, [data, pathname, closed, queryClient]);

  if (!closed) return <>{children}</>;

  const check = async () => {
    setChecking(true);
    await refetch();
    setChecking(false);
  };
  return (
    <main className={`${billsFont.className} flex min-h-[100dvh] flex-col items-center justify-center bg-pf-canvas px-6 py-10 text-center text-[15px] leading-[22px] text-pf-ink`}>
      <Image src={logo} alt="PlanetF" width={56} height={56} className="rounded-full" />
      <h1 className="mt-6 text-2xl font-semibold leading-8">We will be right back</h1>
      <p className="mt-2 max-w-sm text-pf-muted [overflow-wrap:anywhere]">{data?.message}</p>
      <p className="mt-5 flex max-w-sm gap-2.5 rounded-[14px] border border-pf-line bg-white px-4 py-3 text-left text-sm">
        <Clock size={18} className="mt-px shrink-0 text-primary" aria-hidden="true" />
        Money you have sent and orders you have placed are still being processed.
      </p>
      <Button look="line" className="mt-6" busy={checking} onClick={check}>
        Check again
      </Button>
    </main>
  );
};
