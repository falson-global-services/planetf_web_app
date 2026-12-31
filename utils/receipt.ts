import type { KeyValue } from "@/components/calm/ui";
import type { Transactions } from "@/types/transaction";
import { networkName, toPlanView } from "@/utils/data/plans";
import { formatAmount } from "@/utils/formatNumber";
import { cleanToken } from "@/utils/purchase";
import { niceName, splitDescription } from "@/utils/transactions";

/** A transaction as the backend sends it. Most of these are only there for some services. */
export type FullTransaction = Transactions & {
  /** what was bought: "data", "airtime", "tcommission" */
  code?: string;
  ref?: string | number;
  server_ref?: string;
  token?: string;
  commission?: string | number | null;
  vat?: string | number | null;
  user_name?: string;
  extra?: string;
  server_response?: unknown;
  serverlog?: { payment_method?: string; network?: string; phone?: string } | null;
  /** the name and address on the meter, smart card or FibreX account */
  customer?: { name?: string | null; address?: string | null } | null;
};

export interface EPin {
  pin: string;
  serial?: string;
  network?: string;
  amount?: string;
}

export interface ReceiptView {
  kind: "electricity" | "tv" | "fibre" | "data" | "airtime" | "education" | "epin" | "commission" | "other";
  token: string;
  units: string;
  epins: EPin[];
  customerName: string;
  customerAddress: string;
  /** what was bought and who it was for, in groups */
  groups: { title: string; rows: KeyValue[]; about?: "customer" }[];
}

type Loose = Record<string, any>;

/** The company's own answer is saved as text, and it is not always valid JSON. */
const parse = (raw: unknown): Loose => {
  if (raw && typeof raw === "object") return raw as Loose;
  try {
    const value = JSON.parse(String(raw));
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
};

const text = (...values: unknown[]) => {
  const found = values.find((v) => (typeof v === "string" && v.trim() && v.trim().toLowerCase() !== "null") || (typeof v === "number" && v > 0));
  return found === undefined ? "" : String(found).trim();
};

const kindOf = (t: FullTransaction, reply: Loose, number: string): ReceiptView["kind"] => {
  const name = (t.name ?? "").toLowerCase();
  if (name === "commission") return "commission";
  if (/^fn\d+/i.test(number) || /fibre/.test(name)) return "fibre";
  if (reply.data?.epins || /airtime pin/.test(name)) return "epin";
  if (/gotv|dstv|startimes|showmax/.test(name)) return "tv";
  if (/education|waec|neco|nabteb|jamb|result/.test(name)) return "education";
  if (/electric|edc\b|\bjed\b|kedco|phed|\baba\b/.test(name) || reply.disco) return "electricity";
  if (/data/.test(name)) return "data";
  if (/airtime/.test(name) && number) return "airtime";
  return "other";
};

/** "4821 0093 7716 2054 8831": groups of four are easier to read out and type into a meter. */
const spaced = (token: string) => (/^\d{12,}$/.test(token) ? token.replace(/(\d{4})(?=\d)/g, "$1 ") : token);

export const readReceipt = (t: FullTransaction, savedAs?: string): ReceiptView => {
  const reply = parse(t.server_response);
  const inner: Loose = reply.data?.transaction ?? reply.content?.transactions ?? {};
  const split = splitDescription(t.description);
  const number = text(split.number, t.serverlog?.phone);
  const kind = kindOf(t, reply, number);
  const customerName = text(t.customer?.name, reply.customerName, inner.customerName);
  const customerAddress = text(t.customer?.address, reply.customerAddress, inner.customerAddress);
  const units = text(reply.unit, reply.units, inner.unit, inner.units);
  const token = spaced(cleanToken(text(t.token, reply.token, inner.token)));
  const company = niceName(t.name);
  const base = { kind, token, units, epins: (Array.isArray(reply.data?.epins) ? reply.data.epins : []) as EPin[], customerName, customerAddress };
  const groups: ReceiptView["groups"] = [];
  const customer = (title: string, more: KeyValue[] = []) => groups.push({ title, about: "customer", rows: [["Full name", customerName], ["Address", customerAddress], ...more] });

  if (kind === "electricity") {
    const type = /postpaid/i.test(`${reply.disco ?? ""} ${t.description} ${t.name}`) ? "Postpaid" : token || /prepaid/i.test(`${reply.disco ?? ""} ${t.description} ${t.name}`) ? "Prepaid" : "";
    const phone = text(t.serverlog?.phone);
    customer("Meter owner", [["Phone number", phone !== number && phone]]);
    groups.push({ title: "Card details", rows: [["Company", company], ["Card or meter number", number], ["Meter type", type], ["Units", units && `${units} kWh`]] });
  } else if (kind === "tv") {
    customer("Customer", [["Smart card number", number]]);
    groups.push({ title: "Subscription", rows: [["Provider", company], ["Package", split.what && niceName(split.what)]] });
  } else if (kind === "fibre") {
    customer("Customer", [["FibreX number", number]]);
    const plan = toPlanView({ name: split.what } as never);
    groups.push({ title: "Plan", rows: [["Service", "MTN FibreX"], ["Speed", split.what.match(/\d+\s*[MG]bps/i)?.[0] ?? split.what], ["Lasts", plan.lasts]] });
  } else if (kind === "data" || kind === "airtime") {
    const network = t.name.split(/\s+/)[0];
    groups.push({ title: "Sent to", rows: [["Phone number", number.replace(/,/g, ", ")], ["Saved as", savedAs], ["Network", /^(mtn|glo|airtel|9mobile)$/i.test(network) && networkName(network)]] });
    if (kind === "data") {
      const plan = toPlanView({ name: split.what } as never);
      groups.push({ title: "Plan", rows: [["Data", plan.title], ["Lasts", plan.lasts], ["Includes", plan.note?.toLowerCase() !== network.toLowerCase() && plan.note]] });
    }
  } else {
    groups.push({ title: kind === "commission" ? "Commission" : "Details", rows: [["Description", t.description]] });
  }
  return { ...base, groups: groups.filter((g) => g.rows.some(([, value]) => value)) };
};

export const amountOf = (value: unknown) => `₦${formatAmount((value as number) || 0)}`;
