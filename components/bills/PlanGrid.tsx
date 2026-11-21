import { Check } from "lucide-react";
import clsx from "clsx";
import { formatAmount } from "@/utils/formatNumber";

export type Plan = { coded: string; name: string; price: string };

type Props = {
  plans: Plan[];
  loading: boolean;
  /** whether a network has been chosen yet */
  hasNetwork: boolean;
  selectedCode: string | null;
  onSelect: (coded: string) => void;
  /** radiogroup label and input name; defaults suit the Data page */
  label?: string;
  name?: string;
  /** shown when nothing is chosen yet / when the list is empty */
  chooseHint?: string;
  emptyHint?: string;
};

export const PlanGrid = ({
  plans,
  loading,
  hasNetwork,
  selectedCode,
  onSelect,
  label = "Data plan",
  name = "data-plan",
  chooseHint = "Choose a network above to see available plans.",
  emptyHint = "No plans available for this type right now.",
}: Props) => {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-3"
        aria-busy="true"
        aria-label={`Loading ${label.toLowerCase()}s`}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-[92px] rounded-xl bg-slate-100 motion-safe:animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
        {hasNetwork ? emptyHint : chooseHint}
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-2 gap-3 lg:grid-cols-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
    >
      {plans.map((plan) => {
        const selected = selectedCode === plan.coded;
        return (
          <label key={plan.coded} className="relative block">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={selected}
              onChange={() => onSelect(plan.coded)}
            />
            <span
              className={clsx(
                "flex h-full min-h-[92px] cursor-pointer flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5",
                "transition duration-200 hover:border-slate-300 hover:shadow-sm",
                "peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-1 peer-checked:ring-primary",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
              )}
            >
              <span className="line-clamp-2 text-sm font-medium leading-5 text-slate-800">
                {plan.name}
              </span>
              <span className="flex items-end justify-between">
                <span className="text-lg font-semibold tabular-nums text-primary">
                  ₦{formatAmount(plan.price)}
                </span>
                {selected && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
};
