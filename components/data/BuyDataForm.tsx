"use client";

import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import Link from "next/link";
import Swal from "sweetalert2";
import { toast } from "sonner";
import { Info, Wallet } from "lucide-react";

import { DataTransaction } from "@/components/Transactions/DataTransactions";
import { StepCard } from "@/components/data/StepCard";
import { NetworkPicker } from "@/components/data/NetworkPicker";
import { PlanGrid } from "@/components/data/PlanGrid";
import { RecipientInput } from "@/components/data/RecipientInput";
import { PaymentSelect } from "@/components/data/PaymentSelect";
import { OrderSummary } from "@/components/data/OrderSummary";
import { ConfirmDataModal } from "@/components/data/ConfirmDataModal";
import { dataFont } from "@/components/data/font";

import { BuyDataFormValues, buyDataSchema } from "@/models/auth";
import { useUser } from "@/hooks/auth/useUser";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import { promptForPin } from "@/hooks/promptForPin";
import { useBuyData } from "@/hooks/billsPayments/useBuyData";
import { useAllDataPlans } from "@/hooks/queries/useAllDataPlans";
import { useCGWallets } from "@/hooks/queries/useCGWallets";
import { getDataCategories } from "@/query/getdataCategories";
import { formatAmount } from "@/utils/formatNumber";
import { getPaymentWallets } from "@/utils/data/paymentOptions";
import type { DataPlan, DataPlanGroup, PaymentWallet } from "@/types/data";

const MAIN_WALLET = "wallet";
const walletLabel = (name: string | null) =>
  name === null ? null : name === MAIN_WALLET ? "Main wallet" : name;

export const BuyDataForm = () => {
  const router = useRouter();
  const { isPinEnabled } = useEnabledPin();
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: buyData, isPending } = useBuyData();
  const planGroups = useAllDataPlans();
  const { data: cgWallets } = useCGWallets();

  const form = useForm<BuyDataFormValues>({
    defaultValues: {
      coded: "",
      payment: "",
      promo: "0",
      ref: "",
      number: "",
      name: "",
      pin: undefined,
    },
    mode: "all",
    resolver: yupResolver(buyDataSchema),
  });
  const {
    formState: { errors, isValid },
    setValue,
    getValues,
    register,
  } = form;

  const [network, setNetwork] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [isMulti, setIsMulti] = useState(false);
  const [numbers, setNumbers] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmedNumber, setConfirmedNumber] = useState("");
  const planRequest = useRef(0); // ignore plan responses that arrive out of order

  const walletBalance = user?.balances?.wallet;

  // ----- payment wallets ---------------------------------------------------
  const wallets: PaymentWallet[] = useMemo(
    () => [
      { name: MAIN_WALLET, balance: `₦${formatAmount(Number(walletBalance))}` },
      ...(cgWallets ?? []).map(({ name, balance }) => ({ name, balance })),
    ],
    [cgWallets, walletBalance],
  );

  const paymentOptions = useMemo(
    () => getPaymentWallets(wallets, selectedPlan),
    [wallets, selectedPlan],
  );

  // A payment method chosen for a previous plan must not leak into this one.
  // With no valid choice, default to the main wallet when it is available.
  const payment = paymentOptions.some((o) => o.name === selectedPayment)
    ? selectedPayment
    : paymentOptions.some((o) => o.name === MAIN_WALLET)
      ? MAIN_WALLET
      : null;

  // ----- validation --------------------------------------------------------
  const price = selectedPlan ? parseFloat(selectedPlan.price) : undefined;
  const balanceError =
    walletBalance !== undefined &&
    price !== undefined &&
    Number(walletBalance) < price;

  // In multi-number mode the single-number field is hidden, so its validity
  // must not gate the button.
  const recipientsReady = isMulti ? numbers.length > 0 : isValid;
  const recipientCount = isMulti ? numbers.length : isValid ? 1 : 0;

  const blockedReason = !selectedPlan
    ? "Choose a plan to continue"
    : !recipientsReady
      ? isMulti
        ? "Add at least one phone number"
        : "Enter a valid phone number"
      : balanceError
        ? "Fund your wallet to continue"
        : null;

  // ----- handlers ----------------------------------------------------------
  const clearPlan = () => {
    setSelectedPlan(null);
    setValue("coded", "");
    setValue("name", "");
    setValue("network", "");
    setValue("amount", "");
  };

  const loadCategory = async (group: DataPlanGroup) => {
    const request = ++planRequest.current;
    setCategory(group.product_code);
    clearPlan();
    setPlansLoading(true);
    try {
      const result: DataPlan[] = await getDataCategories(
        group.network,
        group.product_code,
      );
      if (request !== planRequest.current) return;
      setPlans(
        [...(result ?? [])].sort(
          (a, b) => parseFloat(a.price) - parseFloat(b.price),
        ),
      );
    } catch (error) {
      if (request !== planRequest.current) return;
      setPlans([]);
      toast.error(error instanceof Error ? error.message : "Could not load plans");
    } finally {
      if (request === planRequest.current) setPlansLoading(false);
    }
  };

  const handleSelectNetwork = (name: string) => {
    setNetwork(name);
    setPlans([]);
    const first = planGroups.find((g) => g.network === name);
    if (first) {
      loadCategory(first);
    } else {
      planRequest.current++;
      setCategory(null);
      setPlansLoading(false);
      clearPlan();
    }
  };

  const handleSelectPlan = (coded: string) => {
    const plan = plans.find((p) => p.coded === coded);
    if (!plan) return;
    setValue("coded", plan.coded);
    setValue("name", plan.name);
    setValue("network", plan.network);
    setValue("amount", plan.price);
    setSelectedPlan(plan);
  };

  const recipients = isMulti ? numbers : confirmedNumber ? [confirmedNumber] : [];

  const handleProceed = () => {
    if (blockedReason) return;
    setConfirmedNumber(getValues().number);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    const values = getValues();
    const payload: BuyDataFormValues = {
      ...values,
      number: isMulti ? numbers.join(",") : values.number,
      amount: (selectedPlan ? parseFloat(selectedPlan.price) : 0).toString(), // per number; the API distributes to each recipient
      payment: payment || undefined,
    };

    try {
      if (isPinEnabled) {
        const pin = await promptForPin();
        if (!pin) return;
        payload.pin = pin;
      }
    } catch (error) {
      console.error("Error prompting for PIN:", error);
      return;
    }

    buyData(payload, {
      onError: (error: unknown) => {
        if (error instanceof Error) {
          toast.error(error.message);
          Swal.fire({ icon: "error", title: "Error", text: error.message });
        }
      },
      onSuccess: (response: any) => {
        toast.success(response?.data?.message);
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response?.data?.message,
          confirmButtonText: "Okay",
        }).then(() => {
          setConfirmOpen(false);
          router.push("/user");
        });
      },
    });
  };

  if (userLoading) {
    return (
      <div className={clsx(dataFont.className, "mx-auto w-full max-w-6xl")} aria-busy="true">
        <div className="mb-6 h-11 w-72 rounded-full bg-white motion-safe:animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-96 rounded-2xl bg-white motion-safe:animate-pulse" />
          <div className="h-96 rounded-2xl bg-white motion-safe:animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className={clsx(dataFont.className, "w-full")}>
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Buy data</h1>
            <p className="mt-1 text-sm text-slate-500">
              Instant top-up on MTN, GLO, Airtel and 9mobile.
            </p>
          </div>
          <Link
            href="/user/fundwallet"
            className="flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-sm ring-1 ring-slate-200 transition hover:ring-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Wallet size={16} className="text-primary" aria-hidden="true" />
            <span className="text-slate-500">Wallet</span>
            <span className="font-semibold tabular-nums text-slate-900">
              ₦{formatAmount(Number(walletBalance))}
            </span>
          </Link>
        </header>

        <form
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="flex flex-col gap-5">
            <StepCard
              step={1}
              title="Choose a network"
              hint="Select who you're buying for."
              done={!!network && !!category}
            >
              <NetworkPicker
                groups={planGroups}
                network={network}
                category={category}
                onSelectNetwork={handleSelectNetwork}
                onSelectCategory={loadCategory}
              />
            </StepCard>

            <StepCard
              step={2}
              title="Pick a plan"
              hint="Cheapest first."
              done={!!selectedPlan}
            >
              <PlanGrid
                plans={plans}
                loading={plansLoading}
                hasNetwork={!!network}
                selectedCode={selectedPlan?.coded ?? null}
                onSelect={handleSelectPlan}
              />
            </StepCard>

            <StepCard
              step={3}
              title="Who is it for?"
              hint="Send to one number or many at once."
              done={recipientsReady}
            >
              <RecipientInput
                isMulti={isMulti}
                onModeChange={setIsMulti}
                register={register("number")}
                singleError={errors.number}
                numbers={numbers}
                onNumbersChange={setNumbers}
              />
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
                <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                Dear Customer always be certain that you have entered the correct
                number as PLANETF will not be responsible for any number entered
                incorrectly. Thank You.
              </p>
            </StepCard>

            <StepCard
              step={4}
              title="Pay with"
              hint="Choose which wallet to use."
              done={!!selectedPlan && !!payment}
            >
              <PaymentSelect
                options={paymentOptions}
                value={payment}
                onChange={setSelectedPayment}
              />
            </StepCard>
          </div>

          <OrderSummary
            plan={selectedPlan}
            recipientCount={recipientCount}
            paymentLabel={selectedPlan ? walletLabel(payment) : null}
            blockedReason={blockedReason}
            insufficientBalance={balanceError}
            onProceed={handleProceed}
          />
        </form>

        <section className="mt-12" aria-label="Recent data purchases">
          <DataTransaction />
        </section>
      </div>

      <ConfirmDataModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        plan={selectedPlan}
        recipients={recipients}
        paymentLabel={walletLabel(payment)}
        isSubmitting={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
