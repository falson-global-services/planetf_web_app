"use client";

import { digits, Field, FieldError, Group, Logo, Pick, Skeleton } from "@/components/calm/ui";
import { usePeople, useRefills } from "@/hooks/queries/usePeople";
import { networkName } from "@/utils/data/plans";
import { networkOf, normalisePhone, Person } from "@/utils/refills";
import clsx from "clsx";
import { Contact, Plus, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useId, useRef, useState } from "react";

export const isPhone = (value: string) => /^0\d{10}$/.test(normalisePhone(value));

/** Used until the backend's own list arrives. */
const PREFIXES: Record<string, string[]> = {
  MTN: ["0703", "0704", "0706", "0707", "0803", "0806", "0810", "0813", "0814", "0816", "0903", "0906", "0913", "0916"],
  AIRTEL: ["0701", "0708", "0802", "0808", "0812", "0901", "0902", "0904", "0907", "0911", "0912"],
  GLO: ["0705", "0805", "0807", "0811", "0815", "0905", "0915"],
  "9MOBILE": ["0809", "0817", "0818", "0908", "0909"],
};

export const useNetworkOf = () => {
  const saved = useRefills().data?.networks;
  return (phone: string) => (phone.length < 4 ? "" : networkOf(phone, saved && Object.keys(saved).length ? saved : PREFIXES).toUpperCase());
};

/** The person in the address, when the customer tapped someone on the home page. */
export const usePersonInLink = () => {
  const id = Number(useSearchParams().get("person"));
  const { data: people } = usePeople();
  return id ? people?.find((p) => p.id === id) : undefined;
};

const face = "grid h-[52px] w-[52px] place-items-center rounded-full border text-base font-semibold";
const chip = "flex w-[66px] flex-none flex-col items-center gap-1.5 rounded-xl text-[13px] leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export interface Saved {
  key: string;
  label: string;
  number: string;
  /** whose logo to show on the corner */
  company?: string;
}

/** Round buttons for the people or numbers used before. */
export const SavedStrip = ({ title, items, number, onPick }: { title: string; items: Saved[]; number: string; onPick: (item: Saved | null) => void }) => {
  if (!items.length) return null;
  return (
    <div>
      <p className="mb-2 text-sm font-medium leading-5">{title}</p>
      <div className="rail sm:!-mx-6 sm:!flex-nowrap sm:!px-6">
        {items.map((item) => {
          const on = item.number === number;
          return (
            <button key={item.key} type="button" aria-pressed={on} onClick={() => onPick(item)} className={chip}>
              <span className={clsx(face, "relative", on ? "border-primary bg-[#F1F6F8] shadow-[inset_0_0_0_1px_#164E63]" : "border-pf-line")}>
                {item.label.trim().charAt(0).toUpperCase()}
                {item.company && (
                  <span className="absolute -bottom-1 -right-1.5">
                    <Logo name={item.company} size={22} />
                  </span>
                )}
              </span>
              <span className={clsx("w-full truncate text-center", on && "font-semibold text-primary")}>{item.label}</span>
            </button>
          );
        })}
        <button type="button" onClick={() => onPick(null)} className={chip}>
          <span className={clsx(face, "border-pf-line")}>
            <Plus size={20} aria-hidden="true" />
          </span>
          New
        </button>
      </div>
    </div>
  );
};

/** Android's own contact list, where the browser has one. */
type ContactsNavigator = Navigator & { contacts?: { select: (what: string[], options: object) => Promise<{ tel?: string[] }[]> } };

type PhoneFieldProps = { label: string; value: string; onChange: (phone: string) => void; error?: string; hint?: React.ReactNode; autoComplete?: string };
export const PhoneField = React.forwardRef<HTMLInputElement, PhoneFieldProps>(function PhoneField({ label, value, onChange, error, hint, autoComplete = "tel-national" }, ref) {
  const [touched, setTouched] = useState(false);
  const contacts = typeof navigator !== "undefined" ? (navigator as ContactsNavigator).contacts : undefined;
  const wrong = touched && value && !isPhone(value) ? "Enter all 11 digits, like 08031234567" : undefined;
  const clean = (text: string) => {
    const d = digits(text, 14);
    return d.length > 11 ? normalisePhone(d).slice(0, 11) : d;
  };
  return (
    <Field
      ref={ref}
      label={label}
      type="tel"
      inputMode="numeric"
      autoComplete={autoComplete}
      placeholder="08031234567"
      value={value}
      hint={hint}
      error={error ?? wrong}
      onBlur={() => setTouched(true)}
      onChange={(e) => onChange(clean(e.target.value))}
      after={
        contacts && (
          <button
            type="button"
            aria-label="Choose from your contacts"
            className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-primary hover:bg-pf-soft"
            onClick={async () => {
              try {
                const [found] = await contacts.select(["tel"], { multiple: false });
                if (found?.tel?.[0]) onChange(normalisePhone(found.tel[0]));
              } catch {}
            }}
          >
            <Contact size={20} aria-hidden="true" />
          </button>
        )
      }
    />
  );
});

/** Adds many numbers at once: typed one after the other, or pasted as a list. */
export const ManyNumbers = ({ numbers, onChange }: { numbers: string[]; onChange: (numbers: string[]) => void }) => {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const add = (raw: string) => {
    const parts = raw.split(/[\s,;]+/).filter(Boolean);
    const good = parts.map(normalisePhone).filter(isPhone);
    const fresh = good.filter((n, i) => !numbers.includes(n) && good.indexOf(n) === i);
    if (fresh.length) onChange([...numbers, ...fresh]);
    setDraft("");
    const bad = parts.length - good.length;
    const twice = good.length - fresh.length;
    setError([bad && `${bad} skipped: a number needs 11 digits.`, twice && `${twice} already on the list.`].filter(Boolean).join(" "));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium leading-5">
        Phone numbers
      </label>
      <div
        onClick={() => input.current?.focus()}
        className="flex max-h-44 min-h-[52px] cursor-text flex-wrap items-center gap-2 overflow-y-auto rounded-[14px] border border-pf-field bg-white p-2 focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15"
      >
        {numbers.map((n) => (
          <span key={n} className="inline-flex items-center rounded-full bg-pf-soft pl-3 text-sm font-medium tabular-nums">
            {n}
            <button type="button" aria-label={`Remove ${n}`} onClick={() => onChange(numbers.filter((x) => x !== n))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-pf-line">
              <X size={15} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder={numbers.length ? "Add another" : "08031234567"}
          value={draft}
          aria-describedby={`${id}-note`}
          onChange={(e) => {
            const text = e.target.value;
            if (/[\s,;]/.test(text)) return add(text);
            const d = digits(text, 11);
            setDraft(d);
            setError("");
            if (d.length === 11) add(d);
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (!/[\s,;]/.test(text.trim())) return;
            e.preventDefault();
            add(text);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft) {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft) onChange(numbers.slice(0, -1));
          }}
          className="h-9 min-w-[8rem] flex-1 bg-transparent px-2 text-base outline-none placeholder:text-[#66787F]"
        />
      </div>
      <span id={`${id}-note`} className="text-[13px] leading-[19px] text-pf-muted">
        Each number is added once it has 11 digits. You can also paste a list.
      </span>
      <FieldError>{error}</FieldError>
    </div>
  );
};

export interface Company {
  code: string;
  label: string;
  note?: string;
}

/** Logos to pick a network or TV company from. */
export const CompanyTiles = ({ label, items, value, onChange, loading }: { label: string; items: Company[]; value: string; onChange: (code: string) => void; loading?: boolean }) => {
  const name = useId();
  if (loading) return <Skeleton className="h-28" />;
  return (
    <Group label={label} className="grid grid-cols-4 gap-2 max-[339px]:grid-cols-2">
      {items.map((item) => (
        <Pick key={item.code} name={name} checked={value === item.code} onPick={() => onChange(item.code)} lookClassName="min-h-[88px] flex-col items-center justify-center gap-1 px-1 py-2.5 text-center">
          <Logo name={item.code} size={38} />
          <span className="text-[13px] font-medium leading-[18px]">{item.label}</span>
          {item.note && <span className="text-xs leading-4 text-pf-muted">{item.note}</span>}
        </Pick>
      ))}
    </Group>
  );
};

type ForWhomProps = {
  title?: string;
  phone: string;
  network: string;
  onChange: (next: { phone?: string; network?: string }) => void;
  networks: Company[];
  loading?: boolean;
  /** numbers used before, shown after the saved people */
  before?: Saved[];
  many?: string[] | null;
  onMany?: (numbers: string[] | null) => void;
};

/** Who it is for: saved people, the number, and the network, which fills itself in from the number. */
export const ForWhom = ({ title = "Saved people", phone, network, onChange, networks, loading, before = [], many, onMany }: ForWhomProps) => {
  const { data: people } = usePeople();
  const detect = useNetworkOf();
  const detected = detect(phone);
  const input = useRef<HTMLInputElement>(null);
  const started = useRef(phone);

  const saved: Saved[] = (people ?? []).map((p: Person) => ({ key: `p${p.id}`, label: p.name, number: normalisePhone(p.phone), company: detect(p.phone) }));
  const items = [...saved, ...before.filter((b) => !saved.some((s) => s.number === b.number))].slice(0, 10);

  // The network follows the number until the customer picks another one
  useEffect(() => {
    if (phone !== started.current || !network) {
      started.current = phone;
      if (detected && networks.some((n) => n.code === detected)) onChange({ network: detected });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, detected, networks.length]);

  const mismatch = !many && isPhone(phone) && detected && network && detected !== network;

  return (
    <>
      {!many && (
        <SavedStrip
          title={title}
          items={items}
          number={phone}
          onPick={(item) => {
            onChange({ phone: item?.number ?? "" });
            if (!item) input.current?.focus();
          }}
        />
      )}
      {many && onMany ? (
        <ManyNumbers numbers={many} onChange={onMany} />
      ) : (
        <PhoneField
          ref={input}
          label="Phone number"
          value={phone}
          onChange={(p) => onChange({ phone: p })}
          hint={mismatch ? `This looks like ${networkName(detected)}. Change the network below if the number was moved to another one.` : undefined}
        />
      )}
      {onMany && (
        <button
          type="button"
          onClick={() => onMany(many ? null : isPhone(phone) ? [phone] : [])}
          className="-my-2 inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-lg text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {many ? (
            "Buy for one number only"
          ) : (
            <>
              <Plus size={17} aria-hidden="true" /> Add more numbers
            </>
          )}
        </button>
      )}
      <CompanyTiles label="Network" items={networks} value={network} onChange={(n) => onChange({ network: n })} loading={loading} />
    </>
  );
};

/** Who the order is for, at the top of the next step. */
export const ForCard = ({ company, title, detail, onChange }: { company: string; title: string; detail?: string; onChange: () => void }) => (
  <div className="flex items-center gap-3 rounded-[14px] bg-pf-soft py-2.5 pl-3 pr-1.5">
    <Logo name={company} size={40} />
    <span className="min-w-0 flex-1">
      <span className="block truncate font-semibold">{title}</span>
      {detail && <span className="block truncate text-[13px] leading-[19px] text-pf-muted">{detail}</span>}
    </span>
    <button type="button" onClick={onChange} className="min-h-[44px] shrink-0 rounded-lg px-2.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      Change
    </button>
  </div>
);

