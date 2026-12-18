"use client";

import { Button, Card, Empty, Field, Group, LoadFailed, Logo, Narrow, Note, Pick, Skeleton, Verified } from "@/components/calm/ui";
import { useBulkWallets } from "@/hooks/queries/useBulkData";
import { findUser } from "@/utils/findUser";
import { api, errorText } from "@/utils/refills";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, Wifi } from "lucide-react";
import { FormEvent, useId, useState } from "react";

const BulkTransfer = () => {
  const queryClient = useQueryClient();
  const radio = useId();
  const { data: wallets, isError, refetch } = useBulkWallets();
  const [picked, setPicked] = useState<number>();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState("");
  const find = useMutation({ mutationFn: findUser });
  const wallet = wallets?.find((w) => w.id === picked) ?? wallets?.find((w) => Number(w.balance) > 0) ?? wallets?.[0];
  const gigabytes = Number(amount) || 0;
  const tooMuch = gigabytes > Number(wallet?.balance ?? 0);
  const found = find.data?.wanted === to.trim() ? find.data : undefined;

  const send = useMutation({
    mutationFn: (body: object) => api("post", "cg-bundles-transfer", body),
    onSuccess: () => {
      setSent(`${gigabytes} GB sent to ${found?.name ?? to}`);
      setTo("");
      setAmount("");
      setTried(false);
      find.reset();
      queryClient.invalidateQueries({ queryKey: ["cg"] });
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    setSent("");
    send.reset();
    if (!wallet || !to.trim()) return;
    // The first press shows whose account it is, the second one sends
    if (!found) return find.mutate(to.trim());
    if (gigabytes < 1 || tooMuch) return;
    send.mutate({ cgwallet_id: wallet.id, user_name: found.userName, amount: gigabytes });
  };

  return (
    <Narrow>
      <Card>
        {isError ? (
          <LoadFailed what="Your stock" onRetry={() => refetch()} />
        ) : !wallets ? (
          <Skeleton className="h-72" />
        ) : !wallets.length ? (
          <Empty icon={Wifi} title="No bulk data wallet yet">
            Become a reseller to buy data in bulk.
          </Empty>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Group label="Send from" className="flex flex-col gap-2">
              {wallets.map((w) => (
                <Pick key={w.id} name={radio} checked={wallet?.id === w.id} onPick={() => setPicked(w.id)} lookClassName="min-h-[56px] items-center gap-3 px-3.5 py-2">
                  <Logo name={w.name} size={32} />
                  <span className="min-w-0 flex-1 font-medium">{w.name.replace(/_/g, " ")}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{Number(w.balance).toLocaleString("en-NG")} GB</span>
                </Pick>
              ))}
            </Group>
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
              error={find.isError ? errorText(find.error) : tried && !to ? "Enter who to send it to" : undefined}
            />
            {found && <Verified name={found.name} detail={`PlanetF user, ${found.userName}`} />}
            <Field
              label="How much?"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              after={<span className="font-semibold">GB</span>}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, "").slice(0, 8))}
              error={tooMuch ? `You have ${wallet?.balance} GB in this wallet` : tried && found && gigabytes < 1 ? "Enter 1 GB or more" : undefined}
            />
            {send.isError && (
              <Note icon={CircleAlert} tone="bad">
                {errorText(send.error)}
              </Note>
            )}
            {sent && <Verified name={sent} />}
            <Button type="submit" busy={send.isPending || find.isPending}>
              {found ? `Send ${gigabytes || ""} GB`.replace("  ", " ") : "Check the name"}
            </Button>
          </form>
        )}
      </Card>
    </Narrow>
  );
};

export default BulkTransfer;
