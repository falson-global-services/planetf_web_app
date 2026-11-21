import { Check } from "lucide-react";
import clsx from "clsx";

type Props = {
  step: number;
  title: string;
  hint?: string;
  done?: boolean;
  children: React.ReactNode;
};

/** One numbered step of the purchase flow. */
export const StepCard = ({ step, title, hint, done, children }: Props) => (
  <section
    aria-labelledby={`data-step-${step}`}
    className="rounded-2xl bg-white p-4 sm:p-6 ring-1 ring-slate-200/80 shadow-customShadow2"
  >
    <header className="mb-4 flex items-start gap-3">
      <span
        aria-hidden="true"
        className={clsx(
          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200",
          done ? "bg-primary text-white" : "bg-primary/10 text-primary",
        )}
      >
        {done ? <Check size={14} strokeWidth={3} /> : step}
      </span>
      <div className="min-w-0">
        <h2
          id={`data-step-${step}`}
          className="text-base font-semibold leading-7 text-slate-900"
        >
          {title}
        </h2>
        {hint && <p className="text-sm text-slate-500">{hint}</p>}
      </div>
    </header>
    {children}
  </section>
);
