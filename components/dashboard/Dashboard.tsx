"use client";

import { Card, Chevron, IconTile, NewAndChevron, Row } from "@/components/calm/ui";
import MovingBanner from "@/components/MovingBanner";
import { UserProfile } from "@/types/auth";
import { BULK_DATA_URL } from "@/utils/constants";
import { Database, ExternalLink, Gift, MailWarning, MessageCircle, UserPlus } from "lucide-react";
import { useState } from "react";
import AppDownloadBanner from "./AppDownloadBanner";
import { BuyFor } from "./BuyFor";
import { HomePopup, HomePopups } from "./HomePopups";
import { News } from "./News";
import { ProductGrid } from "./ProductGrid";
import { RecentTransactions } from "./RecentTransactions";
import { RefillCard } from "./RefillCard";
import { WalletCard } from "./WalletCard";

const gap = "gap-3.5 lg:gap-5";

/** `behindPopup` is true when a product is open over the page. */
const Dashboard = ({ user, behindPopup = false }: { user: UserProfile; behindPopup?: boolean }) => {
  const [popup, setPopup] = useState<HomePopup>(null);

  return (
    <main className={`flex flex-col ${gap}`}>
      <HomePopups user={user} quiet={behindPopup} popup={popup} setPopup={setPopup} />
      <News text={user.news} onRead={() => setPopup("news")} />

      <div className={`grid grid-cols-1 lg:grid-cols-[minmax(320px,0.63fr)_minmax(0,1fr)] ${gap}`}>
        <WalletCard balances={user.balances} />
        <ProductGrid />
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px] ${gap}`}>
        <div className={`flex min-w-0 flex-col ${gap}`}>
          <RecentTransactions />
          <MovingBanner />
          <Card flush className="grid grid-cols-1 xl:grid-cols-2 xl:gap-x-8 [&>*]:border-pf-line max-xl:[&>*+*]:border-t xl:[&>*:nth-child(n+3)]:border-t">
            <Row wrap href="/user/gift-vouchers" lead={<IconTile icon={Gift} />} title="Send a gift voucher" sub="Data, airtime, electricity or TV" end={<NewAndChevron />} className="!rounded-none" />
            <Row wrap href="/user/refer" lead={<IconTile icon={UserPlus} />} title="Refer and earn" sub="You both get a bonus" end={<Chevron />} className="!rounded-none" />
            <Row
              wrap
              href={BULK_DATA_URL}
              newTab
              lead={<IconTile icon={Database} />}
              title="Send bulk data"
              sub="Open bulk.planetf.ng"
              end={<ExternalLink size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />}
              className="!rounded-none"
            />
            <Row wrap onClick={() => setPopup("offer")} lead={<IconTile icon={MessageCircle} />} title="Offers and WhatsApp channel" sub="See the latest offer" end={<Chevron />} className="!rounded-none" />
          </Card>
        </div>

        <div className={`flex min-w-0 flex-col ${gap}`}>
          {user.user?.email_valid == 0 && (
            <Card flush>
              <Row wrap href="/email-verify" lead={<IconTile icon={MailWarning} />} title="Verify your email" sub="It keeps your account safe" end={<Chevron />} />
            </Card>
          )}
          <RefillCard />
          <BuyFor />
          <AppDownloadBanner />
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
