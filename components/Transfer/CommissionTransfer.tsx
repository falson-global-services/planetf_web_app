"use client";
import React, { useCallback, useState } from "react";
import { Input } from "../ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import CustomButton from "../Form/CustomButton";
import { AlertIcon } from "@/icons/AlertIcon";
import { useForm } from "react-hook-form";
import { useUser } from "@/hooks/auth/useUser";
import { useRouter } from "next/navigation";
import { yupResolver } from "@hookform/resolvers/yup";
import { BonusTransferFormValues, bonusTransferSchema } from "@/models/auth";
import { useBonusTransfer } from "@/hooks/transfer/useWalletTransfer";
import { toast } from "react-toastify";
import { showAlert } from "@/hooks/showAlert";
import { formatAmount } from "@/utils/formatNumber";
import { Spinner } from "../Spinner";
import clsx from "clsx";

type Props = {};

export const CommissionTransfer = (props: Props) => {
  const { data: user, refetch } = useUser();
  const router = useRouter();

  const [amount, setAmount] = useState<string>("");
  const form = useForm<BonusTransferFormValues>({
    defaultValues: {
      wallet: "",
      amount: undefined,
    },
    mode: "all",
    resolver: yupResolver(bonusTransferSchema),
    context: { commission: user?.balances?.agent_commision },
  });

  const {
    formState: { errors, isValid },
    handleSubmit,
    register,
    getValues,
    setValue,
    reset,
    watch,
  } = form;

  const { mutate: bonusTransfer, isPending } = useBonusTransfer();

  const handleBonusTransfer = useCallback(
    (values: BonusTransferFormValues) => {
      // const reference = `REF-${Math.random().toString(36).substring(2, 15)}`;

      bonusTransfer(
        { ...values, wallet: "commission" },
        {
          onError: (error: any) => {
            console.log(error.message);
            toast.error(error?.message);
            showAlert({
              icon: "error",
              title: "Error",
              text: error.message,
            });
          },
          onSuccess: (response: any) => {
            console.log(response, "resrta");
            toast.success(response?.data?.message);
            showAlert({
              icon: "success",
              title: "Success",
              text: response?.data?.message,
            });
            reset();
            refetch();
            router.push("/user");
          },
        }
      );
    },
    [bonusTransfer, refetch, reset, router]
  );

  const amountValue = watch("amount");

  return (
    <form
      onSubmit={handleSubmit(handleBonusTransfer)}
      className="flex flex-col gap-6"
    >
      <div>
        <label className="text-neutral-800 text-sm font-medium mb-5">
          Amount
        </label>
        <Input
          type="number"
          placeholder=""
          className="w-full h-12 bg-zinc-100"
          {...register("amount")}
        />
        {errors?.amount && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.amount?.message}</p>
          </div>
        )}
      </div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          {amountValue && isValid && (
            <CustomButton
              className={clsx(
                "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80",
                { "opacity-40 hover:opacity-40 cursor-not-allowed": !isValid }
              )}
              disabled={!isValid}
            >
              Proceed
            </CustomButton>
          )}
        </AlertDialogTrigger>
        <AlertDialogContent className="w-[300px] pt-8 pb-6 ">
          <AlertDialogHeader className="mx-auto text-center">
            <div className="mx-auto flex flex-col items-center gap-5">
              <AlertIcon />
              <p className=" text-black text-sm font-medium ">
                ₦{formatAmount(getValues("amount"))}
              </p>
            </div>

            <AlertDialogDescription>
              <div className="max-w-[197px] text-center text-zinc-500 text-[13px] font-normal tracking-tight">
                {`About to transfer ₦${formatAmount(
                  getValues("amount")
                )} from your Commission Bonus to your
                wallet`}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <CustomButton onClick={() => handleSubmit(handleBonusTransfer)()}>
              {isPending ? <Spinner /> : "Proceed"}
            </CustomButton>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
};
