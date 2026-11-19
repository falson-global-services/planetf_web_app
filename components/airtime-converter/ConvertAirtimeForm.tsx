"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, BadgeCheck, Check, ChevronsUpDown, Copy, Info, Landmark, Wallet } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { showAlert } from "@/hooks/showAlert";
import clsx from "clsx";

import { StepCard } from "@/components/bills/StepCard";
import { NetworkTiles } from "@/components/bills/NetworkTiles";
import { AmountInput } from "@/components/bills/AmountInput";
import { OrderSummary } from "@/components/bills/OrderSummary";
import { ConfirmPurchaseModal } from "@/components/bills/ConfirmPurchaseModal";
import { BillsPageHeader } from "@/components/bills/BillsPageHeader";
import { billsFont } from "@/components/bills/font";
import { Spinner } from "@/components/Spinner";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { ConvertAirtimeFormValues, convertAirtimeSchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useConvertAirtime } from "@/hooks/billsPayments/useConvertAirtime";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import { useAirtimeConverter } from "@/hooks/queries/useAirtimeConverter";
import { useBankList } from "@/hooks/queries/useBankList";
import { ACCOUNT_NUMBER_LENGTH, useVerifyBankAccount } from "@/hooks/useVerifyBankAccount";
import { getNetworkImage } from "@/utils/data/networks";
import { formatAmount } from "@/utils/formatNumber";
import type { AirtimeConverterData, BankListData } from "@/types/transaction";

const QUICK_AMOUNTS = [500, 1000, 2000, 5000, 10000];
const PHONE_PATTERN = /^0[0-9]{10}$/;

type CreditMode = "bank" | "wallet";

const fieldClass = (invalid: boolean) =>
  clsx(
    "h-14 w-full rounded-xl border bg-white px-4 text-base tabular-nums text-slate-900 outline-none transition placeholder:text-slate-400",
    "focus:border-primary focus:ring-2 focus:ring-primary/20",
    invalid ? "border-red-400" : "border-slate-300",
  );

export const ConvertAirtimeForm = () => {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: convertAirtime, isPending } = useConvertAirtime();
  const { data: networks = [], isPending: networksLoading, error: networksError } = useAirtimeConverter();
  const { data: banks = [], isPending: banksLoading } = useBankList();

  const form = useForm<ConvertAirtimeFormValues>({
    defaultValues: { network: "", receiver: "", ref: "", number: "", amount: "", accountNumber: "", code: "", discount: 0, revNumber: "", pin: undefined },
    mode: "all",
    resolver: yupResolver(convertAirtimeSchema),
  });
  const {
    formState: { errors },
    register,
    setValue,
    getValues,
    watch,
  } = form;

  const [network, setNetwork] = useState<AirtimeConverterData | null>(null);
  const [mode, setMode] = useState<CreditMode>("wallet");
  const [bank, setBank] = useState<BankListData | null>(null);
  const [bankOpen, setBankOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const submit = usePurchaseFlow<any>(convertAirtime, { onDone: () => setConfirmOpen(false) });
  const account = useVerifyBankAccount(bank?.code ?? "", accountNumber);

  const amountValue = watch("amount") ?? "";
  const senderValue = watch("number") ?? "";
  const amount = Number(amountValue) || 0;
  const fee = network ? (network.discount / 100) * amount : 0;
  const receive = Math.max(amount - fee, 0);

  const amountReady = amount > 0 && !errors.amount;
  const senderReady = PHONE_PATTERN.test(senderValue) && !errors.number;

  const blockedReason = !network
    ? "Choose the network you're converting"
    : !amountReady
      ? "Enter the amount you are sending"
      : !senderReady
        ? "Enter the number you'll send from"
        : !agreed
          ? "Confirm the sending number"
          : null;

  const tiles = useMemo(
    () =>
      networks.map((n) => ({
        id: n.network,
        label: n.network,
        image: getNetworkImage(n.network.toUpperCase()),
        badge: `You get ${100 - n.discount}%`,
      })),
    [networks],
  );

  const handleNetwork = (id: string) => {
    const selected = networks.find((n) => n.network === id);
    if (!selected) return;
    setNetwork(selected);
    setValue("network", selected.network);
    setValue("revNumber", selected.number);
    setCopied(false);
  };

  const handleQuickPick = (value: number) =>
    setValue("amount", String(value), { shouldValidate: true, shouldDirty: true, shouldTouch: true });

  const copyNumber = async () => {
    if (!network) return;
    try {
      await navigator.clipboard.writeText(network.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the number is still visible to copy by hand */
    }
  };

  const handleProceed = () => {
    if (blockedReason) return;
    // unchanged rule: only accounts with a verified BVN can convert
    if (user?.user?.bvn !== true) {
      showAlert({
        title: "Account Restricted",
        html: "Your account was restricted based on CBN requirement. Kindly update your info to continue enjoying PlanetF services.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Update Info",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) router.push("/kyc");
      });
      return;
    }
    setConfirmOpen(true);
  };

  // the API only receives network, number, amount and pin (receiver is always the wallet)
  const handleConfirm = () => submit({ ...getValues() });

  if (userLoading) {
    return (
      <div className={clsx(billsFont.className, "mx-auto w-full max-w-6xl")} aria-busy="true">
        <div className="mb-6 h-12 w-64 rounded-xl bg-white motion-safe:animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-96 rounded-2xl bg-white motion-safe:animate-pulse" />
          <div className="h-96 rounded-2xl bg-white motion-safe:animate-pulse" />
        </div>
      </div>
    );
  }

  const networkLogo = network ? getNetworkImage(network.network.toUpperCase()) : null;
  const creditLabel = mode === "bank" ? "My bank account" : "My wallet";

  return (
    <div className={clsx(billsFont.className, "w-full")}>
      <div className="mx-auto w-full max-w-6xl">
        <BillsPageHeader
          title="Airtime to cash"
          subtitle="Convert your airtime into cash."
          balance={user?.balances?.wallet}
        />

        <p className="mb-6 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          Airtime to Cash conversion requires verification and is not an instant payment. Please be
          patient while we complete the verification.
        </p>

        <form
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="flex flex-col gap-5">
            <StepCard step={1} title="Choose a network" hint="The share you receive is shown on each network." done={!!network}>
              {networksError ? (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {networksError.message || "Could not load networks. Please try again."}
                </p>
              ) : networksLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-busy="true">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="h-[88px] rounded-xl bg-slate-100 motion-safe:animate-pulse" />
                  ))}
                </div>
              ) : (
                <NetworkTiles
                  name="converter-network"
                  ariaLabel="Network provider"
                  items={tiles}
                  value={network?.network ?? null}
                  onChange={handleNetwork}
                />
              )}
            </StepCard>

            <StepCard step={2} title="Where should the cash go?" done>
              <div role="radiogroup" aria-label="Credit mode" className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { id: "wallet", label: "My wallet", icon: Wallet },
                    { id: "bank", label: "My bank account", icon: Landmark },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <label key={id} className="relative block">
                    <input
                      type="radio"
                      name="credit-mode"
                      className="peer sr-only"
                      checked={mode === id}
                      onChange={() => setMode(id)}
                    />
                    <span
                      className={clsx(
                        "flex min-h-[64px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800",
                        "transition duration-200 hover:border-slate-300",
                        "peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-1 peer-checked:ring-primary",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
                      )}
                    >
                      <Icon size={20} className="text-primary" aria-hidden="true" />
                      {label}
                    </span>
                  </label>
                ))}
              </div>

              {mode === "bank" && (
                <div className="mt-5 flex flex-col gap-4">
                  <div>
                    <span id="bank-label" className="mb-2 block text-sm font-medium text-slate-700">
                      Bank
                    </span>
                    <Popover open={bankOpen} onOpenChange={setBankOpen}>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          role="combobox"
                          aria-expanded={bankOpen}
                          aria-controls="bank-listbox"
                          aria-labelledby="bank-label"
                          disabled={banksLoading}
                          className={clsx(fieldClass(false), "flex items-center justify-between text-left")}
                        >
                          <span className={clsx("truncate", !bank && "text-slate-400")}>
                            {banksLoading ? "Loading banks…" : (bank?.name ?? "Select your bank")}
                          </span>
                          <ChevronsUpDown size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent id="bank-listbox" className="w-[--radix-popover-trigger-width] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search banks…" />
                          <CommandList>
                            <CommandEmpty>No bank found.</CommandEmpty>
                            <CommandGroup>
                            {banks.map((b) => (
                              <CommandItem
                                key={`${b.code}-${b.name}`}
                                value={b.name}
                                onSelect={() => {
                                  setBank(b);
                                  setValue("code", b.name);
                                  setBankOpen(false);
                                }}
                              >
                                <Check
                                  size={16}
                                  className={clsx("mr-2", bank?.code === b.code ? "opacity-100" : "opacity-0")}
                                  aria-hidden="true"
                                />
                                {b.name}
                              </CommandItem>
                            ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <label htmlFor="converter-account" className="mb-2 block text-sm font-medium text-slate-700">
                      Account number
                    </label>
                    <input
                      id="converter-account"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={ACCOUNT_NUMBER_LENGTH}
                      placeholder="10-digit account number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                      className={fieldClass(false)}
                    />
                    <div aria-live="polite" className="mt-2 min-h-[20px] text-sm">
                      {account.isFetching && (
                        <span className="inline-flex items-center gap-2 text-slate-500">
                          <Spinner /> Checking account…
                        </span>
                      )}
                      {account.isSuccess && account.data && (
                        <span className="inline-flex items-center gap-2 text-emerald-700">
                          <BadgeCheck size={16} aria-hidden="true" />
                          <strong className="font-semibold">{String(account.data)}</strong>
                        </span>
                      )}
                      {account.isError && (
                        <span role="alert" className="inline-flex items-center gap-1.5 text-red-600">
                          <AlertCircle size={14} aria-hidden="true" />
                          {account.error.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </StepCard>

            <StepCard step={3} title="Amount you are sending" hint="Enter the exact amount of airtime you will send." done={amountReady}>
              <AmountInput
                register={register("amount")}
                error={errors.amount}
                value={amountValue}
                quickAmounts={QUICK_AMOUNTS}
                onQuickPick={handleQuickPick}
              />
            </StepCard>

            <StepCard step={4} title="Send the airtime" hint="Transfer from the number below, to our receiving number." done={senderReady && agreed}>
              <label htmlFor="converter-sender" className="mb-2 block text-sm font-medium text-slate-700">
                Number you are sending from
              </label>
              <input
                id="converter-sender"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={11}
                placeholder="08012345678"
                aria-invalid={!!errors.number}
                aria-describedby={errors.number ? "converter-sender-error" : undefined}
                {...register("number")}
                onKeyPress={(e) => {
                  if (!/^\d+$/.test(e.key)) e.preventDefault();
                }}
                className={fieldClass(!!errors.number)}
              />
              {errors.number && (
                <p id="converter-sender-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle size={14} aria-hidden="true" />
                  {errors.number.message}
                </p>
              )}

              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#164E63]"
                />
                <span>
                  The number above must be the same number your airtime is coming from. Sending from a
                  different number is not acceptable and you won&apos;t be paid. I agree.
                </span>
              </label>

              <div className="mt-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4">
                <p className="text-sm text-slate-600">Send your airtime to</p>
                {network ? (
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-2xl font-bold tabular-nums text-primary">{network.number}</p>
                    <button
                      type="button"
                      onClick={copyNumber}
                      className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">Choose a network to see the receiving number.</p>
                )}
              </div>
            </StepCard>
          </div>

          <OrderSummary
            rows={[
              {
                label: "Network",
                value: network ? (
                  <span className="inline-flex items-center gap-2">
                    {networkLogo && <Image src={networkLogo} alt="" width={20} height={20} className="rounded-full" />}
                    {network.network}
                  </span>
                ) : (
                  "—"
                ),
              },
              { label: "You send", value: amount > 0 ? `₦${formatAmount(amount)}` : "—" },
              { label: `Fee${network ? ` (${network.discount}%)` : ""}`, value: network && amount > 0 ? `₦${formatAmount(fee)}` : "—" },
              { label: "Credit to", value: creditLabel },
              { label: "Sending from", value: senderReady ? senderValue : "—" },
              { label: "Send to", value: network?.number ?? "—" },
            ]}
            total={`₦${formatAmount(receive)}`}
            totalLabel="You receive"
            blockedReason={blockedReason}
            ctaLabel="Review & convert"
            onProceed={handleProceed}
          />
        </form>
      </div>

      <ConfirmPurchaseModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        header={
          <>
            {networkLogo && <Image src={networkLogo} alt="" width={44} height={44} className="rounded-full" />}
            <div className="min-w-0">
              <p className="text-sm text-slate-500">Airtime to cash</p>
              <p className="truncate font-semibold text-slate-900">{network?.network}</p>
            </div>
          </>
        }
        rows={[
          { label: "Sending from", value: senderValue },
          { label: "Send airtime to", value: network?.number ?? "" },
          { label: "Amount", value: `₦${formatAmount(amount)}` },
          { label: "Credit to", value: creditLabel },
          ...(mode === "bank" && bank ? [{ label: "Bank", value: bank.name }] : []),
          ...(mode === "bank" && account.data ? [{ label: "Account name", value: String(account.data) }] : []),
          ...(mode === "bank" && accountNumber ? [{ label: "Account number", value: accountNumber }] : []),
        ]}
        total={`₦${formatAmount(receive)}`}
        totalLabel="You receive"
        confirmLabel="Convert"
        isSubmitting={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
