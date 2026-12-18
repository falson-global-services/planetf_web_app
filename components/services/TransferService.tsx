"use client";

import { Button, digits, Field, Group, money, Pick, Verified } from "@/components/calm/ui";
import { UserProfile } from "@/types/auth";
import { errorText } from "@/utils/refills";
import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import Cookies from "js-cookie";
import { useMutation } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Checkout, Order } from "./Checkout";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

type From = "wallet" | "bonus" | "commission";

/** Finds a PlanetF user by username, email or phone number. */
const findUser = async (wanted: string) => {
  const { data } = await axiosInstance.post(`${BASE_URL}/username/validate`, { user_name: wanted }, { timeout: 30000, headers: { Authorization: `Bearer ${Cookies.get("token")}` } });
  if (data?.success !== 1) throw new Error("No PlanetF customer has that username or phone number.");
  return { wanted, userName: String(data.data), name: String(data.name || data.data) };
};

export const TransferService = ({ user }: { user: UserProfile }) => {
  const [from, setFrom] = useState<From>("wallet");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const radio = useId();
  const find = useMutation({ mutationFn: findUser });

  const choices: { value: From; title: string; detail: string; balance: string }[] = [
    { value: "wallet", title: "Main wallet", detail: "To another PlanetF user", balance: user.balances.wallet },
    { value: "bonus", title: "Bonus", detail: "To your main wallet", balance: user.balances.bonus },
    { value: "commission", title: "Commission", detail: "To your main wallet", balance: user.balances.agent_commision },
  ];
  const chosen = choices.find((c) => c.value === from)!;
  const naira = Number(amount) || 0;
  const tooMuch = naira > Number(chosen.balance);
  const found = find.data?.wanted === to.trim() ? find.data : undefined;

  if (order) {
    return (
      <Checkout
        order={order}
        step={2}
        steps={2}
        onBack={() => setOrder(null)}
        onAgain={() => {
          setOrder(null);
          setAmount("");
          setTried(false);
        }}
      />
    );
  }

  const look = async () => {
    if (!to.trim() || found || find.isPending) return found;
    return find.mutateAsync(to.trim()).catch(() => undefined);
  };

  const next = async () => {
    setTried(true);
    if (from === "wallet") {
      const person = await look();
      if (!person || !naira || tooMuch) return;
      setOrder({
        path: "/w2w/transfer",
        refField: "reference",
        body: { user_name: person.userName, amount: naira, narration: note.trim() },
        amount: naira,
        amountLabel: "You send",
        button: `Send ${money(naira)}`,
        payWith: "Main wallet",
        rows: [
          ["To", person.name],
          ["Username", person.userName],
          ["Note", note.trim()],
          ["Charge", "Free"],
        ],
        done: { title: `${money(naira)} sent to ${person.name}` },
      });
      return;
    }
    if (!naira || tooMuch) return;
    setOrder({
      path: "/moveFunds",
      refField: null,
      body: { wallet: from, amount: naira },
      amount: naira,
      amountLabel: "You move",
      button: `Move ${money(naira)}`,
      payWith: `${chosen.title} balance`,
      rows: [["To", "Your main wallet"], ["Charge", "Free"]],
      done: { title: `${money(naira)} is now in your main wallet` },
    });
  };

  return (
    <Sheet
      title="Transfer"
      step={1}
      steps={2}
      footer={<PayBar label={from === "wallet" ? "You send" : "You move"} amount={naira} note="No charge" button={from === "wallet" ? "Send money" : "Move money"} busy={find.isPending} onClick={next} fromWallet={false} />}
    >
      <Group label="What do you want to move?" className="flex flex-col gap-2">
        {choices.map((c) => (
          <Pick key={c.value} name={radio} checked={from === c.value} onPick={() => setFrom(c.value)} lookClassName="min-h-[60px] items-center justify-between gap-3 px-3.5 py-2">
            <span>
              <span className="block font-semibold">{c.title}</span>
              <span className="block text-[13px] leading-[18px] text-pf-muted">{c.detail}</span>
            </span>
            <span className="font-semibold tabular-nums">{money(c.balance)}</span>
          </Pick>
        ))}
      </Group>
      {from === "wallet" && (
        <>
          <Field
            label="Send to"
            placeholder="Username or phone number"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            value={to}
            onChange={(e) => {
              setTo(e.target.value.replace(/\s/g, ""));
              find.reset();
            }}
            onBlur={look}
            error={find.isError ? errorText(find.error).replace(/^(Network Error|timeout.*|Request failed.*)$/, "We couldn't check that name. Check your connection and try again.") : tried && !to ? "Enter who to send it to" : undefined}
            after={
              !!to &&
              !found && (
                <Button look="plain" size="sm" busy={find.isPending} onClick={look} className="-mr-2 shrink-0 !px-2.5">
                  Check
                </Button>
              )
            }
          />
          {found && <Verified name={found.name} detail={`PlanetF user, ${found.userName}`} />}
        </>
      )}
      <Field
        label="Amount"
        naira
        placeholder="0"
        value={amount}
        onChange={(e) => setAmount(digits(e.target.value, 8))}
        error={tooMuch ? `You have ${money(chosen.balance)} in ${from === "wallet" ? "your main wallet" : `your ${from}`}` : tried && !naira ? "Enter an amount" : undefined}
      />
      {from === "wallet" && <Field label="Note (optional)" placeholder="What is it for?" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} />}
    </Sheet>
  );
};
