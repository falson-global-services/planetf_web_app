import { Wallet } from "lucide-react";
import clsx from "clsx";
import type { PaymentWallet } from "@/types/data";

type Props = {
  options: PaymentWallet[];
  value: string | null;
  onChange: (name: string) => void;
};

const MAIN_WALLET = "wallet";

const displayName = (w: PaymentWallet) =>
  w.name === MAIN_WALLET ? "Main wallet" : w.name;

/** CG wallets hold data in GB; the main wallet's balance is already in naira. */
export const displayBalance = (w: PaymentWallet) =>
  w.name === MAIN_WALLET ? w.balance : `${w.balance} GB`;

export const PaymentSelect = ({ options, value, onChange }: Props) => {
  if (options.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
        Choose a plan to see how you can pay.
      </div>
    );
  }

  return (
    <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2">
      {options.map((w) => (
        <label key={w.name} className="relative block">
          <input
            type="radio"
            name="data-payment"
            className="peer sr-only"
            checked={value === w.name}
            onChange={() => onChange(w.name)}
          />
          <span
            className={clsx(
              "flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3",
              "transition duration-200 hover:border-slate-300",
              "peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-1 peer-checked:ring-primary",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
            )}
          >
            <Wallet size={20} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
              {displayName(w)}
            </span>
            <span className="text-sm font-semibold tabular-nums text-slate-600">
              {displayBalance(w)}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
};
