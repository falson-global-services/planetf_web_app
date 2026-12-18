import type { DataPlan } from "@/types/data";

export type PlanGroupKey = "day" | "week" | "month" | "long" | "other";

/** A plan ready to show: its size, how long it lasts, and anything else its name says. */
export interface PlanView extends DataPlan {
  title: string;
  lasts: string | null;
  note: string;
  group: PlanGroupKey;
}

export const PLAN_GROUPS: { key: PlanGroupKey; label: string }[] = [
  { key: "day", label: "Daily" },
  { key: "week", label: "Weekly" },
  { key: "month", label: "Monthly" },
  { key: "long", label: "Longer" },
  { key: "other", label: "Other" },
];

const SIZE = String.raw`\d+(?:\.\d+)?\s*(?:GB|MB|TB)\b`;
const SIZES = new RegExp(`${SIZE}(?:\\s*\\+\\s*${SIZE})*`, "i");
const LENGTH = /\+?\s*\b(\d+)\s*-?\s*(hour|night|day|week|month)s?\b/i;
const DAYS_IN: Record<string, number> = { hour: 1 / 24, night: 1, day: 1, week: 7, month: 30 };
const WORDS: [RegExp, number][] = [
  [/\b(daily)\b/i, 1],
  [/\b(weekly)\b/i, 7],
  [/\b(monthly)\b/i, 30],
  [/\b(yearly)\b/i, 365],
];
const SAVED_AS: Record<string, number> = { daily: 1, weekly: 7, monthly: 30, yearly: 365 };

/**
 * A length written in the name ("2 Weeks") is trusted before the saved duration: some 2-week plans are saved as monthly.
 * "yearly" is only believed when the name says so too, because the backend saves anything it can't place as yearly.
 */
const readLength = (name: string, duration?: string): { days: number | null; text: string | null; from?: string } => {
  const found = name.match(LENGTH);
  if (found) {
    const n = Number(found[1]);
    const unit = found[2].toLowerCase();
    return { days: n * DAYS_IN[unit], text: `${n} ${unit}${n === 1 ? "" : "s"}`, from: found[0] };
  }
  const word = WORDS.find(([pattern]) => pattern.test(name));
  const saved = duration === "yearly" ? undefined : SAVED_AS[duration ?? ""];
  const days = saved ?? word?.[1] ?? null;
  if (days === null) return { days, text: null };
  return { days, text: days === 365 ? "1 year" : `${days} day${days === 1 ? "" : "s"}`, from: word && word[1] === days ? name.match(word[0])![0] : undefined };
};

const groupOf = (days: number | null): PlanGroupKey =>
  days === null ? "other" : days <= 3 ? "day" : days <= 15 ? "week" : days <= 31 ? "month" : "long";

export const toPlanView = (plan: DataPlan & { duration?: string }): PlanView => {
  const name = plan.name.replace(/\s+/g, " ").replace(/\]/g, ")").trim();
  const length = readLength(name, plan.duration);
  const size = name.match(SIZES)?.[0];
  // "N500 1.55 GB 7 Days": the leading N500 is only the old price
  let rest = name.replace(/^N\d+\s+/, "");
  if (length.from) rest = rest.replace(length.from, " ");
  if (LENGTH.test(name)) rest = rest.replace(/\b(daily|weekly|monthly|yearly)\b/i, " ");
  if (size) rest = rest.replace(size, " ");
  rest = rest
    .replace(/\b(data plan|plan|bundle)\b/gi, " ")
    .replace(/\((\s*)\)/g, " ")
    .replace(/\((?![^)]*\))/g, " ") // a bracket the backend cut short
    .replace(/\s+/g, " ")
    .replace(/\( | \)/g, (m) => m.trim())
    .replace(/^[\s+,-]+|[\s+,-]+$/g, "")
    .replace(/^\(([^()]*)\)$/, "$1");
  const title = size ? size.replace(/(\d)\s+(GB|MB|TB)/gi, "$1$2").replace(/\.0(?=(GB|MB|TB))/gi, "").toUpperCase() : rest.length > 3 ? rest : name;
  return { ...plan, title, lasts: length.text, note: size && !/^\d*$/.test(rest) ? rest : "", group: groupOf(length.days) };
};

export const planLine = (p: PlanView) => [p.title, p.lasts].filter(Boolean).join(", ");

/** Finds plans by size ("2GB"), price ("750") or any word in the name. */
export const matchesPlan = (p: PlanView, query: string) => {
  const q = query.toLowerCase().replace(/[₦,\s]/g, "");
  if (!q) return true;
  const title = p.title.toLowerCase().replace(/\s/g, "");
  if (/^\d+(\.\d+)?(gb|mb|tb)?$/.test(q)) return title.startsWith(q) || String(Math.round(Number(p.price))).startsWith(q);
  return p.name.toLowerCase().replace(/\s/g, "").includes(q);
};

/**
 * The plans shown first under Gifting, by their code. Change these when other plans sell better. A code that is no
 * longer on sale is skipped, and the Popular tab hides itself when fewer than three are left.
 */
export const POPULAR_PLANS: Record<string, string[]> = {
  MTN: ["7_2_mtn-500mb-weekly", "7_2_mtn-1gb5mins-weekly", "7_2_mtn-25gb-2-day", "7_2_mtn-2gb2mins-monthly", "7_2_mtn-35gb-weekly", "7_2_mtn-7gb-monthly"],
  AIRTEL: ["7_3_Weekly_Plan_500", "7_3_Weekly_Plan_800", "7_3_Weekly_Plan_1500", "7_3_Monthly_Plan_1500", "7_3_Monthly_Plan_3000", "7_3_Monthly_Plan_4000"],
  GLO: ["7_8_5530", "7_8_5524", "7_8_5526", "7_8_4791", "7_8_4799", "7_8_4811"],
  "9MOBILE": ["7_7_9mobile_1_02GB_9Vs", "7_7_9mobile_1_02GB", "7_7_9mobile_2_25GB", "7_7_9mobile_6_14GB", "7_7_9mobile_5_63GB", "7_7_9mobile_22_53GB"],
};

const CATEGORY_NAMES: Record<string, string> = { DG: "Gifting", HOT: "HOT 🔥", BROADBAND: "Broadband", ROUTER: "Router", AWOOF: "Awoof" };
export const categoryName = (code: string) => CATEGORY_NAMES[code.toUpperCase()] ?? code;

/** HOT first, then Gifting, then the rest as the backend sends them. */
export const sortCategories = <T extends { product_code: string }>(list: T[]) => {
  const rank = (c: string) => ({ HOT: 0, DG: 1 })[c.toUpperCase()] ?? 2;
  return [...list].sort((a, b) => rank(a.product_code) - rank(b.product_code));
};

/** 9mobile is now called T2. The backend still says 9MOBILE. */
export const networkName = (network = "") =>
  ({ MTN: "MTN", GLO: "Glo", AIRTEL: "Airtel", "9MOBILE": "T2", "MTN-FIBRE": "MTN FibreX" })[network.toUpperCase()] ?? network;
