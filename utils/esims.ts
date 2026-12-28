export type EsimKind = "country" | "global" | "lifetime_365d" | "voice_sms";

export interface EsimPlan {
  code: string;
  name: string;
  country: string | null;
  label: string;
  days: number;
  price: number;
}

export interface EsimShopFront {
  kinds: { id: EsimKind; label: string }[];
  places: { code: string; from: number; plans: number }[];
  popular: string[];
}

export interface MyEsim {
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

/** "3GB, 30 days". A plan for calls may have no data. */
export const planLine = (p: { label: string; days: number }) => [p.label, p.days > 0 && lasts(p.days)].filter(Boolean).join(", ");
