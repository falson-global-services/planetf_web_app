"use client";

import { Card, Chevron, IconTile, NewAndChevron, Page, Row } from "@/components/calm/ui";
import { isShown, PRODUCTS } from "@/components/shell/menu";
import { useServiceOff } from "@/hooks/queries/useShop";

const ABOUT: Record<string, string> = {
  "/user/buy-airtime": "Top up any network",
  "/user/buy-data": "Phone data and MTN FibreX",
  "/user/buy-electricity": "Prepaid and postpaid meters",
  "/user/buy-tv": "GOtv, DStv, StarTimes, Showmax",
  "/user/result-checker": "Exam result pins",
  "/user/buy-airtimepin": "Print airtime to sell",
  "/user/buy-esim": "Mobile data in other countries",
  "/user/buy-number": "Get a code by SMS on a foreign number",
  "/user/gift-vouchers": "Send data, airtime, electricity or TV",
  "/user/airtime-converter": "Turn airtime into money",
  "/user/wallet-transfer": "Send money to a PlanetF user",
  "/user/biz-verification": "Check that a business is real",
  "/user/my-people": "Save numbers and birthdays",
  "/user/never-run-out": "Refill data and airtime on time",
};

const Products = () => {
  const isOff = useServiceOff();
  return (
    <Page>
      <Card flush className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 xl:grid-cols-3">
        {PRODUCTS.filter((p) => isShown(p, isOff)).map(({ title, url, icon, isNew, service }) => (
          <Row
            key={url}
            wrap
            href={url}
            lead={<IconTile icon={icon} className={isOff(service) ? "opacity-50" : undefined} />}
            title={title}
            sub={isOff(service) ? "Not available right now" : ABOUT[url]}
            end={isNew ? <NewAndChevron /> : <Chevron />}
            className="min-h-[76px] !rounded-none border-b border-pf-line max-md:last:border-0"
          />
        ))}
      </Card>
    </Page>
  );
};

export default Products;
