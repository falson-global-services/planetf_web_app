import {
  BadgeCheck, Banknote, Code2, Gift, GraduationCap, Home, LayoutGrid, LifeBuoy, LucideIcon, Percent, Receipt, Repeat,
  Settings, ShieldCheck, Smartphone, Store, Ticket, Tv, User, UserPlus, Users, Wallet, Wifi, Zap,
} from "lucide-react";

export type MenuItem = { title: string; url: string; icon: LucideIcon; isNew?: boolean; sub?: { title: string; url: string }[] };

export const TRANSFER_URL = "/user/wallet-transfer";

const giftVouchers: MenuItem = { title: "Gift Vouchers", url: "/user/gift-vouchers", icon: Gift, isNew: true };
const myPeople: MenuItem = { title: "My People", url: "/user/my-people", icon: Users, isNew: true };
const neverRunOut: MenuItem = { title: "Never run out", url: "/user/never-run-out", icon: Repeat, isNew: true };

/** Everything a customer can buy. Phones show the first three on the home page, and the rest under More. */
export const PRODUCTS: MenuItem[] = [
  { title: "Airtime", url: "/user/buy-airtime", icon: Smartphone },
  { title: "Data", url: "/user/buy-data", icon: Wifi },
  { title: "Electricity", url: "/user/buy-electricity", icon: Zap },
  { title: "TV", url: "/user/buy-tv", icon: Tv },
  { title: "Education", url: "/user/result-checker", icon: GraduationCap },
  { title: "E-Pin", url: "/user/buy-airtimepin", icon: Ticket },
  giftVouchers,
  { title: "Airtime to Cash", url: "/user/airtime-converter", icon: Banknote },
  { title: "Transfer to Wallet", url: TRANSFER_URL, icon: Wallet },
  { title: "Biz Verification", url: "/user/biz-verification", icon: BadgeCheck },
  myPeople,
  neverRunOut,
];

const dashboard: MenuItem = { title: "Dashboard", url: "/user", icon: Home };
const wallets: MenuItem = {
  title: "Wallets",
  url: "/user/fundwallet",
  icon: Wallet,
  sub: [
    { title: "Fund Wallet", url: "/user/fundwallet" },
    { title: "CG Transfer", url: "/user/cgtransfer" },
    { title: "CG Wallet", url: "/user/cgwallet" },
  ],
};
const commission: MenuItem = {
  title: "Commission",
  url: "/user/commission/commission-list",
  icon: Percent,
  sub: [
    { title: "Commission List", url: "/user/commission/commission-list" },
    { title: "Commission Records", url: "/user/commission/commission-record" },
  ],
};
const transactions: MenuItem = {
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
};

/** The links across the top on a computer. */
export const TOP_LINKS = [dashboard, wallets, transactions, commission, myPeople, neverRunOut, giftVouchers];

export const ACCOUNT_LINKS: MenuItem[] = [
  { title: "Profile", url: "/user/profile", icon: User },
  { title: "KYC", url: "/kyc-verify", icon: ShieldCheck },
  { title: "Settings", url: "/user/settings", icon: Settings },
  {
    title: "Help",
    url: "/user/help",
    icon: LifeBuoy,
    sub: [
      { title: "FAQ", url: "/user/help/faq" },
      { title: "Social media", url: "/user/help/social" },
    ],
  },
];

/** Every page, for the phone menu and the bottom of the page on a computer. */
export const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  { title: "Money", items: [wallets, commission] },
  { title: "Buy and send", items: [{ title: "Products", url: "/user/products", icon: LayoutGrid }, giftVouchers, myPeople, neverRunOut] },
  { title: "Records", items: [transactions] },
  {
    title: "Earn more",
    items: [
      { title: "Upgrade to Reseller", url: "/user/upgrade", icon: Store },
      { title: "Refer and Earn", url: "/user/refer", icon: UserPlus },
      { title: "API Documentation", url: "/user/documentation", icon: Code2 },
    ],
  },
  { title: "Your account", items: ACCOUNT_LINKS },
];

export const isOpen = (item: MenuItem, pathname: string) =>
  pathname === item.url || !!item.sub?.some((s) => s.url === pathname);
