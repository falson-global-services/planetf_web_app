import { countryName } from "@/utils/esims";
import { ChevronDown } from "lucide-react";

/** The countries of a plan that works in several. */
export const Covers = ({ codes }: { codes?: string[] }) => {
  if (!codes?.length) return null;
  const names = codes.map(countryName).sort((a, b) => a.localeCompare(b));
  return (
    <details className="group rounded-[14px] border border-pf-line px-3.5">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
        {names.length === 1 ? "See the country it works in" : `See the ${names.length} countries it works in`}
        <ChevronDown size={18} className="shrink-0 text-pf-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p className="pb-3.5 text-sm text-pf-muted">{names.join(", ")}</p>
    </details>
  );
};
