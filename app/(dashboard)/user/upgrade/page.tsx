"use client";

import { Button, Card, CardHead, digits, Field, LoadFailed, money, Narrow, Skeleton, Status } from "@/components/calm/ui";
import { Checkout, Order } from "@/components/services/Checkout";
import { ServiceDialog } from "@/components/services/ServiceDialog";
import { useUser } from "@/hooks/auth/useUser";
import { today } from "@/utils/refills";
import { Check } from "lucide-react";
import { FormEvent, useState } from "react";

const Upgrade = () => {
  const { data: user, isPending, refetch } = useUser();
  const [form, setForm] = useState({ full_name: "", company_name: "", website: "", bvn: "", dob: "" });
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });

  if (!user) {
    return (
      <Narrow>
        {isPending ? (
          <Skeleton className="h-96 !bg-pf-line" />
        ) : (
          <Card>
            <LoadFailed what="Your account" onRetry={() => refetch()} />
          </Card>
        )}
      </Narrow>
    );
  }

  if (user.user?.status === "reseller") {
    return (
      <Narrow>
        <Card>
          <CardHead title="You are a reseller">
            <Status>Active</Status>
          </CardHead>
          <p className="mt-1 text-pf-muted">You already get reseller prices and commission on everything you sell.</p>
        </Card>
      </Narrow>
    );
  }

  const fee = Number(user.others?.reseller_fee ?? 0);
  // The admin writes amounts as #5000
  const terms = user.others?.reseller_terms?.replace(/#(\d+)/g, (_, n) => `₦${Number(n).toLocaleString("en-NG")}`).trim();
  const missing = {
    full_name: !form.full_name.trim() && "Enter your full name",
    company_name: !form.company_name.trim() && "Enter the name of your business",
    bvn: form.bvn.length !== 11 && "A BVN has 11 digits",
    dob: !form.dob && "Enter your date of birth",
  };
  const error = (key: keyof typeof missing) => (tried && missing[key]) || undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.values(missing).some(Boolean)) return;
    setOrder({
      path: "/requestReseller",
      refField: null,
      body: { ...form, full_name: form.full_name.trim(), company_name: form.company_name.trim() },
      amount: fee,
      payWith: "Main wallet",
      rows: [["For", "Reseller account"], ["Name", form.full_name], ["Business", form.company_name], ["Paid", "Once only"]],
      done: { title: "We have your request" },
    });
  };

  return (
    <Narrow>
      {terms && (
        <Card>
          <CardHead title="What you get" />
          <ul className="mt-2 flex flex-col gap-2">
            {terms.split(/\r?\n+/).filter((l) => l.trim()).map((line) => (
              <li key={line} className="flex gap-2.5">
                <Check size={18} className="mt-0.5 shrink-0 text-pf-good" aria-hidden="true" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{line.trim()}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Card>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field label="Full name" autoComplete="name" value={form.full_name} onChange={(e) => set({ full_name: e.target.value })} error={error("full_name")} />
          <Field label="Business name" autoComplete="organization" value={form.company_name} onChange={(e) => set({ company_name: e.target.value })} error={error("company_name")} />
          <Field label="Website (optional)" inputMode="url" placeholder="www.example.com" value={form.website} onChange={(e) => set({ website: e.target.value })} />
          <Field label="BVN" inputMode="numeric" autoComplete="off" placeholder="11 digits" value={form.bvn} onChange={(e) => set({ bvn: digits(e.target.value, 11) })} error={error("bvn")} />
          <Field label="Date of birth" type="date" max={today()} value={form.dob} onChange={(e) => set({ dob: e.target.value })} error={error("dob")} />
          <div className="flex flex-col gap-3 border-t border-pf-line pt-4 sm:flex-row sm:items-center">
            <div className="flex-1">
              <span className="block text-[13px] text-pf-muted">One-time fee</span>
              <span className="block text-lg font-semibold tabular-nums">{money(fee)}</span>
            </div>
            <Button type="submit" className="sm:min-w-[220px]">
              Upgrade now
            </Button>
          </div>
        </form>
      </Card>
      {order && (
        <ServiceDialog title="Become a reseller" onClose={() => setOrder(null)}>
          {() => <Checkout order={order} onBack={() => setOrder(null)} onAgain={() => setOrder(null)} />}
        </ServiceDialog>
      )}
    </Narrow>
  );
};

export default Upgrade;
