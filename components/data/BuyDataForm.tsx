"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import Swal from "sweetalert2";
import { toast } from "sonner";

import CustomButton from "@/components/Form/CustomButton";
import { DropDown } from "@/components/Form/Dropdown";
import { ReadOnlyTextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import { DataTransaction } from "@/components/Transactions/DataTransactions";
import { NetworkPicker } from "@/components/data/NetworkPicker";
import { DataTabs } from "@/components/data/DataTabs";
import { RecipientInput } from "@/components/data/RecipientInput";
import { ConfirmDataModal } from "@/components/data/ConfirmDataModal";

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
import type { DataPlan, PaymentWallet } from "@/types/data";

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

  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [isMulti, setIsMulti] = useState(false);
  const [numbers, setNumbers] = useState<string[]>([]);
  const [recipientRequired, setRecipientRequired] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmedNumber, setConfirmedNumber] = useState("");

  const walletBalance = user?.balances?.wallet;

  // ----- payment wallets ---------------------------------------------------
  const wallets: PaymentWallet[] = useMemo(
    () => [
      ...(cgWallets ?? []).map(({ name, balance }) => ({ name, balance })),
      { name: "wallet", balance: `₦${formatAmount(Number(walletBalance))}` },
    ],
    [cgWallets, walletBalance],
  );

  const paymentOptions = useMemo(
    () =>
      getPaymentWallets(wallets, selectedPlan).map((w) => ({
        key: w.name,
        label: `${w.name} - ${w.balance}`,
      })),
    [wallets, selectedPlan],
  );

  // A payment method chosen for a previous plan must not leak into this one.
  const payment = paymentOptions.some((o) => o.key === selectedPayment)
    ? selectedPayment
    : null;

  // ----- balance check -----------------------------------------------------
  const price = selectedPlan ? parseFloat(selectedPlan.price) : undefined;
  const balanceError =
    walletBalance !== undefined &&
    price !== undefined &&
    Number(walletBalance) < price;

  // ----- handlers ----------------------------------------------------------
  const handleSelectGroup = async (group: { network: string; product_code: string }) => {
    setActiveGroup(`${group.network}-${group.product_code}`);
    setPlansLoading(true);
    try {
      const result: DataPlan[] = await getDataCategories(
        group.network,
        group.product_code,
      );
      setPlans(
        [...(result ?? [])].sort(
          (a, b) => parseFloat(a.price) - parseFloat(b.price),
        ),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load plans");
    } finally {
      setPlansLoading(false);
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
    const values = getValues();
    if (isMulti ? numbers.length === 0 : !values.number) {
      setRecipientRequired(true);
      return;
    }
    setRecipientRequired(false);
    setConfirmedNumber(values.number);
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

  if (userLoading) return <div>Loading...</div>;

  const proceedDisabled = !isValid || balanceError;

  return (
    <div className="rounded-md w-full h-full">
      <div className="w-full lg:w-11/12 mx-auto">
        <DataTabs />
        <h2 className="lg:text-center text-2xl font-bold xl:text-left xl:text-3xl">
          Data TopUp
        </h2>

        <form className="mt-8 flex flex-col gap-4 lg:w-1/2" onSubmit={(e) => e.preventDefault()}>
          <NetworkPicker
            groups={planGroups}
            active={activeGroup}
            onSelect={handleSelectGroup}
          />

          {plansLoading ? (
            <Spinner />
          ) : (
            plans.length > 0 && (
              <DropDown
                options={plans.map((plan) => ({
                  key: plan.coded,
                  label: `${plan.network} - ${plan.name} - ₦${formatAmount(plan.price)} `,
                }))}
                currentValue={selectedPlan?.coded || undefined}
                placeholder="----Choose---"
                onSelect={handleSelectPlan}
                buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
              />
            )
          )}

          <div className="w-full">
            <ReadOnlyTextInput
              label="Amount"
              placeholder=""
              value={selectedPlan ? `₦ ${formatAmount(selectedPlan.price)}` : ""}
              className={clsx(
                "bg-gray-100 rounded-sm border",
                balanceError ? "border-red-500 text-red-500" : "border-zinc-600",
              )}
            />
            {balanceError && (
              <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                  !
                </div>
                <p>Amount exceeds wallet balance</p>
              </div>
            )}
          </div>

          <RecipientInput
            isMulti={isMulti}
            onToggleMulti={() => setIsMulti((prev) => !prev)}
            register={register("number")}
            singleError={errors.number}
            numbers={numbers}
            onNumbersChange={setNumbers}
            showRequiredError={recipientRequired}
          />

          <p className="text-red-500/80 text-sm font-medium mt-2">
            Dear Customer always be certain that you have entered the correct
            number as PLANETF will not be responsible for any number entered
            incorrectly. Thank You.{" "}
          </p>

          <div className="w-full mb-3">
            <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
              Payment Method
            </label>
            <DropDown
              options={paymentOptions}
              currentValue={payment || undefined}
              placeholder="Select Payment Method "
              onSelect={setSelectedPayment}
              buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
            />
          </div>

          <CustomButton
            onClick={(e) => {
              e.preventDefault();
              handleProceed();
            }}
            className={clsx(
              "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80",
              { "opacity-40 hover:opacity-40 cursor-not-allowed": proceedDisabled },
            )}
            disabled={proceedDisabled}
          >
            Proceed
          </CustomButton>
        </form>
      </div>

      <div className="mt-16">
        <DataTransaction />
      </div>

      <ConfirmDataModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        plan={selectedPlan}
        recipients={recipients}
        isSubmitting={isPending || plansLoading}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
