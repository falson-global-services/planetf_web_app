"use client";

import { Switch } from "@/components/ui/switch";
import { useId } from "react";

type Props = { title: string; sub?: React.ReactNode; on: boolean; busy?: boolean; onChange: (on: boolean) => void };

/** A setting with an on/off switch. */
export const SwitchRow = ({ title, sub, on, busy, onChange }: Props) => {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-[68px] cursor-pointer items-center justify-between gap-4 py-3">
      <span className="min-w-0">
        <span className="block font-medium">{title}</span>
        {sub && <span className="block text-[13px] leading-[19px] text-pf-muted [overflow-wrap:anywhere]">{sub}</span>}
      </span>
      <Switch id={id} checked={on} disabled={busy} onCheckedChange={onChange} className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-[#8FA0A6]" />
    </label>
  );
};
