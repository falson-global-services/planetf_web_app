"use client";

import { api, naira, niceDate, RefillsHome } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";
import { Repeat } from "lucide-react";
import Link from "next/link";

/** The next airtime or data plan that is due, or a way to make the first one. */
export const RefillCard = () => {
  const { data, isPending } = useQuery({
    queryKey: ["refills"],
    queryFn: () => api<RefillsHome>("get", "refills"),
    retry: false,
  });
  if (isPending) return null;

  const next = data?.plans.filter((p) => p.status === "active").sort((a, b) => a.next_on.localeCompare(b.next_on))[0];
  const what = next && (next.service === "airtime" ? `${next.network} airtime` : next.product_name);

  return (
    <section className="flex items-center gap-3 rounded-2xl bg-white p-4">
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pf-gold font-semibold">
        {next?.label ? next.label[0].toUpperCase() : <Repeat size={18} />}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="break-words font-semibold leading-[22px]">
          {next ? `${next.label || next.phone}: due ${niceDate(next.next_on)}` : "Never run out"}
        </h2>
        <p className="text-[13px] leading-[18px] text-pf-muted">
          {next ? `${what}, ${naira(next.amount)}` : "Get a reminder before data or airtime finishes"}
        </p>
      </div>
      <Link
        href="/user/never-run-out"
        className="grid h-11 shrink-0 place-items-center rounded-xl bg-primary px-[18px] font-semibold text-white hover:opacity-90"
      >
        {next ? "Refill" : "Set up"}
      </Link>
    </section>
  );
};
