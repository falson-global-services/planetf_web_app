"use client";

import { BigCode, Button, buttonClass, Card, Empty, LoadFailed, Logo, money, Note, Page, Pills, Segments, Skeleton } from "@/components/calm/ui";
import { Checkout, Order } from "@/components/services/Checkout";
import { PayBar } from "@/components/services/PayBar";
import { ServiceDialog, Sheet } from "@/components/services/ServiceDialog";
import { useBulkBundles } from "@/hooks/queries/useBulkData";
import type { CGWallet } from "@/types/cg";
import { api, errorText } from "@/utils/refills";
import { useMutation } from "@tanstack/react-query";
import { CircleAlert, Check, Paperclip, Wifi } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

const tidy = (text: string) => text.replace(/_/g, " ");

export const CgBundle = () => {
  const params = useSearchParams();
  const { data, isError, refetch } = useBulkBundles();
  const [picked, setPicked] = useState<string | null>(null);
  const [buying, setBuying] = useState<CGWallet | null>(null);

  const kinds = Array.from(new Set(data?.bundles.map((b) => `${b.network} ${b.type}`)));
  const asked = `${params.get("network")} ${params.get("type")}`;
  const kind = picked ?? (kinds.includes(asked) ? asked : "all");
  const bundles = data?.bundles.filter((b) => kind === "all" || `${b.network} ${b.type}` === kind);

  return (
    <Page>
      {kinds.length > 1 && <Pills label="Kind of data" options={[{ value: "all", label: "All" }, ...kinds.map((k) => ({ value: k, label: tidy(k) }))]} value={kind} onChange={setPicked} />}
      {isError ? (
        <Card>
          <LoadFailed what="The bundles" onRetry={() => refetch()} />
        </Card>
      ) : !bundles ? (
        <Skeleton className="h-72 !bg-pf-line" />
      ) : !bundles.length ? (
        <Card>
          <Empty icon={Wifi} title="Nothing on sale right now">
            Please check again later.
          </Empty>
        </Card>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {bundles.map((b) => (
            <Card key={b.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Logo name={b.network} />
                <div className="min-w-0 flex-1">
                  <h2 className="break-words font-semibold">{b.display_name}</h2>
                  <p className="text-[13px] text-pf-muted">
                    {b.value} GB, {tidy(`${b.network} ${b.type}`)}
                  </p>
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="text-lg font-semibold tabular-nums">{money(b.price)}</span>
                <Button size="sm" onClick={() => setBuying(b)} aria-label={`Buy ${b.display_name}`}>
                  Buy
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      {buying && (
        <ServiceDialog title="Buy CG data" onClose={() => setBuying(null)}>
          {() => <BuyBundle bundle={buying} bank={data?.bank ?? ""} onDone={() => setBuying(null)} />}
        </ServiceDialog>
      )}
    </Page>
  );
};

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("We couldn't read that picture. Choose another one."));
    // The backend wants the picture's data only, without the "data:image/png;base64," in front
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.readAsDataURL(file);
  });

const BuyBundle = ({ bundle, bank, onDone }: { bundle: CGWallet; bank: string; onDone: () => void }) => {
  const [by, setBy] = useState<"wallet" | "transfer">("wallet");
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const price = Number(bundle.price);
  const submit = useMutation({
    mutationFn: async () => api("post", "cg-bundles-buy", { bundle_id: String(bundle.id), paywith: "transfer", receipt: await toBase64(file!) }),
  });

  if (order) return <Checkout order={order} step={2} steps={2} onBack={() => setOrder(null)} onAgain={() => setOrder(null)} />;

  if (submit.isSuccess) {
    return (
      <Sheet title="Receipt sent" footer={<Button className="w-full" onClick={onDone}>Done</Button>}>
        <div role="status" className="flex flex-col items-center gap-3 py-3 text-center">
          <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-full bg-[#E6F2EC] text-pf-good">
            <Check size={30} />
          </span>
          <p>We add {bundle.display_name} to your stock once we confirm your payment.</p>
        </div>
      </Sheet>
    );
  }

  const tabs = (
    <Segments<"wallet" | "transfer">
      label="Pay with"
      options={[
        { value: "wallet", label: "Pay from wallet" },
        { value: "transfer", label: "Bank transfer" },
      ]}
      value={by}
      onChange={setBy}
    />
  );
  const summary = (
    <div className="flex items-center gap-3 rounded-[14px] bg-pf-soft p-3.5">
      <Logo name={bundle.network} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{bundle.display_name}</span>
        <span className="block text-[13px] text-pf-muted">
          {bundle.value} GB, {tidy(`${bundle.network} ${bundle.type}`)}
        </span>
      </span>
    </div>
  );

  if (by === "wallet") {
    return (
      <Sheet
        title="Buy CG data"
        step={1}
        steps={2}
        footer={
          <PayBar
            amount={price}
            button="Pay now"
            onClick={() =>
              setOrder({
                path: "/cg-bundles-buy",
                body: { bundle_id: String(bundle.id), paywith: "wallet" },
                refField: null,
                amount: price,
                payWith: "Main wallet",
                rows: [["Buying", bundle.display_name], ["Data", `${bundle.value} GB`]],
                done: { title: `${bundle.value} GB added to your stock` },
              })
            }
          />
        }
      >
        {tabs}
        {summary}
      </Sheet>
    );
  }

  return (
    <Sheet
      title="Buy CG data"
      footer={
        <Button className="w-full" disabled={!file} busy={submit.isPending} onClick={() => submit.mutate()}>
          Send my receipt
        </Button>
      }
    >
      {tabs}
      {summary}
      {bank && <BigCode label={`Send ${money(price)} to`} value={bank} />}
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Then add a picture of your payment receipt</span>
        <label className={buttonClass("line") + " relative cursor-pointer focus-within:ring-2 focus-within:ring-primary"}>
          <Paperclip size={18} aria-hidden="true" />
          <span className="min-w-0 truncate">{file ? file.name : "Choose a picture"}</span>
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => {
              const chosen = e.target.files?.[0] ?? null;
              const tooBig = !!chosen && chosen.size > 5 * 1024 * 1024;
              setProblem(tooBig ? "That picture is too big. Choose one under 5 MB." : "");
              setFile(tooBig ? null : chosen);
            }}
          />
        </label>
      </div>
      {(problem || submit.isError) && (
        <Note icon={CircleAlert} tone="bad">
          {problem || errorText(submit.error)}
        </Note>
      )}
    </Sheet>
  );
};
