"use client";

import { digits, Field, money, networkName, QuickAmounts } from "@/components/calm/ui";
import { useAirtimeNetworks } from "@/hooks/queries/useAirtimeNetworks";
import { useHistory, usePeople } from "@/hooks/queries/usePeople";
import { personFor, usedBefore } from "@/utils/transactions";
import { useState } from "react";
import { Checkout, Order } from "./Checkout";
import { ForWhom, isPhone, usePersonInLink } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";
import { normalisePhone } from "@/utils/refills";

export const AirtimeService = () => {
  const linked = usePersonInLink();
  const { data: people } = usePeople();
  const { data: history } = useHistory();
  const { data: rates, isPending } = useAirtimeNetworks();
  const [typed, setPhone] = useState<string | null>(null);
  const [network, setNetwork] = useState("");
  const [many, setMany] = useState<string[] | null>(null);
  const [amount, setAmount] = useState("");
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const phone = typed ?? (linked ? normalisePhone(linked.phone) : "");
  const networks = (rates ?? []).map((r) => ({ code: r.network.toUpperCase(), label: networkName(r.network), rate: parseFloat(String(r.discount)) || 0 }));
  const rate = networks.find((n) => n.code === network)?.rate ?? 0;
  const numbers = many ?? (isPhone(phone) ? [normalisePhone(phone)] : []);
  const each = Number(amount) || 0;
  const total = each * Math.max(numbers.length, 1);
  const cashback = (total * rate) / 100;

  const restart = () => {
    setOrder(null);
    setAmount("");
    setTried(false);
  };

  if (order) return <Checkout order={order} step={2} steps={2} onBack={() => setOrder(null)} onAgain={restart} />;

  const next = () => {
    setTried(true);
    if (!numbers.length || !network || !each) return;
    const who = numbers.length > 1 ? `${numbers.length} numbers` : personFor(numbers[0], people) ?? numbers[0];
    setOrder({
      path: "/airtime",
      body: { provider: network, country: "NG", payment: "wallet", promo: "0", number: numbers.join(","), amount: each },
      amount: total,
      payWith: "Main wallet",
      rows: [
        ["Buying", `${networkName(network)} airtime`],
        ["For", numbers.length > 1 ? `${numbers.length} numbers, ${money(each)} each` : who === numbers[0] ? who : `${who}, ${numbers[0]}`],
        ["Cashback", cashback > 0 && money(cashback)],
      ],
      done: { title: `${money(each)} airtime is on its way to ${who}` },
    });
  };

  return (
    <Sheet
      title="Buy airtime"
      step={1}
      steps={2}
      footer={<PayBar amount={total} note={cashback > 0 ? `${money(cashback)} cashback` : undefined} button="Buy airtime" onClick={next} />}
    >
      <ForWhom
        title="Who is it for?"
        phone={phone}
        network={network}
        onChange={(n) => {
          if (n.phone !== undefined) setPhone(n.phone);
          if (n.network !== undefined) setNetwork(n.network);
        }}
        networks={networks.map((n) => ({ ...n, note: n.rate ? `${n.rate}% back` : undefined }))}
        loading={isPending}
        before={usedBefore(history, /airtime/i).map((b) => ({ key: b.number, label: b.number.slice(-4), number: b.number, company: b.name }))}
        many={many}
        onMany={setMany}
      />
      {tried && !numbers.length && <Wrong>{many ? "Add at least one phone number" : "Enter the 11-digit phone number"}</Wrong>}
      {tried && !!numbers.length && !network && <Wrong>Pick the network</Wrong>}
      <div className="flex flex-col gap-2.5">
        <Field
          label={many ? "Amount for each number" : "Amount"}
          naira
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(digits(e.target.value, 7))}
          error={tried && !each ? "Enter an amount" : undefined}
        />
        <QuickAmounts amounts={[100, 200, 500, 1000, 2000, 5000]} value={amount} onPick={(n) => setAmount(String(n))} />
      </div>
    </Sheet>
  );
};

export const Wrong = ({ children }: { children: React.ReactNode }) => (
  <p role="alert" className="-mt-2 text-[13px] leading-[19px] text-pf-bad">
    {children}
  </p>
);
