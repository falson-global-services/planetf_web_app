"use client";

import { Card, CardHead, TextLink } from "@/components/calm/ui";
import { usePeople, useRefills } from "@/hooks/queries/usePeople";
import { providerLogo } from "@/utils/providerLogo";
import { networkOf } from "@/utils/refills";
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const item = "flex w-[68px] flex-none flex-col items-center gap-1.5 rounded-xl text-[13px] font-medium leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const face = "relative grid h-[52px] w-[52px] place-items-center rounded-full border border-pf-line text-base font-semibold";

/** The people saved on My People. One tap opens data with their number filled in. */
export const BuyFor = () => {
  const { data: people } = usePeople();
  const { data: refills } = useRefills();
  if (!people?.length) return null;
  return (
    <Card className="overflow-hidden">
      <CardHead title="Buy for">
        <TextLink href="/user/my-people">My People</TextLink>
      </CardHead>
      <div className="rail mt-2 !gap-2">
        {people.slice(0, 7).map((p) => {
          const logo = providerLogo(networkOf(p.phone, refills?.networks ?? {}));
          return (
            <Link key={p.id} href={`/user/buy-data?person=${p.id}`} aria-label={`Buy data for ${p.name}`} className={item}>
              <span className={face}>
                {p.name.trim().charAt(0).toUpperCase()}
                {logo && (
                  <span className="absolute -bottom-0.5 -right-1 grid h-[22px] w-[22px] place-items-center rounded-full border border-pf-line bg-white">
                    <Image src={logo} alt="" className="h-4 w-4 rounded-full object-contain" />
                  </span>
                )}
              </span>
              <span className="w-full truncate text-center">{p.name}</span>
            </Link>
          );
        })}
        <Link href="/user/my-people" className={item}>
          <span className={face}>
            <Plus size={20} aria-hidden="true" />
          </span>
          Add
        </Link>
      </div>
    </Card>
  );
};
