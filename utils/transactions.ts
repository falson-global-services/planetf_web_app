import type { Transactions } from "@/types/transaction";
import { toPlanView } from "@/utils/data/plans";
import { normalisePhone, Person } from "@/utils/refills";
import { format, isSameYear, isToday } from "date-fns";
import { ArrowDownLeft, BadgeCheck, Gift, Globe, GraduationCap, LucideIcon, MessageSquareText, Percent, Receipt, RotateCcw, Trophy, Wallet, Zap } from "lucide-react";

/** The backend writes company names in capitals. */
const WORDS: Record<string, string> = {
  DATA: "Data", AIRTIME: "Airtime", ELECTRICITY: "Electricity", GLO: "Glo", AIRTEL: "Airtel", "9MOBILE": "T2", GOTV: "GOtv", DSTV: "DStv",
  STARTIMES: "StarTimes", SHOWMAX: "Showmax", TV: "TV", FIBRE: "FibreX", TRANSFER: "Transfer", COMMISSION: "Commission",
};

export const niceName = (name = "") => {
  const text = name
    .replace(/mtn[-_ ]?fibre/i, "MTN FIBRE")
    .split(" ")
    .map((w) => WORDS[w.toUpperCase()] ?? w)
    .join(" ")
    .replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Wallet funding, gift vouchers and so on have no company logo, so they get a plain icon. */
export const iconForTransaction = (name = ""): LucideIcon => {
  const words = name.toLowerCase();
  if (/revers|refund/.test(words)) return RotateCcw;
  if (/^esim/.test(words)) return Globe;
  if (/^virtual number/.test(words)) return MessageSquareText;
  if (/fund|deposit/.test(words)) return ArrowDownLeft;
  if (/withdraw|transfer|charge/.test(words)) return Wallet;
  if (/commission|bonus/.test(words)) return Percent;
  if (/gift|voucher|giveaway/.test(words)) return Gift;
  if (/education|result|waec|neco|nabteb|jamb/.test(words)) return GraduationCap;
  if (/bet/.test(words)) return Trophy;
  if (/verif|biz/.test(words)) return BadgeCheck;
  if (/[a-z]+edc|electric/.test(words)) return Zap;
  return Receipt;
};

/** "MTN 2GB Monthly on 08031234567" says what was bought and who it was for. A token can follow after a dash. */
export const splitDescription = (description = "") => {
  const found = description.match(/^(.*\S)\s+on\s+(\S+)(?:\s+-\s.*)?$/i);
  return found ? { what: found[1], number: found[2] } : { what: description, number: "" };
};

export const personFor = (number: string, people: Person[] = []) => {
  const phone = normalisePhone(number);
  return phone ? people.find((p) => normalisePhone(p.phone) === phone)?.name : undefined;
};

/** The short line under a transaction: "2GB for Mum". */
export const detailOf = (t: Transactions, people?: Person[]) => {
  const { what, number } = splitDescription(t.description);
  if (!number) return what;
  const short = /data/i.test(t.name) ? toPlanView({ name: what } as never).title : what;
  return `${short} for ${personFor(number, people) ?? number}`;
};

export const shortDate = (iso: string) => {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "";
  return format(date, isToday(date) ? "HH:mm" : isSameYear(date, new Date()) ? "d MMM" : "d MMM yyyy");
};

const HOUR = 60 * 60 * 1000;

/** An order like this one (same number, same amount) from the last two days that is still waiting. */
export const stillPending = (transactions: Transactions[] = [], number: string, amount: number) =>
  transactions.find(
    (t) =>
      /pending|in ?progress|processing|submitted/i.test(t.status) &&
      Number(t.amount) === amount &&
      splitDescription(t.description).number === number &&
      Date.now() - new Date(t.created_at).getTime() < 48 * HOUR
  );

export interface PastNumber {
  number: string;
  what: string;
  name: string;
}

/** Numbers this customer bought the same thing for before, newest first. */
export const usedBefore = (transactions: Transactions[] = [], kind: RegExp): PastNumber[] => {
  const seen = new Set<string>();
  return transactions.flatMap((t) => {
    const { what, number } = splitDescription(t.description);
    if (!number || number.includes(",") || !kind.test(t.name) || seen.has(number)) return [];
    seen.add(number);
    return [{ number, what, name: t.name }];
  });
};
