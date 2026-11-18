import { Info } from "lucide-react";

export const NumberDisclaimer = () => (
  <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
    <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
    Dear Customer always be certain that you have entered the correct number as
    PLANETF will not be responsible for any number entered incorrectly. Thank
    You.
  </p>
);
