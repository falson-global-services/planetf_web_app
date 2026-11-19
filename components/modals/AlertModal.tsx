"use client";

import { useRef } from "react";
import Modal from "react-modal";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import clsx from "clsx";
import { billsFont } from "@/components/bills/font";

export type AlertIcon = "success" | "error" | "warning" | "info";
export type DismissReason = "cancel" | "esc" | "backdrop";

type Props = {
  isOpen: boolean;
  icon: AlertIcon;
  title: string;
  /** plain text or simple nodes; long server messages scroll instead of stretching the card */
  message?: React.ReactNode;
  confirmLabel?: string;
  /** when set, a secondary button is shown */
  cancelLabel?: string;
  onConfirm: () => void;
  /** Cancel button, Escape and (if allowed) overlay click */
  onDismiss: (reason: DismissReason) => void;
  closeOnOverlayClick?: boolean;
};

const TONES: Record<AlertIcon, { Icon: typeof Info; circle: string; ring: string; icon: string }> = {
  success: { Icon: CheckCircle2, circle: "bg-emerald-50", ring: "ring-emerald-100", icon: "text-emerald-600" },
  error: { Icon: XCircle, circle: "bg-red-50", ring: "ring-red-100", icon: "text-red-600" },
  warning: { Icon: AlertTriangle, circle: "bg-amber-50", ring: "ring-amber-100", icon: "text-amber-600" },
  info: { Icon: Info, circle: "bg-sky-50", ring: "ring-sky-100", icon: "text-sky-600" },
};

/** Result / notice dialog: success, error, warning or info, with one or two actions. */
export const AlertModal = ({
  isOpen,
  icon,
  title,
  message,
  confirmLabel = "Okay",
  cancelLabel,
  onConfirm,
  onDismiss,
  closeOnOverlayClick = true,
}: Props) => {
  const confirmRef = useRef<HTMLButtonElement>(null);
  const { Icon, circle, ring, icon: iconTone } = TONES[icon];

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={(event) => onDismiss(event?.type === "keydown" ? "esc" : "backdrop")}
      // the dialog steals focus when it opens; put it on the primary action so Enter confirms
      onAfterOpen={() => requestAnimationFrame(() => confirmRef.current?.focus())}
      ariaHideApp={false}
      shouldCloseOnOverlayClick={closeOnOverlayClick}
      shouldCloseOnEsc
      role="alertdialog"
      contentLabel={title}
      overlayClassName="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-[2px] outline-none"
      className="flex h-full w-full items-center justify-center px-4 outline-none"
    >
      <div
        className={clsx(
          billsFont.className,
          "w-full max-w-sm rounded-3xl bg-white px-6 pb-6 pt-8 text-center shadow-2xl",
          "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-200",
        )}
      >
        <span
          className={clsx(
            "mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full ring-8",
            circle,
            ring,
            "motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-300",
          )}
        >
          <Icon size={36} className={iconTone} aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-xl font-semibold text-slate-900">{title}</h1>
        {message && (
          <div className="mt-2 max-h-44 overflow-y-auto break-words text-sm leading-6 text-slate-600">
            {message}
          </div>
        )}

        <div className={clsx("mt-6 flex gap-3", cancelLabel ? "flex-row" : "flex-col")}>
          {cancelLabel && (
            <button
              type="button"
              onClick={() => onDismiss("cancel")}
              className="flex min-h-[52px] flex-1 items-center justify-center rounded-xl border border-slate-300 text-base font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {cancelLabel}
            </button>
          )}
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className="flex min-h-[52px] flex-[1.4] items-center justify-center rounded-xl bg-primary text-base font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
