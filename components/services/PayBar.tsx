"use client";

import { Button, ButtonLink, money } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";

type Props = {
  label?: string;
  amount: number;
  note?: string;
  button: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
  /** false when the main wallet is not what pays */
  fromWallet?: boolean;
};

/** What it costs and the button to go on. When the wallet is short, the button adds money instead. */
export const PayBar = ({ label = "You pay", amount, note, button, onClick, disabled, busy, fromWallet = true }: Props) => {
  const balance = Number(useUser().data?.balances?.wallet ?? 0);
  const short = fromWallet && amount > balance;
  return (
    <div className="flex items-center gap-4">
      <div className="min-w-0 flex-1" aria-live="polite">
        <span className="block text-[13px] leading-[19px] text-pf-muted">{label}</span>
        <span className="block text-lg font-semibold leading-6 tabular-nums">{money(amount)}</span>
        <span className={`block truncate text-[13px] leading-[19px] ${short ? "text-pf-bad" : "text-pf-muted"}`}>{short ? `You have ${money(balance)}` : note}</span>
      </div>
      {short ? (
        <ButtonLink look="gold" href="/user/fundwallet" className="flex-1">
          Add Money
        </ButtonLink>
      ) : (
        <Button onClick={onClick} disabled={disabled} busy={busy} className="flex-1">
          {button}
        </Button>
      )}
    </div>
  );
};
