import Image from "next/image";
import Modal from "react-modal";
import { X } from "lucide-react";
import clsx from "clsx";
import { Spinner } from "@/components/Spinner";
import { dataFont } from "@/components/data/font";
import { formatAmount } from "@/utils/formatNumber";
import { getNetworkImage } from "@/utils/data/networks";
import type { DataPlan } from "@/types/data";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-4 py-3 text-sm">
    <dt className="text-slate-500">{label}</dt>
    <dd className="min-w-0 break-words text-right font-medium text-slate-900">{children}</dd>
  </div>
);

type Props = {
  isOpen: boolean;
  onClose: () => void;
  plan: DataPlan | null;
  recipients: string[];
  paymentLabel: string | null;
  isSubmitting: boolean;
  onConfirm: () => void;
};

export const ConfirmDataModal = ({
  isOpen,
  onClose,
  plan,
  recipients,
  paymentLabel,
  isSubmitting,
  onConfirm,
}: Props) => {
  const unitPrice = Number(plan?.price ?? 0) || 0;
  const total = unitPrice * recipients.length;
  const networkImage = getNetworkImage(plan?.network);

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      ariaHideApp={false}
      shouldCloseOnOverlayClick
      shouldCloseOnEsc
      contentLabel="Confirm data purchase"
      overlayClassName="fixed inset-0 z-[999] bg-slate-900/60 outline-none"
      className="flex h-full w-full items-end justify-center outline-none sm:items-center sm:px-4"
    >
      <div className={clsx(dataFont.className, "flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200")}>
        <div className="flex items-center justify-between px-6 pb-2 pt-6">
          <h1 className="text-lg font-semibold text-slate-900">Confirm purchase</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6">
          <div className="my-3 flex items-center gap-3 rounded-2xl bg-primary/5 p-4">
            {networkImage && (
              <Image src={networkImage} alt="" width={44} height={44} className="rounded-full" />
            )}
            <div className="min-w-0">
              <p className="text-sm text-slate-500">{plan?.network}</p>
              <p className="truncate font-semibold text-slate-900">{plan?.name}</p>
            </div>
          </div>

          <dl className="divide-y divide-dashed divide-slate-200">
            <Row label="Recipients">{recipients.join(", ")}</Row>
            <Row label="Pay with">{paymentLabel ?? "—"}</Row>
            {recipients.length > 1 && (
              <Row label="Price each">₦{formatAmount(unitPrice)}</Row>
            )}
            <Row label="Total">
              <span className="text-xl font-bold tabular-nums text-primary">
                ₦{formatAmount(total)}
              </span>
            </Row>
          </dl>
        </div>

        <div className="flex gap-3 px-6 pb-6 pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="min-h-[52px] flex-1 rounded-xl border border-slate-300 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className={clsx(
              "flex min-h-[52px] flex-[1.4] items-center justify-center rounded-xl bg-primary text-base font-semibold text-white transition",
              "hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-70",
            )}
          >
            {isSubmitting ? <Spinner /> : "Buy data"}
          </button>
        </div>
      </div>
    </Modal>
  );
};
