import Image from "next/image";
import clsx from "clsx";
import { DATA_NETWORKS } from "@/utils/data/networks";
import type { DataPlanGroup } from "@/types/data";

type Props = {
  groups: DataPlanGroup[];
  network: string | null;
  /** `product_code` of the active category */
  category: string | null;
  onSelectNetwork: (network: string) => void;
  onSelectCategory: (group: DataPlanGroup) => void;
};

const ring =
  "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2";

export const NetworkPicker = ({
  groups,
  network,
  category,
  onSelectNetwork,
  onSelectCategory,
}: Props) => {
  const categories = groups.filter((g) => g.network === network);

  return (
    <div className="flex flex-col gap-5">
      <div
        role="radiogroup"
        aria-label="Network provider"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {DATA_NETWORKS.map(({ name, image }) => {
          const available = groups.some((g) => g.network === name);
          return (
            <label key={name} className="relative block">
              <input
                type="radio"
                name="data-network"
                className="peer sr-only"
                checked={network === name}
                disabled={!available}
                onChange={() => onSelectNetwork(name)}
              />
              <span
                className={clsx(
                  "flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-4",
                  "transition duration-200 hover:border-slate-300 hover:shadow-sm",
                  "peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-1 peer-checked:ring-primary",
                  "peer-disabled:cursor-not-allowed peer-disabled:opacity-40 peer-disabled:hover:shadow-none",
                  ring,
                )}
              >
                <Image src={image} alt="" width={40} height={40} />
                <span className="text-sm font-medium text-slate-800">{name}</span>
              </span>
            </label>
          );
        })}
      </div>

      {network && categories.length > 0 && (
        <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
          <p className="mb-2 text-sm font-medium text-slate-600">Plan type</p>
          <div role="radiogroup" aria-label="Plan type" className="flex flex-wrap gap-2">
            {categories.map((group) => (
              <label key={group.product_code} className="relative">
                <input
                  type="radio"
                  name="data-category"
                  className="peer sr-only"
                  checked={category === group.product_code}
                  onChange={() => onSelectCategory(group)}
                />
                <span
                  className={clsx(
                    "inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700",
                    "transition-colors duration-200 hover:border-slate-300",
                    "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white",
                    ring,
                  )}
                >
                  {group.product_code}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
