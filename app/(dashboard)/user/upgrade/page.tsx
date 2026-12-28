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
  const [form, setForm] = useState({ full_name: "", company_name: "", website: "", dob: "" });
  const [kind, setKind] = useState<"BVN" | "NIN">("BVN");
  const [number, setNumber] = useState("");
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

  const me = user.user;
  // Older servers always want a BVN here, even from a verified customer
  const takesBoth = me?.add_bvn !== undefined;
  const verifiedWith = !takesBoth ? null : me?.bvn ? "BVN" : me?.nin ? "NIN" : null;
  // The server compares the BVN or NIN with the account's own name, so show that one instead of asking for another
  const ownName = takesBoth ? (me?.full_name ?? "").trim() : "";
  const fullName = ownName || form.full_name.trim();
  // A date of birth already on the account comes filled in
  const dob = form.dob || (/^\d{4}-\d{2}-\d{2}$/.test(me?.dob ?? "") ? me.dob : "");
  const fee = Number(user.others?.reseller_fee ?? 0);
  // The admin writes amounts as #5000
  const terms = user.others?.reseller_terms?.replace(/#(\d+)/g, (_, n) => `₦${Number(n).toLocaleString("en-NG")}`).trim();
  const missing = {
    full_name: !fullName && "Enter your full name",
    company_name: !form.company_name.trim() && "Enter the name of your business",
    number: !verifiedWith && number.length !== 11 && `A ${kind} has 11 digits`,
    dob: !dob && "Enter your date of birth",
  };
  const error = (key: keyof typeof missing) => (tried && missing[key]) || undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.values(missing).some(Boolean)) return;
    setOrder({
      path: "/requestReseller",
      refField: null,
      body: { ...form, full_name: fullName, dob, company_name: form.company_name.trim(), ...(!verifiedWith && { [kind.toLowerCase()]: number }) },
      amount: fee,
      payWith: "Main wallet",
      rows: [["For", "Reseller account"], ["Name", fullName], ["Business", form.company_name], ["Paid", "Once only"]],
      done: { title: "We have your request", once: true },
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
          <Field label="Full name" autoComplete="name" value={ownName || form.full_name} readOnly={!!ownName} hint={ownName ? "The name on your account" : undefined} onChange={(e) => set({ full_name: e.target.value })} error={error("full_name")} />
          <Field label="Business name" autoComplete="organization" value={form.company_name} onChange={(e) => set({ company_name: e.target.value })} error={error("company_name")} />
          <Field label="Website (optional)" inputMode="url" placeholder="www.example.com" value={form.website} onChange={(e) => set({ website: e.target.value })} />
          {verifiedWith ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">Your {verifiedWith}</span>
              <Status>Verified</Status>
            </div>
          ) : (
            <div className="flex flex-col">
              <Field
                label={kind}
                inputMode="numeric"
                autoComplete="off"
                placeholder="11 digits"
                value={number}
                onChange={(e) => setNumber(digits(e.target.value, 11))}
                hint={kind === "NIN" ? "We recommend your BVN, but you can add it later to get all your bank accounts" : `${takesBoth ? "Recommended. " : ""}The name on it must match your full name`}
                error={error("number")}
              />
              {takesBoth && (
                <button
                  type="button"
                  onClick={() => {
                    setKind(kind === "BVN" ? "NIN" : "BVN");
                    setNumber("");
                    setTried(false);
                  }}
                  className="inline-flex min-h-[44px] items-center self-start text-sm font-semibold text-primary hover:underline"
                >
                  {kind === "BVN" ? "I don't have my BVN now. Use my NIN" : "Use my BVN instead"}
                </button>
              )}
            </div>
          )}
          <Field label="Date of birth" type="date" max={today()} value={dob} onChange={(e) => set({ dob: e.target.value })} error={error("dob")} />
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
