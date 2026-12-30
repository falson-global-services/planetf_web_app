"use client";

import { Chevron, Field, IconTile, Row, Rows } from "@/components/calm/ui";
import { ModalShell } from "@/components/modals/ModalShell";
import { useState } from "react";
import { EVERY_PAGE } from "./menu";
import { useShown } from "./useShown";

/** Other words people type for a page. */
const ALSO: Record<string, string> = {
  "/user/fundwallet": "add money deposit top up wallet bank",
  "/user/buy-data": "bundle internet fibrex fibre mtn airtel glo t2 9mobile gifting",
  "/user/buy-airtime": "recharge card credit vtu",
  "/user/buy-electricity": "light nepa meter token prepaid postpaid",
  "/user/buy-tv": "cable gotv dstv startimes showmax decoder",
  "/user/buy-esim": "esim travel abroad roaming international global sim data",
  "/user/esims": "travel abroad install qr usage",
  "/user/buy-number": "foreign number usa uk otp code sms verification whatsapp telegram",
  "/user/virtual-numbers": "otp code sms verification foreign",
  "/user/result-checker": "waec neco nabteb exam result",
  "/user/buy-airtimepin": "recharge card printing",
  "/user/wallet-transfer": "send money bonus commission",
  "/user/settings": "password pin security 2fa",
  "/user/transactions": "history receipt",
  "/user/wrap": "year recap wrapped planet crown persona",
  "/user/help": "whatsapp support call email chat",
};

export const FindPage = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [text, setText] = useState("");
  const words = text.trim().toLowerCase();
  const isShown = useShown();
  const found = EVERY_PAGE.filter((p) => isShown(p) && `${p.title} ${ALSO[p.url] ?? ""}`.toLowerCase().includes(words));
  const close = () => {
    setText("");
    onClose();
  };

  return (
    <ModalShell isOpen={open} onClose={close} title="Find anything">
      <div className="flex flex-col gap-2 pb-5">
        <Field label="What are you looking for?" type="search" autoFocus autoComplete="off" placeholder="Data, receipt, PIN" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="h-[46dvh] overflow-y-auto">
          {found.length ? (
            <Rows>
              {found.map((p) => (
                <Row
                  key={p.url}
                  href={p.url}
                  onClick={close}
                  lead={<IconTile icon={p.icon} />}
                  title={p.title}
                  end={<Chevron />}
                />
              ))}
            </Rows>
          ) : (
            <p role="status" className="py-6 text-center text-pf-muted">
              We couldn&apos;t find that. Try another word.
            </p>
          )}
        </div>
      </div>
    </ModalShell>
  );
};
