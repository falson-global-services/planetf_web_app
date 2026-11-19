import Image, { StaticImageData } from "next/image";
import clsx from "clsx";

export type NetworkTile = {
  id: string;
  label: string;
  image: StaticImageData | null;
  /** small caption under the label, e.g. "3% cashback" */
  badge?: string;
  disabled?: boolean;
};

type Props = {
  name: string;
  ariaLabel: string;
  items: NetworkTile[];
  value: string | null;
  onChange: (id: string) => void;
};

/** Radio-card tiles for choosing a network / provider. */
export const NetworkTiles = ({ name, ariaLabel, items, value, onChange }: Props) => (
  <div
    role="radiogroup"
    aria-label={ariaLabel}
    className="grid grid-cols-2 gap-3 sm:grid-cols-4"
  >
    {items.map((item) => (
      <label key={item.id} className="relative block">
        <input
          type="radio"
          name={name}
          className="peer sr-only"
          checked={value === item.id}
          disabled={item.disabled}
          onChange={() => onChange(item.id)}
        />
        <span
          className={clsx(
            "flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-4",
            "transition duration-200 hover:border-slate-300 hover:shadow-sm",
            "peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-1 peer-checked:ring-primary",
            "peer-disabled:cursor-not-allowed peer-disabled:opacity-40 peer-disabled:hover:shadow-none",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
          )}
        >
          {item.image ? (
            <Image src={item.image} alt="" width={40} height={40} />
          ) : (
            // no logo available: show a monogram so tiles still line up
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
            >
              {item.label.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase()}
            </span>
          )}
          <span className="text-sm font-medium text-slate-800">{item.label}</span>
          {item.badge && (
            <span className="text-xs font-medium text-emerald-700">{item.badge}</span>
          )}
        </span>
      </label>
    ))}
  </div>
);
