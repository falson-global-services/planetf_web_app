"use client";

import { billsFont } from "@/components/bills/font";
import { Skeleton } from "@/components/calm/ui";
import type { FullTransaction } from "@/utils/receipt";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import dynamic from "next/dynamic";

const Receipt = dynamic(() => import("./Receipt").then((m) => m.Receipt), { loading: () => <Skeleton className="h-[60dvh] !bg-white" /> });

export const ReceiptDialog = ({ transaction, onClose }: { transaction: FullTransaction | null; onClose: () => void }) => (
  <Dialog.Root open={!!transaction} onOpenChange={(open) => !open && onClose()}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#0A222C]/50 motion-safe:animate-in motion-safe:fade-in" />
      <Dialog.Content
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={`${billsFont.className} fixed inset-0 z-[60] mx-auto flex flex-col bg-pf-canvas text-[15px] leading-[22px] text-pf-ink outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200 sm:inset-y-6 sm:max-w-[520px] sm:overflow-hidden sm:rounded-[22px]`}
      >
        <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-3 sm:px-5 sm:pt-4">
          <Dialog.Title className="text-xl font-semibold">Receipt</Dialog.Title>
          <Dialog.Close aria-label="Close receipt" className="grid h-11 w-11 place-items-center rounded-full bg-pf-soft hover:bg-pf-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <X size={20} aria-hidden="true" />
          </Dialog.Close>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-1 sm:px-5">{transaction && <Receipt action={transaction} />}</div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
