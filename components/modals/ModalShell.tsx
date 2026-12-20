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
  /** a card in the middle on phones too, for messages that don't need a reply */
  centred?: boolean;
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
  centred,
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
    overlayClassName="fixed inset-0 z-[999] bg-[#0A222C]/50 outline-none"
    className={clsx("flex h-full w-full justify-center outline-none sm:items-center sm:px-4", centred ? "items-center px-5" : "items-end")}
  >
    <div
      className={clsx(
        billsFont.className,
        "flex max-h-[92dvh] w-full flex-col overflow-hidden bg-white text-[15px] leading-[22px] text-pf-ink sm:max-w-md sm:rounded-[22px]",
        centred ? "rounded-[22px]" : "rounded-t-3xl",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-2.5 pt-5">
        <h2 className="min-w-0 text-xl font-semibold leading-7">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pf-soft text-pf-ink transition-colors hover:bg-pf-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-y-auto px-5">{children}</div>

      {footer && <div className="flex gap-3 px-5 pb-5 pt-5">{footer}</div>}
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
      "flex min-h-[50px] items-center justify-center rounded-[14px] px-3 text-[15px] transition",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
      "disabled:cursor-not-allowed disabled:opacity-50",
      variant === "primary"
        ? "flex-[1.4] bg-primary font-semibold text-white hover:bg-pf-deep"
        : "flex-1 border border-pf-field font-semibold text-pf-ink hover:bg-pf-canvas",
      className,
    )}
  />
);
