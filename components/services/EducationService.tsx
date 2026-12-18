"use client";

import { Group, LoadFailed, money, Pick, Skeleton, Stepper } from "@/components/calm/ui";
import { getEducation } from "@/query/getEducation";
import { UserProfile } from "@/types/auth";
import { normalisePhone } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { isPhone, PhoneField } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

interface Exam {
  id: number;
  name: string;
  code: string;
  price: string;
}

export const EducationService = ({ user }: { user: UserProfile }) => {
  const { data, isPending, isError, refetch } = useQuery<Exam[]>({ queryKey: ["education"], queryFn: () => getEducation(), staleTime: 1000 * 60 * 5 });
  // An exam saved without a price is not on sale yet
  const exams = data?.filter((e) => Number(e.price) > 0);
  const [picked, setPicked] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState(normalisePhone(user.user?.phoneno ?? ""));
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const radio = useId();

  const exam = exams?.find((e) => e.code === picked) ?? exams?.[0];
  const total = Number(exam?.price ?? 0) * quantity;
  const pins = `${quantity} pin${quantity === 1 ? "" : "s"}`;

  if (order) return <Checkout order={order} step={2} steps={2} onBack={() => setOrder(null)} onAgain={() => setOrder(null)} />;

  const next = () => {
    setTried(true);
    if (!exam || !isPhone(phone)) return;
    setOrder({
      path: "/resultchecker",
      body: { coded: exam.code, quantity, payment: "wallet", promo: "0", number: normalisePhone(phone) },
      amount: total,
      payWith: "Main wallet",
      rows: [
        ["Buying", `${exam.name} ${pins}`],
        ["Each", quantity > 1 && money(exam.price)],
        ["Send to", normalisePhone(phone)],
      ],
      done: { title: `Your ${exam.name} ${quantity === 1 ? "pin is" : "pins are"} on the way` },
    });
  };

  return (
    <Sheet title="Education pins" step={1} steps={2} footer={<PayBar amount={total} note={pins} button={quantity === 1 ? "Buy pin" : "Buy pins"} disabled={!exam} onClick={next} />}>
      {isPending ? (
        <>
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </>
      ) : isError ? (
        <LoadFailed what="The exams" onRetry={() => refetch()} />
      ) : !exams?.length ? (
        <p className="text-pf-muted">No exam pins are on sale right now. Please try again later.</p>
      ) : (
        <Group label="Exam" className="flex flex-col gap-2">
          {exams.map((e) => (
            <Pick key={e.code} name={radio} checked={exam?.code === e.code} onPick={() => setPicked(e.code)} lookClassName="min-h-[56px] items-center justify-between gap-3 px-3.5 py-2">
              <span className="font-medium">{e.name}</span>
              <span className="font-semibold tabular-nums">{money(e.price)}</span>
            </Pick>
          ))}
        </Group>
      )}
      <Stepper label="How many pins?" value={quantity} onChange={setQuantity} max={20} />
      <PhoneField label="Send the pins to" value={phone} onChange={setPhone} error={tried && !isPhone(phone) ? "Enter the 11-digit phone number" : undefined} />
    </Sheet>
  );
};
