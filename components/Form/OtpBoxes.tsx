"use client";

import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import clsx from "clsx";

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** number of boxes */
  length?: number;
  /** show dots instead of the digits (PINs) */
  masked?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** accessible name for the whole field, e.g. "Transaction PIN" */
  label: string;
  /** set to "one-time-code" for SMS / email codes so the OS can autofill */
  autoComplete?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  onComplete?: (value: string) => void;
};

/**
 * Boxed digit input (PIN / OTP). Built on `input-otp`, so typing, backspace,
 * arrow keys, paste and OS autofill all behave like one real text field.
 */
export const OtpBoxes = ({
  value,
  onChange,
  length = 4,
  masked = false,
  disabled,
  invalid,
  label,
  autoComplete = "off",
  inputRef,
  onComplete,
}: Props) => (
  <OTPInput
    ref={inputRef}
    value={value}
    onChange={onChange}
    onComplete={onComplete}
    maxLength={length}
    pattern={REGEXP_ONLY_DIGITS}
    inputMode="numeric"
    autoComplete={autoComplete}
    disabled={disabled}
    aria-label={label}
    aria-invalid={invalid}
    containerClassName={clsx(
      "flex items-center justify-center gap-3",
      disabled && "opacity-50",
    )}
    render={({ slots }) => (
      <>
        {slots.map((slot, index) => (
          <div
            key={index}
            aria-hidden="true"
            className={clsx(
              "relative flex h-16 w-14 items-center justify-center rounded-xl border bg-white text-2xl font-semibold tabular-nums text-slate-900 transition-all duration-150 sm:w-16",
              invalid ? "border-red-400" : "border-slate-300",
              slot.isActive && "z-10 border-primary ring-2 ring-primary/30",
              slot.char && !invalid && "border-slate-400",
            )}
          >
            {slot.char ? (masked ? "•" : slot.char) : null}
            {slot.hasFakeCaret && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="h-7 w-px animate-caret-blink bg-slate-900" />
              </span>
            )}
          </div>
        ))}
      </>
    )}
  />
);
