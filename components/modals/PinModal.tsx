"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { OtpBoxes } from "@/components/Form/OtpBoxes";
import { ModalButton, ModalShell } from "@/components/modals/ModalShell";
import { Spinner } from "@/components/Spinner";

export const PIN_LENGTH = 4;

type Props = {
  isOpen: boolean;
  /** cancel / dismiss */
  onClose: () => void;
  onSubmit: (pin: string) => void;
  /** shows a spinner on the button and locks the field while a request runs */
  isSubmitting?: boolean;
  /** e.g. "Incorrect PIN" */
  error?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
};

/** Transaction PIN entry: masked OTP boxes with a show/hide toggle. */
export const PinModal = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  error,
  title = "Transaction PIN",
  description = `Enter your ${PIN_LENGTH}-digit PIN to authorise this payment.`,
  confirmLabel = "Confirm",
}: Props) => {
  const [pin, setPin] = useState("");
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const complete = pin.length === PIN_LENGTH;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (complete && !isSubmitting) onSubmit(pin);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      // the dialog steals focus when it opens; hand it to the first box
      onAfterOpen={() => requestAnimationFrame(() => inputRef.current?.focus())}
      closeOnOverlayClick={false}
    >
      <form onSubmit={handleSubmit} className="flex flex-col items-center pb-6 pt-2">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <LockKeyhole size={26} aria-hidden="true" />
        </span>
        <p className="mt-4 max-w-[18rem] text-center text-sm text-slate-500">{description}</p>

        <div className="mt-6">
          <OtpBoxes
            value={pin}
            onChange={setPin}
            length={PIN_LENGTH}
            masked={!visible}
            invalid={!!error}
            disabled={isSubmitting}
            label="Transaction PIN"
            inputRef={inputRef}
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-center text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-4 flex w-full items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setVisible((v) => !v);
              inputRef.current?.focus(); // keep typing without re-clicking the boxes
            }}
            aria-pressed={visible}
            className="flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            {visible ? "Hide PIN" : "Show PIN"}
          </button>
          <Link
            href="/user/settings/reset-transaction-pin"
            className="flex min-h-[44px] items-center rounded-lg px-2 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Forgot PIN?
          </Link>
        </div>

        <div className="mt-4 flex w-full gap-3">
          <ModalButton variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </ModalButton>
          <ModalButton type="submit" disabled={!complete || isSubmitting}>
            {isSubmitting ? <Spinner /> : confirmLabel}
          </ModalButton>
        </div>
      </form>
    </ModalShell>
  );
};
