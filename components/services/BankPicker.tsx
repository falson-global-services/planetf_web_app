"use client";

import { Button, Field, LoadFailed, Skeleton } from "@/components/calm/ui";
import { BankListData } from "@/types/transaction";
import clsx from "clsx";
import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Sheet } from "./ServiceDialog";

/** Paystack's codes for the banks most customers use, in the order we show them. */
const POPULAR = ["999992", "999991", "50515", "50211", "044", "058", "011", "033", "057"];
/** What people type when it is not in the bank's full name. */
const ALSO: Record<string, string> = {
  "058": "gtb gtbank",
  "033": "uba",
  "214": "fcmb",
  "011": "fbn",
  "50515": "monie point microfinance",
  "999992": "paycom",
  "120001": "9psb",
};

/** "O-Pay" and "opay" are the same thing to someone looking for their bank. */
const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

export const findBanks = (banks: BankListData[], query: string) => {
  const words = query.split(/\s+/).map(plain).filter(Boolean);
  const all = plain(query);
  if (!all) return banks;
  const starts = (b: BankListData) => plain(b.name).startsWith(all) || (ALSO[b.code] ?? "").split(" ").some((w) => w.startsWith(all));
  return banks
    .filter((b) => {
      const text = plain(`${b.name} ${ALSO[b.code] ?? ""}`);
      return text.includes(all) || words.every((w) => text.includes(w));
    })
    .sort((a, b) => Number(starts(b)) - Number(starts(a)));
};

type FieldProps = { value?: string; loading: boolean; error?: string; onOpen: () => void };

/** Looks like the other boxes of the form, and opens the list of banks. */
export const BankField = ({ value, loading, error, onOpen }: FieldProps) => {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={`${id}-label`} className="text-sm font-medium leading-5">
        Bank
      </span>
      <button
        type="button"
        onClick={onOpen}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error ? `${id}-error` : undefined}
        className={clsx(
          "flex min-h-[52px] w-full min-w-0 items-center gap-2.5 rounded-[14px] border bg-white px-3.5 text-left text-base transition-colors hover:border-pf-muted focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/15",
          error ? "border-pf-bad" : "border-pf-field"
        )}
      >
        <span id={`${id}-value`} className={clsx("min-w-0 flex-1 truncate", !value && "text-[#66787F]")}>
          {value ?? (loading ? "Loading banks" : "Choose your bank")}
        </span>
        <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-pf-muted" />
      </button>
      {error && (
        <span id={`${id}-error`} role="alert" className="block text-[13px] leading-[19px] text-pf-bad">
          {error}
        </span>
      )}
    </div>
  );
};

type PickerProps = {
  banks?: BankListData[];
  failed: boolean;
  onRetry: () => void;
  picked?: BankListData;
  onPick: (bank: BankListData) => void;
  onBack: () => void;
};

/** The whole list of banks, with a search box that stays in view. */
export const BankPicker = ({ banks, failed, onRetry, picked, onPick, onBack }: PickerProps) => {
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const searching = !!plain(query);
  const found = findBanks(banks ?? [], query);
  const popular = POPULAR.flatMap((code) => banks?.find((b) => b.code === code) ?? []);

  // Ready to type on a computer. On a phone the keyboard would cover the popular banks.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const frame = requestAnimationFrame(() => search.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  const list = (label: string, items: BankListData[]) => (
    <section aria-label={label}>
      <h3 className="mb-1 text-sm font-medium leading-5 text-pf-muted">{label}</h3>
      <ul className="divide-y divide-pf-line">
        {items.map((b) => {
          const on = picked?.id === b.id;
          return (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => onPick(b)}
                aria-current={on || undefined}
                className="-mx-2 flex min-h-[48px] w-[calc(100%+16px)] items-center gap-3 rounded-[10px] px-2 py-2.5 text-left transition-colors hover:bg-pf-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <span className={clsx("min-w-0 flex-1 [overflow-wrap:anywhere]", on && "font-semibold")}>{b.name}</span>
                {on && <Check size={18} aria-hidden="true" className="shrink-0 text-primary" />}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );

  return (
    <Sheet title="Choose your bank" onBack={onBack}>
      <div className="sticky -top-4 z-10 -mx-4 -mt-4 bg-white px-4 pb-3 pt-4 sm:-mx-6 sm:px-6">
        <Field
          ref={search}
          label="Search for your bank"
          type="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder="Bank name, like OPay"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (searching && found.length === 1) onPick(found[0]);
            else e.currentTarget.blur(); // puts a phone's keyboard away
          }}
          before={<Search size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />}
        />
        <p role="status" className="sr-only">
          {searching ? `${found.length} ${found.length === 1 ? "bank" : "banks"} found` : ""}
        </p>
      </div>
      {/* Keeps the pop-up full height, so the search box doesn't drop behind a phone's keyboard as the list gets shorter */}
      <div className="flex min-h-[calc(94dvh-222px)] flex-col gap-4 sm:min-h-[calc(min(90dvh,800px)-222px)]">
        {!banks ? (
          failed ? (
            <LoadFailed what="The banks" onRetry={onRetry} />
          ) : (
            <Skeleton className="h-[320px]" />
          )
        ) : searching ? (
          found.length ? (
            list("Banks found", found)
          ) : (
            <div className="flex flex-col items-center gap-3 py-6 text-center text-pf-muted">
              <p>No bank matches &ldquo;{query.trim()}&rdquo;. Check the spelling, or type a shorter part of the name.</p>
              <Button look="line" size="sm" onClick={() => { setQuery(""); search.current?.focus(); }}>
                Show all banks
              </Button>
            </div>
          )
        ) : (
          <>
            {!!popular.length && list("Popular banks", popular)}
            {list("All banks", banks)}
          </>
        )}
      </div>
    </Sheet>
  );
};
