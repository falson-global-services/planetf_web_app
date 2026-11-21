import Modal from "react-modal";
import { X } from "lucide-react";
import clsx from "clsx";
import { billsFont } from "@/components/bills/font";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** accessible name; defaults to the title */
  contentLabel?: string;
  /** called once the dialog has opened, e.g. to focus a field */
  onAfterOpen?: () => void;
  /** pinned under the scrolling body, usually the action buttons */
  footer?: React.ReactNode;
  /** false for dialogs that must not be dismissed by a stray click */
  closeOnOverlayClick?: boolean;
  children: React.ReactNode;
};

/**
 * The one modal frame used across the app: a bottom sheet on phones, a centred
 * card on larger screens. Handles the overlay, Escape, focus trap and the
 * header / close button so individual dialogs only provide content.
 */
export const ModalShell = ({
  isOpen,
  onClose,
  title,
  contentLabel,
  onAfterOpen,
  footer,
  closeOnOverlayClick = true,
  children,
}: Props) => (
  <Modal
    isOpen={isOpen}
    onRequestClose={onClose}
    onAfterOpen={onAfterOpen}
    ariaHideApp={false}
    shouldCloseOnOverlayClick={closeOnOverlayClick}
    shouldCloseOnEsc
    contentLabel={contentLabel ?? title}
    overlayClassName="fixed inset-0 z-[999] bg-slate-900/60 backdrop-blur-[2px] outline-none"
    className="flex h-full w-full items-end justify-center outline-none sm:items-center sm:px-4"
  >
    <div
      className={clsx(
        billsFont.className,
        "flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200",
      )}
    >
      <div className="flex items-center justify-between px-6 pb-2 pt-6">
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-y-auto px-6">{children}</div>

      {footer && <div className="flex gap-3 px-6 pb-6 pt-5">{footer}</div>}
    </div>
  </Modal>
);

/** Standard secondary / primary buttons for a ModalShell footer. */
export const ModalButton = ({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
}) => (
  <button
    type="button"
    {...props}
    className={clsx(
      "flex min-h-[52px] items-center justify-center rounded-xl text-base transition",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
      "disabled:cursor-not-allowed disabled:opacity-50",
      variant === "primary"
        ? "flex-[1.4] bg-primary font-semibold text-white hover:opacity-90"
        : "flex-1 border border-slate-300 font-medium text-slate-700 hover:bg-slate-50",
      className,
    )}
  />
);
