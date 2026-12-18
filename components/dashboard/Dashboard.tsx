"use client";

import MovingBanner from "@/components/MovingBanner";
import { EmailDealsNotice } from "@/components/emailDeals/EmailDealsNotice";
import { SupportLinks } from "@/components/shell/Support";
import { getTransaction } from "@/query/getTransactions";
import { UserProfile } from "@/types/auth";
import { Transactions } from "@/types/transaction";
import { BULK_DATA_URL } from "@/utils/constants";
import { today } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";
import { Database, ExternalLink, MailWarning } from "lucide-react";
import Link from "next/link";
import React from "react";
import AppDownloadBanner from "./AppDownloadBanner";
import { News } from "./News";
import { OfferCard } from "./OfferCard";
import { ProductGrid } from "./ProductGrid";
import { RecentTransactions } from "./RecentTransactions";
import { RefillCard } from "./RefillCard";
import { WalletCard } from "./WalletCard";

const Dashboard = ({ user }: { user: UserProfile }) => {
  const history = useQuery<Transactions[]>({
    queryKey: ["transactions", "home"],
    queryFn: async () => (await getTransaction("2024-01-01", today())).data ?? [],
    refetchOnWindowFocus: false,
  });

  return (
    <main className="flex flex-col gap-3 text-[15px] lg:gap-5">
      <h1 className="sr-only">Dashboard</h1>
      <EmailDealsNotice />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-5">
        <WalletCard balances={user.balances} transactionCount={history.data?.length} />
        <ProductGrid />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-start lg:gap-5">
        {/* On a phone the app, news and refill cards come before the transactions */}
        <div className="flex flex-col gap-3 lg:order-2 lg:gap-5">
          <AppDownloadBanner />
          <News text={user.news} />
          <RefillCard />
          {user.user?.email_valid == 0 && (
            <section className="flex items-center gap-3 rounded-2xl bg-[#FFF8DB] py-1 pl-4 pr-2 text-sm">
              <MailWarning size={20} className="shrink-0 text-[#8A5A00]" aria-hidden="true" />
              <p className="min-w-0 flex-1">Verify your email to unlock everything</p>
              <Link href="/email-verify" className="grid min-h-[44px] place-items-center whitespace-nowrap px-2 font-semibold text-primary">
                Verify email
              </Link>
            </section>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-3 lg:gap-5">
          <RecentTransactions transactions={history.data} failed={history.isError} onRetry={() => history.refetch()} />
          <div className="empty:hidden [&>section]:my-0">
            <MovingBanner />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start lg:gap-5">
        <OfferCard banner={user.others?.banner} />
        <div className="flex flex-col gap-3 lg:gap-5">
          <a
            href={BULK_DATA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl bg-white p-4 hover:bg-white/70 lg:px-7"
          >
            <Database size={24} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-semibold">Send Bulk Data to your customers</span>
              <span className="block text-sm text-pf-muted">Open bulk.planetf.ng</span>
            </span>
            <ExternalLink size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />
          </a>
          <section className="rounded-2xl bg-white p-4 lg:px-7 lg:py-6">
            <h2 className="mb-3 text-[17px] font-semibold">Stuck on a payment? Chat with us</h2>
            <div className="max-w-md">
              <SupportLinks />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
