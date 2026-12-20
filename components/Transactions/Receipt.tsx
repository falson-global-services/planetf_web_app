"use client";

import { BigCode, Button, Card, copyText, CopyButton, KeyValue, KeyValues, Logo, money, Status } from "@/components/calm/ui";
import { Switch } from "@/components/ui/switch";
import { useUser } from "@/hooks/auth/useUser";
import { usePeople } from "@/hooks/queries/usePeople";
import { useGetSupport } from "@/hooks/queries/useGetSupport";
import logo from "@/images/planetf-.png";
import { FullTransaction, readReceipt } from "@/utils/receipt";
import { iconForTransaction, niceName, personFor, splitDescription } from "@/utils/transactions";
import { format } from "date-fns";
import { FileDown, Flag, ImageDown } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";

const COPYABLE = ["Phone number", "Card or meter number", "Smart card number", "FibreX number", "PlanetF reference"];

const withCopy = (rows: KeyValue[]): KeyValue[] =>
  rows.map(([label, value]) =>
    value && COPYABLE.includes(label)
      ? [
          label,
          <span key={label} className="inline-flex items-center gap-1.5 [overflow-wrap:anywhere]">
            {value}
            <CopyButton small text={String(value)} label={`Copy ${label.toLowerCase()}`} />
          </span>,
        ]
      : [label, value]
  );

const Group = ({ title, rows }: { title: string; rows: KeyValue[] }) => (
  <section className="border-t border-dashed border-pf-field px-4 pb-1.5 pt-3.5 sm:px-5">
    <h3 className="text-sm font-semibold text-primary">{title}</h3>
    <KeyValues rows={withCopy(rows)} />
  </section>
);

const Hide = ({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) => (
  <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 font-medium">
    {label}
    <Switch checked={on} onCheckedChange={onChange} aria-label={label} className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-[#8FA0A6]" />
  </label>
);

/** The receipt itself, what to leave off it, and the ways to save it. ReceiptDialog puts it on screen. */
export const Receipt = ({ action: t }: { action: FullTransaction }) => {
  const { data: user } = useUser();
  const { data: people } = usePeople();
  const { data: support } = useGetSupport();
  const paper = useRef<HTMLDivElement>(null);
  const [hide, setHide] = useState({ paid: false, product: false, customer: false, balance: true });
  const [saving, setSaving] = useState<"image" | "pdf" | null>(null);

  const view = readReceipt(t, personFor(splitDescription(t.description).number, people));
  const status = t.status?.toLowerCase();
  const isCommission = view.kind === "commission";
  const reversed = status === "reversed" || status === "failed" || status === "cancelled";
  const date = new Date(t.created_at);
  const hasCustomer = !!(view.customerName || view.customerAddress);
  const hasBalance = t.i_wallet !== undefined && t.f_wallet !== undefined;
  const name = `planetf-receipt-${t.ref ?? t.id}`;
  const paidWith = t.serverlog?.payment_method;

  const save = async (as: "image" | "pdf") => {
    if (!paper.current) return;
    setSaving(as);
    try {
      const [{ default: html2canvas }, { default: JsPdf }] = await Promise.all([import("html2canvas"), import("jspdf")]);
      const canvas = await html2canvas(paper.current, { scale: 2, backgroundColor: "#ffffff" });
      if (as === "image") {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `${name}.png`;
        link.click();
      } else {
        // One page, however long the receipt is
        const pdf = new JsPdf("p", "mm", "a4");
        const scale = Math.min(120 / canvas.width, 277 / canvas.height);
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", (210 - canvas.width * scale) / 2, 10, canvas.width * scale, canvas.height * scale);
        pdf.save(`${name}.pdf`);
      }
      toast.success("Receipt saved");
    } catch {
      toast.error("We couldn't save the receipt. Please try again.");
    }
    setSaving(null);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div ref={paper} id="receipt" className="overflow-hidden rounded-[18px] border border-pf-line bg-white">
        <div className="flex items-center justify-between gap-3 bg-primary px-4 py-3.5 text-white sm:px-5">
          <span className="flex items-center gap-2.5 font-bold">
            {/* unoptimized: html2canvas crops pictures that have a srcset */}
            <Image unoptimized src={logo} alt="" width={34} height={34} className="rounded-full bg-white" />
            PLANETF
          </span>
          <span className="text-sm">Payment receipt</span>
        </div>
        <div className="flex flex-col items-center px-4 pb-4 pt-4 text-center sm:px-5">
          <Logo name={t.name ?? ""} icon={iconForTransaction(t.name)} size={56} forSaving />
          <p className="mt-2 font-semibold">{niceName(t.name)}</p>
          {!(hide.paid && hide.product) && <p className="text-[32px] font-bold leading-[42px] tabular-nums">{money(t.amount)}</p>}
          <Status>{t.status}</Status>
          {!isNaN(date.getTime()) && <p className="text-[13px] leading-[19px] text-pf-muted">{format(date, "d MMM yyyy, HH:mm")}</p>}
          {reversed && (
            <p className="mt-3 w-full rounded-[14px] bg-pf-soft px-3.5 py-2.5 text-left text-sm">
              This purchase did not go through. {status === "reversed" ? `${money(t.amount)} is back in your wallet.` : "If money left your wallet, it will be returned."}
            </p>
          )}
        </div>

        {(view.token || !!view.epins.length) && (
          <section className="flex flex-col gap-2 border-t border-dashed border-pf-field px-4 py-4 sm:px-5">
            {view.token && (
              <>
                <BigCode label={view.kind === "education" ? "Pin" : "Token"} value={view.token} />
                {view.kind === "electricity" && <p className="text-[13px] leading-[19px] text-pf-muted">Type this token into your meter{view.units ? ` to load ${view.units} units` : ""}.</p>}
              </>
            )}
            {view.epins.map((pin, i) => (
              <div key={`${pin.serial}${i}`}>
                <BigCode label={view.epins.length > 1 ? `E-Pin ${i + 1}` : "E-Pin"} value={pin.pin} />
                <p className="px-1 pt-1 text-[13px] leading-[19px] text-pf-muted">{[pin.network, pin.amount && `₦${pin.amount}`, pin.serial && `Serial ${pin.serial}`].filter(Boolean).join(", ")}</p>
              </div>
            ))}
          </section>
        )}

        {view.groups.map((g) => (!(g.about === "customer" && hide.customer) ? <Group key={g.title} title={g.title} rows={g.rows} /> : null))}

        <Group
          title="Payment"
          rows={
            isCommission
              ? [["Bonus amount", money(t.amount)]]
              : [
                  ["Product amount", !hide.product && money(t.amount)],
                  ["Amount paid", !hide.paid && money(t.amount)],
                  ["Cashback", Number(t.commission) > 0 && !hide.paid && money(t.commission)],
                  ["VAT", !hide.paid && money(t.vat || 0)],
                  ["Paid with", paidWith && (paidWith.toLowerCase() === "wallet" ? "Main wallet" : paidWith)],
                  ["Balance before", hasBalance && !hide.balance && money(t.i_wallet)],
                  ["Balance after", hasBalance && !hide.balance && money(t.f_wallet)],
                ]
          }
        />
        <Group
          title="Reference"
          rows={[
            ["PlanetF reference", t.ref],
            ["Company reference", t.server_ref],
            ["Bought by", user?.user && [user.user.full_name, user.user.user_name && `@${user.user.user_name}`].filter(Boolean).join(", ")],
          ]}
        />
      </div>

      {!isCommission && (
        <Card className="!pb-1.5">
          <h3 className="mb-1 font-semibold">Before you share it</h3>
          <div className="divide-y divide-pf-line">
            <Hide label="Hide amount paid" on={hide.paid} onChange={(paid) => setHide({ ...hide, paid })} />
            <Hide label="Hide product amount" on={hide.product} onChange={(product) => setHide({ ...hide, product })} />
            {hasCustomer && <Hide label="Hide customer details" on={hide.customer} onChange={(customer) => setHide({ ...hide, customer })} />}
            {hasBalance && <Hide label="Hide my wallet balance" on={hide.balance} onChange={(balance) => setHide({ ...hide, balance })} />}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <Button look="line" busy={saving === "image"} disabled={!!saving} onClick={() => save("image")}>
          <ImageDown size={18} aria-hidden="true" /> Image
        </Button>
        <Button look="line" busy={saving === "pdf"} disabled={!!saving} onClick={() => save("pdf")}>
          <FileDown size={18} aria-hidden="true" /> PDF
        </Button>
        <Button
          look="line"
          className="col-span-2"
          onClick={() => {
            if (!support?.email) return copyText(String(t.ref ?? ""), "Reference copied. Send it to us in a chat.");
            window.location.href = `mailto:${support.email}?subject=${encodeURIComponent(`Problem with ${t.ref}`)}&body=${encodeURIComponent(`Reference: ${t.ref}\n${t.description}\n\nWhat went wrong: `)}`;
          }}
        >
          <Flag size={18} aria-hidden="true" /> Report a problem
        </Button>
      </div>
    </div>
  );
};
