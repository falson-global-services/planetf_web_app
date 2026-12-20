"use client";

import { Button, ButtonLink, CopyButton, Logo, networkName, Page } from "@/components/calm/ui";
import { useAirtimePinStore } from "@/store/useAirtimeStore";
import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface Pin {
  id?: string | number;
  network: string;
  amount: string | number;
  pin: string;
  serial?: string;
  expiry?: string;
}

/** The pins just bought, ready to print and sell. They stay on the receipt in Transactions too. */
const YourPins = () => {
  const router = useRouter();
  const { response, clearResponse } = useAirtimePinStore();
  const sheet = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const pins: Pin[] = Array.isArray(response?.data) ? response.data : [];

  useEffect(() => {
    if (!response) router.replace("/user/buy-airtimepin");
  }, [response, router]);
  if (!response) return null;

  const print = async () => {
    if (!sheet.current) return;
    setSaving(true);
    try {
      const [{ default: html2canvas }, { default: JsPdf }] = await Promise.all([import("html2canvas"), import("jspdf")]);
      const pdf = new JsPdf("p", "mm", "a4");
      // Card by card, two in a row, so the end of a page never cuts a pin in half
      const cards = Array.from(sheet.current.children) as HTMLElement[];
      let y = 8;
      for (let i = 0; i < cards.length; i += 2) {
        const row = await Promise.all(cards.slice(i, i + 2).map((c) => html2canvas(c, { scale: 2, backgroundColor: "#ffffff" })));
        const heights = row.map((c) => (c.height * 93) / c.width);
        if (y + Math.max(...heights) > 290) {
          pdf.addPage();
          y = 8;
        }
        row.forEach((c, n) => pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 9 + n * 99, y, 93, heights[n]));
        y += Math.max(...heights) + 5;
      }
      pdf.save("planetf-epins.pdf");
    } catch {
      toast.error("We couldn't make the PDF. Please try again.");
    }
    setSaving(false);
  };

  return (
    <Page>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-pf-muted">{response?.message || "Your pins are ready. Print them or copy them."}</p>
        <div className="grid shrink-0 grid-cols-2 gap-2.5">
          <Button onClick={print} busy={saving} disabled={!pins.length} className="!px-4">
            <Printer size={18} aria-hidden="true" /> Print
          </Button>
          <ButtonLink look="line" href="/user" onClick={clearResponse} className="!px-4">
            Home
          </ButtonLink>
        </div>
      </div>
      <div ref={sheet} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {pins.map((p, i) => (
          <section key={p.serial ?? i} className="rounded-[18px] border border-pf-line bg-white p-4">
            <div className="flex items-center gap-3">
              <Logo name={p.network} size={40} forSaving />
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{networkName(p.network)} airtime</h2>
                <p className="text-[13px] text-pf-muted">PlanetF</p>
              </div>
              <span className="text-lg font-bold">₦{p.amount}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-[14px] bg-pf-soft py-2 pl-3.5 pr-1.5">
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-pf-muted">Pin</span>
                <span className="block text-lg font-semibold tracking-wide [overflow-wrap:anywhere]">{p.pin}</span>
              </span>
              <CopyButton text={p.pin} label={`Copy pin ${i + 1}`} />
            </div>
            <p className="mt-2 text-[13px] leading-[19px] text-pf-muted">{[p.serial && `Serial ${p.serial}`, p.expiry && `Expires ${p.expiry}`].filter(Boolean).join(". ")}</p>
          </section>
        ))}
      </div>
    </Page>
  );
};

export default YourPins;
