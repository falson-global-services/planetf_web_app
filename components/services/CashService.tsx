"use client";

import { BigCode, digits, Field, LoadFailed, money, networkName, Note, Segments, Skeleton, Verified } from "@/components/calm/ui";
import { useAirtimeConverter } from "@/hooks/queries/useAirtimeConverter";
import { useBankList } from "@/hooks/queries/useBankList";
import { UserProfile } from "@/types/auth";
import { BankListData } from "@/types/transaction";
import { api, normalisePhone } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Wrong } from "./AirtimeService";
import { BankField, BankPicker } from "./BankPicker";
import { Checkout, Order } from "./Checkout";
import { CompanyTiles, isPhone, PhoneField } from "./parts";
import { PayBar } from "./PayBar";
import { Sheet } from "./ServiceDialog";

/** The customer sends airtime from their own phone and gets money back, in the wallet or in a bank account. */
export const CashService = ({ user }: { user: UserProfile }) => {
  const { data: networks, isPending, isError, refetch } = useAirtimeConverter();
  const { data: banks, isError: banksFailed, refetch: loadBanks } = useBankList();
  const [picked, setPicked] = useState("");
  const [phone, setPhone] = useState(normalisePhone(user.user?.phoneno ?? ""));
  const [amount, setAmount] = useState("");
  const [onPayout, setOnPayout] = useState(false);
  const [to, setTo] = useState<"wallet" | "bank">("wallet");
  const [bank, setBank] = useState<BankListData | null>(null);
  const [choosingBank, setChoosingBank] = useState(false);
  const [account, setAccount] = useState("");
  const [tried, setTried] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const network = networks?.find((n) => n.network === picked) ?? networks?.[0];
  const naira = Number(amount) || 0;
  const back = network ? naira * (1 - Number(network.discount) / 100) : 0;
  const code = bank?.code ?? "";

  const holder = useQuery({
    queryKey: ["bank-account", code, account],
    queryFn: () => api<string>("post", "verifyBank", { accountnumber: account, code }),
    enabled: to === "bank" && !!code && account.length === 10,
    retry: false,
    refetchOnWindowFocus: false,
  });

  if (order) {
    return (
      <Checkout
        order={order}
        step={2}
        steps={2}
        onBack={() => setOrder(null)}
        onAgain={() => {
          setOrder(null);
          setOnPayout(false);
          setAmount("");
          setTried(false);
        }}
      />
    );
  }

  if (!onPayout || !network) {
    const next = () => {
      setTried(true);
      if (network && naira && isPhone(phone)) {
        setTried(false);
        setOnPayout(true);
      }
    };
    return (
      <Sheet
        title="Airtime to Cash"
        step={1}
        steps={2}
        footer={<PayBar label="You receive" amount={back} note={naira ? `from ${money(naira)} airtime` : undefined} button="Continue" onClick={next} fromWallet={false} disabled={!network} />}
      >
        {isError ? (
          <LoadFailed what="The networks" onRetry={() => refetch()} />
        ) : (
          <CompanyTiles
            label="Network"
            items={(networks ?? []).map((n) => ({ code: n.network, label: networkName(n.network), note: `${100 - Number(n.discount)}% back` }))}
            value={network?.network ?? ""}
            onChange={setPicked}
            loading={isPending}
          />
        )}
        <PhoneField label="Sending from" value={phone} onChange={setPhone} error={tried && !isPhone(phone) ? "Enter the 11-digit number the airtime is on" : undefined} />
        <Field
          label="Airtime to sell"
          naira
          placeholder="0"
          value={amount}
          hint="Type the exact amount you will send."
          onChange={(e) => setAmount(digits(e.target.value, 7))}
          error={tried && !naira ? "Enter the amount of airtime" : undefined}
        />
      </Sheet>
    );
  }

  if (choosingBank) {
    return (
      <BankPicker
        banks={banks}
        failed={banksFailed}
        onRetry={() => loadBanks()}
        picked={bank ?? undefined}
        onPick={(b) => {
          setBank(b);
          setChoosingBank(false);
        }}
        onBack={() => setChoosingBank(false)}
      />
    );
  }

  const payee = to === "bank" ? holder.data : undefined;
  const next = () => {
    setTried(true);
    if (to === "bank" && (!payee || !bank)) return;
    setOrder({
      path: "/airtimeconverter",
      headers: { version: "1.0" },
      body: {
        network: network.network,
        number: normalisePhone(phone),
        amount,
        ...(to === "bank" ? { receiver: "bank", accountnumber: account, bankname: bank!.name, accountname: payee } : { receiver: "wallet" }),
      },
      amount: back,
      amountLabel: "You receive",
      button: "Send request",
      rows: [
        ["Airtime", `${money(naira)}, ${networkName(network.network)}`],
        ["From", normalisePhone(phone)],
        ["Paid into", to === "bank" ? `${bank!.name}, ${account}` : "Your main wallet"],
        ["Name", payee],
      ],
      done: {
        title: "Now send the airtime",
        note: (
          <>
            <BigCode label={`Send ${money(naira)} airtime to this number`} value={network.number} />
            <Note>Send it from {normalisePhone(phone)}. You get {money(back)} once the airtime arrives.</Note>
          </>
        ),
      },
    });
  };

  return (
    <Sheet
      title="Where should we pay you?"
      step={2}
      steps={2}
      onBack={() => setOnPayout(false)}
      footer={<PayBar label="You receive" amount={back} note={`from ${money(naira)} airtime`} button="Continue" onClick={next} fromWallet={false} busy={holder.isFetching} />}
    >
      <Segments<"wallet" | "bank">
        label="Where should we pay you?"
        options={[
          { value: "wallet", label: "My wallet" },
          { value: "bank", label: "My bank account" },
        ]}
        value={to}
        onChange={setTo}
      />
      {to === "bank" ? (
        <>
          <BankField value={bank?.name} loading={!banks && !banksFailed} onOpen={() => setChoosingBank(true)} error={tried && !bank ? "Choose your bank" : undefined} />
          <Field label="Account number" inputMode="numeric" autoComplete="off" placeholder="0123456789" value={account} onChange={(e) => setAccount(digits(e.target.value, 10))} error={holder.error?.message} />
          {holder.isFetching && <Skeleton className="h-[62px]" />}
          {payee && <Verified name={payee} detail={bank?.name} />}
          {tried && code && !payee && !holder.isFetching && !holder.error && <Wrong>Enter all 10 digits of the account number</Wrong>}
        </>
      ) : (
        <Note>The money goes into your main wallet, and you can spend it straight away.</Note>
      )}
      <Note>We show you the number to send the airtime to after you confirm.</Note>
    </Sheet>
  );
};
