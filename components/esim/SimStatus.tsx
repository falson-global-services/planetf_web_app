import { MyEsim } from "@/utils/esims";

const LOOKS: Record<MyEsim["status"], [string, string]> = {
  preparing: ["Getting ready", "text-pf-wait"],
  ready: ["Ready to install", "text-pf-good"],
  active: ["In use", "text-pf-good"],
  ended: ["Ended", "text-pf-muted"],
  refund_asked: ["Refund asked", "text-pf-wait"],
  refunded: ["Refunded", "text-pf-muted"],
};

export const SimStatus = ({ esim }: { esim: MyEsim }) => {
  const [text, colour] = LOOKS[esim.status] ?? [esim.status, "text-pf-muted"];
  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-[13px] font-medium ${colour}`}>
      <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-current" />
      {text}
    </span>
  );
};
