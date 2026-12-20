"use client";

import { NewBadge } from "@/components/NewBadge";
import { networkName } from "@/utils/data/plans";
import { formatAmount } from "@/utils/formatNumber";
import { providerLogo } from "@/utils/providerLogo";
import clsx from "clsx";
import { Check, ChevronDown, ChevronRight, Copy, Info, LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useId, useState } from "react";
import { toast } from "sonner";

/** The shared pieces every customer page is built from. Colours live in tailwind.config.js under "pf". */

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

const BUTTONS = {
  primary: "bg-primary text-white hover:bg-pf-deep",
  line: "border border-pf-field bg-white text-pf-ink hover:bg-pf-canvas",
  soft: "bg-pf-soft text-primary hover:bg-pf-line",
  /** Only for adding money */
  gold: "bg-pf-gold text-pf-ink hover:bg-[#FFE04A]",
  /** Only for WhatsApp */
  whatsapp: "bg-[#0B6B45] text-white hover:bg-[#095A3A]",
  danger: "border border-[#E9C4BF] bg-white text-pf-bad hover:bg-[#FDF3F2]",
  plain: "text-primary hover:bg-pf-canvas",
};
type ButtonLook = keyof typeof BUTTONS;

export const buttonClass = (look: ButtonLook = "primary", size: "md" | "sm" = "md") =>
  clsx(
    "inline-flex items-center justify-center gap-2 rounded-[14px] text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    size === "md" ? "min-h-[50px] px-5 py-2" : "min-h-[44px] px-4 py-1.5 text-sm",
    BUTTONS[look],
    focusRing
  );

export const Busy = ({ label = "Please wait" }: { label?: string }) => (
  <>
    <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent" />
    <span className="sr-only">{label}</span>
  </>
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { look?: ButtonLook; size?: "md" | "sm"; busy?: boolean };
export const Button = ({ look, size, busy, className, children, disabled, type = "button", ...rest }: ButtonProps) => (
  <button type={type} {...rest} disabled={disabled || busy} className={clsx(buttonClass(look, size), className)}>
    {busy ? <Busy /> : children}
  </button>
);

export const ButtonLink = ({ look, size, className, ...rest }: React.ComponentProps<typeof Link> & { look?: ButtonLook; size?: "md" | "sm" }) => (
  <Link {...rest} className={clsx(buttonClass(look, size), className)} />
);

export const Card = ({ className, flush, ...rest }: React.HTMLAttributes<HTMLElement> & { flush?: boolean }) => (
  <section
    {...rest}
    className={clsx("min-w-0 rounded-[18px] border border-pf-line bg-white lg:rounded-[20px]", flush ? "px-4 py-1 lg:px-6 lg:py-2" : "p-4 lg:px-6 lg:py-[22px]", className)}
  />
);

export const CardHead = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="flex min-h-[28px] items-center justify-between gap-3">
    <h2 className="font-semibold leading-6 lg:text-base">{title}</h2>
    {children}
  </div>
);

export const TextLink = ({ className, ...rest }: React.ComponentProps<typeof Link>) => (
  <Link {...rest} className={clsx("-my-2.5 inline-flex min-h-[44px] items-center gap-1 rounded-lg text-sm font-semibold text-primary hover:underline", focusRing, className)} />
);

export const IconTile = ({ icon: Icon, className }: { icon: LucideIcon; className?: string }) => (
  <span aria-hidden="true" className={clsx("grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-pf-soft text-primary", className)}>
    <Icon size={21} strokeWidth={1.75} />
  </span>
);

/** The company's own logo, in a circle. Falls back to an icon when we have no logo for that name. */
export const Logo = ({ name, icon, size = 44, forSaving }: { name: string; icon?: LucideIcon; size?: number; /** set where html2canvas turns the page into a file: it crops pictures that have a srcset */ forSaving?: boolean }) => {
  const logo = providerLogo(name);
  // The picture's own shape, not object-contain, which html2canvas ignores
  const fit = logo ? (size * 0.68) / Math.max(logo.width, logo.height) : 0;
  const Icon = icon;
  if (!logo && Icon) return <IconTile icon={Icon} />;
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-pf-line bg-white text-xs font-semibold text-primary"
    >
      {logo ? (
        <Image src={logo} alt="" unoptimized={forSaving} style={{ width: logo.width * fit, height: logo.height * fit }} />
      ) : (
        name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase()
      )}
    </span>
  );
};

type RowProps = {
  lead?: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  end?: React.ReactNode;
  href?: string;
  onClick?: React.MouseEventHandler;
  newTab?: boolean;
  /** let long text take more than one line */
  wrap?: boolean;
  className?: string;
};

/** One line of a list: picture, title, detail, and something at the end. */
export const Row = ({ lead, title, sub, end, href, onClick, newTab, wrap, className }: RowProps) => {
  const look = clsx("flex min-h-[64px] w-full items-center gap-3 py-3 focus-visible:rounded-xl text-left", (href || onClick) && focusRing, className);
  const inner = (
    <>
      {lead}
      <span className="min-w-0 flex-1">
        <span className={clsx("block font-medium leading-[22px]", wrap ? "break-words" : "truncate")}>{title}</span>
        {sub && <span className={clsx("block text-[13px] leading-[19px] text-pf-muted", wrap ? "break-words" : "truncate")}>{sub}</span>}
      </span>
      {end}
    </>
  );
  if (href && newTab) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={look}>
        {inner}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} onClick={onClick} className={look}>
        {inner}
      </Link>
    );
  }
  return onClick ? (
    <button type="button" onClick={onClick} className={look}>
      {inner}
    </button>
  ) : (
    <div className={look}>{inner}</div>
  );
};

export const Chevron = () => <ChevronRight size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />;
export const NewAndChevron = () => (
  <>
    <NewBadge className="shrink-0" />
    <Chevron />
  </>
);

export const Rows = ({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) => (
  <div {...rest} className={clsx("divide-y divide-pf-line", className)} />
);

const GOOD = ["delivered", "success", "successful", "completed", "paid", "active", "joined", "approved", "verified"];
const WAITING = ["pending", "submitted", "processing", "waiting", "paused", "inprogress"];
const BAD = ["reversed", "failed", "cancelled", "declined", "inactive"];

export type Tone = "good" | "wait" | "bad" | "muted";
export const statusTone = (status = ""): Tone => {
  const word = status.toLowerCase();
  return GOOD.includes(word) ? "good" : WAITING.includes(word) ? "wait" : BAD.includes(word) ? "bad" : "muted";
};
const TONES: Record<Tone, string> = { good: "text-pf-good", wait: "text-pf-wait", bad: "text-pf-bad", muted: "text-pf-muted" };

export const Status = ({ children, className }: { children?: string; className?: string }) => (
  <span className={clsx("inline-flex items-center gap-1.5 text-[13px] font-medium capitalize leading-[19px]", TONES[statusTone(children)], className)}>
    <span aria-hidden="true" className="h-[7px] w-[7px] shrink-0 rounded-full bg-current" />
    {children}
  </span>
);

export const money = (value: string | number | undefined | null) => `₦${formatAmount(value ?? 0)}`;

// ---- forms

export const FieldError = ({ id, children }: { id?: string; children?: React.ReactNode }) =>
  children ? (
    <span id={id} role="alert" className="block text-[13px] leading-[19px] text-pf-bad">
      {children}
    </span>
  ) : null;

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> & {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  /** shows the ₦ sign and bigger digits */
  naira?: boolean;
  before?: React.ReactNode;
  after?: React.ReactNode;
};

const box = (error?: boolean) =>
  clsx(
    "flex min-w-0 items-center gap-2.5 rounded-[14px] border bg-white px-3.5 focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15",
    error ? "border-pf-bad" : "border-pf-field"
  );
const bare = "min-w-0 flex-1 bg-transparent text-base text-pf-ink outline-none placeholder:text-[#66787F] disabled:text-pf-muted read-only:text-pf-muted";

export const Field = React.forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, naira, before, after, className, id, ...rest },
  ref
) {
  const own = useId();
  const field = id ?? own;
  return (
    <div className={clsx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={field} className="text-sm font-medium leading-5">
        {label}
      </label>
      <span className={clsx(box(!!error), naira ? "min-h-[60px]" : "min-h-[52px]")}>
        {before}
        {naira && (
          <span aria-hidden="true" className="text-xl font-semibold">
            ₦
          </span>
        )}
        <input
          ref={ref}
          id={field}
          {...(naira && { inputMode: "numeric" as const, autoComplete: "off" })}
          {...rest}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${field}-note` : undefined}
          className={clsx(bare, naira ? "text-[22px] font-semibold" : "py-3")}
        />
        {after}
      </span>
      {error ? (
        <FieldError id={`${field}-note`}>{error}</FieldError>
      ) : (
        hint && (
          <span id={`${field}-note`} className="text-[13px] leading-[19px] text-pf-muted">
            {hint}
          </span>
        )
      )}
    </div>
  );
});

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: React.ReactNode; error?: string; before?: React.ReactNode };

/** The phone's own list picker, dressed to match. */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, hint, error, before, className, id, children, ...rest }, ref) {
  const own = useId();
  const field = id ?? own;
  return (
    <div className={clsx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={field} className="text-sm font-medium leading-5">
        {label}
      </label>
      <span className={clsx(box(!!error), "relative min-h-[52px]")}>
        {before}
        <select ref={ref} id={field} {...rest} aria-invalid={!!error} className={clsx(bare, "min-h-[50px] cursor-pointer appearance-none truncate pr-7")}>
          {children}
        </select>
        <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-3.5 text-pf-muted" />
      </span>
      {error ? <FieldError>{error}</FieldError> : hint && <span className="text-[13px] leading-[19px] text-pf-muted">{hint}</span>}
    </div>
  );
});

export const pickLook =
  "flex h-full w-full cursor-pointer rounded-[14px] border border-pf-field bg-white transition-colors hover:border-pf-muted peer-checked:border-primary peer-checked:bg-[#F1F6F8] peer-checked:shadow-[inset_0_0_0_1px_#164E63] peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50";

type PickProps = { name: string; checked: boolean; onPick: () => void; disabled?: boolean; className?: string; lookClassName?: string; children: React.ReactNode };

/** One choice out of several. A real radio button underneath, so it works with a keyboard and a screen reader. */
export const Pick = ({ name, checked, onPick, disabled, className, lookClassName, children }: PickProps) => (
  <label className={clsx("relative block min-w-0", className)}>
    <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onPick} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
    <span className={clsx(pickLook, lookClassName)}>{children}</span>
  </label>
);

export const Group = ({ label, hideLabel, className, children }: { label: string; hideLabel?: boolean; className?: string; children: React.ReactNode }) => {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={id} className={hideLabel ? "sr-only" : "text-sm font-medium leading-5"}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className={className}>
        {children}
      </div>
    </div>
  );
};

/** Two or three choices in one bar. */
export const Segments = <T extends string>({ label, options, value, onChange, className }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string }) => {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={clsx("flex rounded-[13px] bg-pf-soft p-[3px]", className)}>
      {options.map((o) => (
        <label key={o.value} className="relative min-w-0 flex-1">
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
          <span className="flex min-h-[44px] items-center justify-center rounded-[11px] px-2 text-center text-sm font-medium leading-[18px] text-pf-muted peer-checked:bg-white peer-checked:font-semibold peer-checked:text-pf-ink peer-checked:shadow-[0_1px_3px_rgba(16,39,47,.14)] peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
};

/** Filters or tabs that scroll sideways on a phone. */
export const Pills = <T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) => {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="rail">
      {options.map((o) => (
        <Pick key={o.value} name={name} checked={value === o.value} onPick={() => onChange(o.value)} className="flex-none" lookClassName="min-h-[44px] items-center whitespace-nowrap !rounded-full px-4 text-sm font-medium">
          {o.label}
        </Pick>
      ))}
    </div>
  );
};

/** Quick amounts under an amount box. */
export const QuickAmounts = ({ amounts, value, onPick }: { amounts: number[]; value: string | number | undefined; onPick: (n: number) => void }) => {
  const name = useId();
  return (
    <div role="radiogroup" aria-label="Quick amounts" className="grid grid-cols-3 gap-2">
      {amounts.map((n) => (
        <Pick key={n} name={name} checked={Number(value) === n} onPick={() => onPick(n)} lookClassName="min-h-[46px] items-center justify-center text-[15px] font-medium">
          ₦{n.toLocaleString("en-NG")}
        </Pick>
      ))}
    </div>
  );
};

/** Keeps only digits, for amount and number boxes. */
export const digits = (value: string, max = 20) => value.replace(/\D/g, "").slice(0, max);

export type KeyValue = [label: string, value: React.ReactNode];

/** Label on the left, value on the right. Empty values are left out. */
export const KeyValues = ({ rows, className }: { rows: KeyValue[]; className?: string }) => (
  <dl className={clsx("divide-y divide-pf-line text-sm leading-5", className)}>
    {rows
      .filter(([, value]) => value !== undefined && value !== null && value !== "" && value !== false)
      .map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-pf-muted">{label}</dt>
          <dd className="min-w-0 break-words text-right font-medium [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
  </dl>
);

/** The name that came back after checking a meter, card or account. */
export const Verified = ({ name, detail }: { name: string; detail?: string }) => (
  <div role="status" className="flex items-start gap-2.5 rounded-[14px] bg-[#F0F6F3] px-3.5 py-3 text-sm leading-5">
    <Check size={19} className="mt-px shrink-0 text-pf-good" aria-hidden="true" />
    <span className="min-w-0 break-words">
      <span className="block font-semibold">{name}</span>
      {detail && <span className="block text-[13px] text-pf-muted">{detail}</span>}
    </span>
  </div>
);

export const Note = ({ icon: Icon = Info, children, tone }: { icon?: LucideIcon; children: React.ReactNode; tone?: "bad" | "wait" }) => (
  <p
    role={tone === "bad" ? "alert" : undefined}
    className={clsx("flex gap-2.5 text-[13px] leading-[19px]", !tone && "text-pf-muted", tone === "bad" && "rounded-[14px] bg-[#FDF3F2] px-3.5 py-3 text-pf-bad", tone === "wait" && "rounded-[14px] bg-[#FFF8E6] px-3.5 py-3 text-pf-wait")}
  >
    <Icon size={17} className="mt-px shrink-0" aria-hidden="true" />
    <span className="min-w-0 break-words">{children}</span>
  </p>
);

export const copyText = async (text: string, what = "Copied") => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(what);
  } catch {
    toast.error("We couldn't copy it. Press and hold the text to copy it yourself.");
  }
};

export const CopyButton = ({ text, label, small }: { text: string; label: string; small?: boolean }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      data-html2canvas-ignore="true"
      aria-label={label}
      onClick={() => {
        copyText(text);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
      className={clsx("grid h-11 w-11 shrink-0 place-items-center rounded-full text-primary hover:bg-pf-line", small && "-my-3 -mr-3", focusRing)}
    >
      {done ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
    </button>
  );
};

/** A token, PIN or account number, big enough to read out. */
export const BigCode = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center gap-2 rounded-[14px] bg-pf-soft py-3 pl-3.5 pr-1.5">
    <span className="min-w-0 flex-1">
      <span className="block text-[13px] leading-[19px] text-pf-muted">{label}</span>
      <span className="block text-[19px] font-semibold leading-7 [overflow-wrap:anywhere]">{value}</span>
    </span>
    <CopyButton text={value.replace(/\s/g, "")} label={`Copy ${label.toLowerCase()}`} />
  </div>
);

export const Stepper = ({ label, value, onChange, min = 1, max }: { label: string; value: number; onChange: (n: number) => void; min?: number; max: number }) => {
  const id = useId();
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n || min)));
  const knob = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pf-soft text-xl font-semibold text-primary hover:bg-pf-line disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <span className="flex items-center gap-1">
        <button type="button" aria-label="One less" disabled={value <= min} onClick={() => set(value - 1)} className={clsx(knob, focusRing)}>
          −
        </button>
        <input id={id} inputMode="numeric" value={value} onChange={(e) => set(Number(digits(e.target.value, 3)))} className="h-11 w-14 bg-transparent text-center text-lg font-semibold outline-none focus:rounded-lg focus:ring-2 focus:ring-primary" />
        <button type="button" aria-label="One more" disabled={value >= max} onClick={() => set(value + 1)} className={clsx(knob, focusRing)}>
          +
        </button>
      </span>
    </div>
  );
};

export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden="true" className={clsx("rounded-[14px] bg-pf-soft motion-safe:animate-pulse", className)} />;

export const LoadFailed = ({ what, onRetry }: { what: string; onRetry?: () => void }) => (
  <div role="alert" className="py-3 text-pf-muted">
    {what} did not load.{" "}
    {onRetry ? (
      <button type="button" onClick={onRetry} className="min-h-[44px] font-semibold text-primary underline underline-offset-4">
        Try again
      </button>
    ) : (
      "Please refresh the page."
    )}
  </div>
);

export const Empty = ({ icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) => (
  <div className="flex flex-col items-center gap-1 px-4 py-9 text-center">
    <IconTile icon={icon} className="mb-2 !h-14 !w-14 !rounded-2xl" />
    <p className="font-semibold">{title}</p>
    <div className="max-w-sm text-sm text-pf-muted">{children}</div>
  </div>
);

/** A narrow page: forms and lists read better when they aren't stretched across a computer screen. */
export const Narrow = ({ className, ...rest }: React.HTMLAttributes<HTMLElement>) => (
  <main {...rest} className={clsx("flex w-full max-w-[720px] flex-col gap-3.5 lg:gap-5", className)} />
);
export const Page = ({ className, ...rest }: React.HTMLAttributes<HTMLElement>) => (
  <main {...rest} className={clsx("flex w-full flex-col gap-3.5 lg:gap-5", className)} />
);

export { networkName };
