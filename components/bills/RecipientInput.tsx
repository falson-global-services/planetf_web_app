import { ClipboardEvent, KeyboardEvent, useRef, useState } from "react";
import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { AlertCircle, X } from "lucide-react";
import clsx from "clsx";

export const PHONE_LENGTH = 11;
const SEPARATORS = /[\s,;]+/;

const FieldMessage = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <p id={id} role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
    <AlertCircle size={14} aria-hidden="true" />
    {children}
  </p>
);

type Props = {
  isMulti: boolean;
  onModeChange: (multi: boolean) => void;
  /** react-hook-form registration for the single-number input */
  register: UseFormRegisterReturn;
  singleError?: FieldError;
  numbers: string[];
  onNumbersChange: (numbers: string[]) => void;
};

const inputBase =
  "w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

export const RecipientInput = ({
  isMulti,
  onModeChange,
  register,
  singleError,
  numbers,
  onNumbersChange,
}: Props) => {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /** Add every valid 11-digit number found in `raw`; report the rest. */
  const commit = (raw: string) => {
    const parts = raw.split(SEPARATORS).filter(Boolean);
    const valid = parts.filter((p) => new RegExp(`^\\d{${PHONE_LENGTH}}$`).test(p));
    const invalid = parts.length - valid.length;

    if (valid.length) onNumbersChange([...numbers, ...valid]);
    setDraft("");
    setError(
      invalid
        ? `${invalid} ${invalid === 1 ? "entry was" : "entries were"} skipped. Numbers must be ${PHONE_LENGTH} digits.`
        : null,
    );
  };

  const handleChange = (value: string) => {
    if (SEPARATORS.test(value)) return commit(value);
    const digits = value.replace(/\D/g, "").slice(0, PHONE_LENGTH);
    setDraft(digits);
    setError(null);
    if (digits.length === PHONE_LENGTH) commit(digits); // auto-add when complete
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === "Tab") && draft) {
      e.preventDefault();
      if (draft.length === PHONE_LENGTH) commit(draft);
      else setError(`Phone number must be ${PHONE_LENGTH} digits`);
    } else if (e.key === "Backspace" && !draft && numbers.length) {
      onNumbersChange(numbers.slice(0, -1));
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (!SEPARATORS.test(text.trim())) return; // single number: normal paste
    e.preventDefault();
    commit(text);
  };

  const removeAt = (index: number) =>
    onNumbersChange(numbers.filter((_, i) => i !== index));

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Number of recipients"
        className="inline-flex w-full gap-1 rounded-xl bg-slate-100 p-1 sm:w-fit"
      >
        {[
          { multi: false, label: "One number" },
          { multi: true, label: "Multiple numbers" },
        ].map(({ multi, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={isMulti === multi}
            onClick={() => onModeChange(multi)}
            className={clsx(
              "min-h-[44px] flex-1 rounded-lg px-4 text-sm font-medium transition-colors duration-200 sm:flex-none",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isMulti === multi
                ? "bg-white text-primary shadow-sm"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {isMulti ? (
        <div>
          <label htmlFor="data-recipients" className="mb-2 block text-sm font-medium text-slate-700">
            Phone numbers
          </label>
          <div
            onClick={() => inputRef.current?.focus()}
            className={clsx(
              "flex min-h-[56px] cursor-text flex-wrap items-center gap-2 rounded-xl border bg-white p-2 transition",
              "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20",
              error ? "border-red-400" : "border-slate-300",
            )}
          >
            {numbers.map((n, i) => (
              <span
                key={`${n}-${i}`}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 py-1 pl-3 pr-1 text-sm font-medium tabular-nums text-primary"
              >
                {n}
                <button
                  type="button"
                  aria-label={`Remove ${n}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAt(i);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </span>
            ))}
            <input
              ref={inputRef}
              id="data-recipients"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={draft}
              onChange={(e) => handleChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={numbers.length ? "Add another" : "08012345678"}
              aria-describedby="data-recipients-help"
              className="min-w-[8rem] flex-1 bg-transparent px-2 py-2 text-base text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>
          <p id="data-recipients-help" className="mt-2 text-xs text-slate-500">
            Numbers are added automatically at 11 digits. You can also paste a list.
          </p>
          {error && <FieldMessage id="data-recipients-error">{error}</FieldMessage>}
        </div>
      ) : (
        <div>
          <label htmlFor="data-number" className="mb-2 block text-sm font-medium text-slate-700">
            Phone number
          </label>
          <input
            id="data-number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={PHONE_LENGTH}
            placeholder="08012345678"
            aria-invalid={!!singleError}
            aria-describedby={singleError ? "data-number-error" : undefined}
            {...register}
            className={clsx(inputBase, "h-14 tabular-nums", singleError && "border-red-400")}
            onKeyPress={(event) => {
              if (!/^\d+$/.test(event.key)) event.preventDefault();
            }}
            onKeyUp={(event) => {
              const target = event.target as HTMLInputElement;
              if (target.value.length === PHONE_LENGTH) target.blur();
            }}
          />
          {singleError && (
            <FieldMessage id="data-number-error">{singleError.message}</FieldMessage>
          )}
        </div>
      )}
    </div>
  );
};
