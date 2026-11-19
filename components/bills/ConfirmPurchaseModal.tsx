import { Spinner } from "@/components/Spinner";
import { ModalButton, ModalShell } from "@/components/modals/ModalShell";
import type { SummaryRow } from "@/components/bills/OrderSummary";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  /** banner at the top, e.g. network logo + plan name */
  header?: React.ReactNode;
  rows: SummaryRow[];
  /** already formatted, e.g. "₦1,350.00" */
  total: string;
  /** defaults to "Total" */
  totalLabel?: string;
  confirmLabel: string;
  isSubmitting: boolean;
  onConfirm: () => void;
};

export const ConfirmPurchaseModal = ({
  isOpen,
  onClose,
  header,
  rows,
  total,
  totalLabel = "Total",
  confirmLabel,
  isSubmitting,
  onConfirm,
}: Props) => (
  <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    title="Confirm purchase"
    footer={
      <>
        <ModalButton variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </ModalButton>
        <ModalButton onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : confirmLabel}
        </ModalButton>
      </>
    }
  >
    {header && (
      <div className="my-3 flex items-center gap-3 rounded-2xl bg-primary/5 p-4">{header}</div>
    )}

    <dl className="divide-y divide-dashed divide-slate-200">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start justify-between gap-4 py-3 text-sm">
          <dt className="text-slate-500">{row.label}</dt>
          <dd className="min-w-0 break-words text-right font-medium text-slate-900">{row.value}</dd>
        </div>
      ))}
      <div className="flex items-start justify-between gap-4 py-3 text-sm">
        <dt className="text-slate-500">{totalLabel}</dt>
        <dd className="text-xl font-bold tabular-nums text-primary">{total}</dd>
      </div>
    </dl>
  </ModalShell>
);
