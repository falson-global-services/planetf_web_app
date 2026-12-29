export type EsimKind = "country" | "global" | "lifetime_365d" | "voice_sms";

/** When the days start counting: at the purchase, once installed, or at the first connection abroad. */
export type EsimStarts = "purchase" | "install" | "connection" | null;

/** Missing while the backend is older than this page. */
interface EsimDetails {
  /** countries it works in, for plans that cover several */
  covers?: string[];
  minutes?: number;
  sms?: number;
  starts?: EsimStarts;
}

export interface EsimPlan extends EsimDetails {
  code: string;
  name: string;
  country: string | null;
  label: string;
  days: number;
  price: number;
  /** false: it cannot be returned, even when it was never installed */
  refund?: boolean;
}

export interface EsimShopFront {
  kinds: { id: EsimKind; label: string }[];
  places: { code: string; from: number; plans: number }[];
  popular: string[];
}

export interface MyEsim extends EsimDetails {
  kind?: EsimKind | null;
  /** the phone number that came with it */
  number?: string | null;
  id: number;
  ref: string;
  name: string;
  country: string | null;
  label: string;
  days: number;
  price: number;
  status: "preparing" | "ready" | "active" | "ended" | "refund_asked" | "refunded";
  total_mb: number;
  left_mb: number;
  ends_at: string | null;
  checked_at: string | null;
  can_topup: boolean;
  can_refund: boolean;
  note: string | null;
  install?: { code: string; apple: string; qr: string };
}

let names: Intl.DisplayNames | undefined;
export const countryName = (code: string) => {
  try {
    names ??= new Intl.DisplayNames(["en"], { type: "region" });
    return names.of(code) ?? code;
  } catch {
    return code;
  }
};

export const placeOf = (e: { country: string | null; name: string }) => (e.country ? countryName(e.country) : e.name);

/** 3277 MB reads as 3.2GB. */
export const dataSize = (mb: number) => (mb >= 1024 ? `${Number((mb / 1024).toFixed(1))}GB` : `${Math.round(mb)}MB`);

export const lasts = (days: number) => (days === 1 ? "1 day" : `${days} days`);

export const callsLine = (p: { minutes?: number; sms?: number }) => [p.minutes && `${p.minutes} minutes`, p.sms && `${p.sms} SMS`].filter(Boolean).join(", ");

/** "3GB, 30 days", or "5GB, 100 minutes, 100 SMS, 30 days". A plan for calls may have no data. */
export const planLine = (p: { label: string; days: number; minutes?: number; sms?: number }) => [p.label, callsLine(p), p.days > 0 && lasts(p.days)].filter(Boolean).join(", ");

export const whenToInstall = (starts?: EsimStarts) =>
  starts === "connection"
    ? "Install it on Wi-Fi before you leave. Your days start when it first connects abroad."
    : starts === "install"
      ? "Install it on Wi-Fi just before you leave. Your days start once it is installed."
      : starts === "purchase"
        ? "Install it on Wi-Fi. Your days started when you bought it."
        : "Install it on Wi-Fi, a day or two before you leave. Some plans start counting days once installed.";
