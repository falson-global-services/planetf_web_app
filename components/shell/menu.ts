import { OFF_UNTIL_ON, type ShopService } from "@/hooks/queries/useShop";
import {
  BadgeCheck, Banknote, Gift, Globe, GraduationCap, LayoutDashboard, LayoutGrid, LifeBuoy, LucideIcon, MessageSquareText, Orbit, Percent, Receipt, Repeat, Settings,
  Smartphone, Store, Ticket, Tv, UserPlus, Users, Wallet, Wifi, Zap,
} from "lucide-react";

export type MenuItem = { title: string; url: string; icon: LucideIcon; isNew?: boolean; service?: ShopService; wrap?: true; sub?: { title: string; url: string }[] };

export const TRANSFER_URL = "/user/wallet-transfer";

const giftVouchers: MenuItem = { title: "Gift Vouchers", url: "/user/gift-vouchers", icon: Gift, isNew: true };
const myPeople: MenuItem = { title: "My People", url: "/user/my-people", icon: Users, isNew: true };
const myEsims: MenuItem = { title: "My eSIMs", url: "/user/esims", icon: Globe, isNew: true, service: "esim" };
const myNumbers: MenuItem = { title: "My numbers", url: "/user/virtual-numbers", icon: MessageSquareText, isNew: true, service: "virtual_number" };
/** Only in the menu while the customer has a Wrap to see */
const wrap: MenuItem = { title: "Your PlanetF Wrap", url: "/user/wrap", icon: Orbit, isNew: true, wrap: true };
const neverRunOut: MenuItem = { title: "Never run out", url: "/user/never-run-out", icon: Repeat, isNew: true };

/** Everything a customer can buy. Phones show the first three on the home page, and the rest under More. */
export const PRODUCTS: MenuItem[] = [
  { title: "Airtime", url: "/user/buy-airtime", icon: Smartphone, service: "airtime" },
  { title: "Data", url: "/user/buy-data", icon: Wifi, service: "data" },
  { title: "Electricity", url: "/user/buy-electricity", icon: Zap, service: "electricity" },
  { title: "TV", url: "/user/buy-tv", icon: Tv, service: "paytv" },
  { title: "Education", url: "/user/result-checker", icon: GraduationCap, service: "resultchecker" },
  { title: "E-Pin", url: "/user/buy-airtimepin", icon: Ticket, service: "rechargecard" },
  { title: "eSIM for travel", url: "/user/buy-esim", icon: Globe, isNew: true, service: "esim" },
  { title: "Virtual number", url: "/user/buy-number", icon: MessageSquareText, isNew: true, service: "virtual_number" },
  giftVouchers,
  { title: "Airtime to Cash", url: "/user/airtime-converter", icon: Banknote, service: "airtimeconverter" },
  { title: "Transfer to Wallet", url: TRANSFER_URL, icon: Wallet },
  { title: "Biz Verification", url: "/user/biz-verification", icon: BadgeCheck },
  myPeople,
  neverRunOut,
];

const dashboard: MenuItem = { title: "Dashboard", url: "/user", icon: LayoutDashboard };

/** The menu on the left on a computer, and the Menu tab on a phone. */
export const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: "Menu",
    items: [
      dashboard,
      wrap,
      { title: "Fund Wallet", url: "/user/fundwallet", icon: Wallet },
      { title: "Products", url: "/user/products", icon: LayoutGrid },
      {
        title: "Transactions",
        url: "/user/transactions",
        icon: Receipt,
        sub: [
          { title: "All Transactions", url: "/user/transactions" },
          { title: "Pending", url: "/user/transactions/pending-transaction" },
          { title: "Success", url: "/user/transactions/success-transaction" },
          { title: "Reversed", url: "/user/transactions/reversed-transaction" },
          { title: "Sales Report", url: "/user/salesreport" },
          { title: "Statement of Account", url: "/user/account-statement" },
        ],
      },
      {
        title: "Commission",
        url: "/user/commission/commission-list",
        icon: Percent,
        sub: [
          { title: "Commission List", url: "/user/commission/commission-list" },
          { title: "Commission Records", url: "/user/commission/commission-record" },
        ],
      },
    ],
  },
  { title: "Buy and send", items: [giftVouchers, myEsims, myNumbers, myPeople, neverRunOut] },
  {
    title: "Earn more",
    items: [
      { title: "Refer and Earn", url: "/user/refer", icon: UserPlus },
      { title: "Upgrade to Reseller", url: "/user/upgrade", icon: Store },
    ],
  },
  {
    title: "Your account",
    items: [
      {
        title: "Settings",
        url: "/user/settings",
        icon: Settings,
        sub: [
          { title: "Security and PIN", url: "/user/settings" },
          { title: "Profile", url: "/user/profile" },
          { title: "KYC", url: "/user/kyc" },
          { title: "API Documentation", url: "/user/documentation" },
        ],
      },
      {
        title: "Help",
        url: "/user/help",
        icon: LifeBuoy,
        sub: [
          { title: "Contact us", url: "/user/help" },
          { title: "FAQ", url: "/user/help/faq" },
          { title: "Social media", url: "/user/help/social" },
        ],
      },
    ],
  },
];

/** New services stay out of sight until staff turn them on. Someone who already bought keeps My eSIMs or My numbers. */
export const isShown = (item: MenuItem, isOff: (service?: ShopService) => boolean, owns = false) => !item.service || !OFF_UNTIL_ON.includes(item.service) || !isOff(item.service) || (owns && (item === myEsims || item === myNumbers));

/** Pages that open as a pop-up over the home page. */
export const SERVICE_URLS = PRODUCTS.filter((p) => ![giftVouchers, myPeople, neverRunOut].includes(p)).map((p) => p.url);

export const isHome = (pathname: string) => pathname === "/user" || SERVICE_URLS.includes(pathname);

export const isOpen = (item: MenuItem, pathname: string) =>
  item === dashboard ? isHome(pathname) : pathname === item.url || !!item.sub?.some((s) => s.url === pathname);

/** Titles for pages the menu calls something else, or does not list. */
const TITLES: Record<string, string> = {
  "/user/fundwallet": "Add money",
  "/user/transactions": "Transactions",
  "/user/transactions/pending-transaction": "Pending transactions",
  "/user/transactions/success-transaction": "Successful transactions",
  "/user/transactions/reversed-transaction": "Reversed transactions",
  "/user/products": "All products",
  "/user/settings/change-password": "Change password",
  "/user/settings/change-transaction-pin": "Change your PIN",
  "/user/settings/reset-transaction-pin": "Reset your PIN",
  "/user/buy-airtimepin/success": "Your E-Pins",
  "/user/cgBundles": "Buy CG data",
  "/user/help": "Help and chat",
  "/user/refer/history": "Friends who joined",
  "/user/commission/commission-list": "Commission",
  "/user/commission/commission-record": "Commission",
  "/user/upgrade": "Become a reseller",
};

export const titleOf = (pathname: string) => {
  if (TITLES[pathname]) return TITLES[pathname];
  const items = MENU_GROUPS.flatMap((g) => g.items);
  return [...items.flatMap((i) => i.sub ?? []), ...items, ...PRODUCTS].find((i) => i.url === pathname)?.title ?? "PlanetF";
};

/** Where the Back arrow on a phone goes: one level up. */
export const backFrom = (pathname: string) =>
  ["/user/refer", "/user/settings", "/user/help", "/user/fundwallet", "/user/transactions"].find((parent) => pathname.startsWith(`${parent}/`)) ?? "/user";

export const EVERY_PAGE: MenuItem[] = [
  ...PRODUCTS,
  ...MENU_GROUPS.flatMap((g) => g.items.flatMap((i) => (i.sub ? i.sub.map((s) => ({ ...s, icon: i.icon })) : [i]))),
].filter((p, i, all) => all.findIndex((o) => o.url === p.url) === i);
