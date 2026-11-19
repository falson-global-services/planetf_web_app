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
import {
  UsernameVaidationFormValues,
  usernameValidationSchema,
  WalletTransferFormValues,
  walletTransferSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useVerifyUsername } from "@/hooks/transfer/useVerifyUsername";
import { toast } from "react-toastify";
import { showAlert } from "@/hooks/showAlert";
import { Button } from "../ui/button";
import { CheckCircleIcon } from "lucide-react";
import { Spinner } from "../Spinner";
import { useWalletTransfer } from "@/hooks/transfer/useWalletTransfer";
import { useUser } from "@/hooks/auth/useUser";
import { formatAmount } from "@/utils/formatNumber";
import { useRouter } from "next/navigation";
import clsx from "clsx";

type Props = {};

export const Wallet2WalletTransfer = (props: Props) => {
  const router = useRouter();
  const [usernameVerified, setUsernameVerified] = useState<boolean>(false);
  const [accountName, setAccountName] = useState("");

  const { data: user, refetch } = useUser();

  const form = useForm<UsernameVaidationFormValues>({
    defaultValues: {
      user_name: "",
    },
    mode: "all",
    resolver: yupResolver(usernameValidationSchema),
  });

  const transferForm = useForm<WalletTransferFormValues>({
    defaultValues: {
      user_name: "",
      amount: undefined,
      reference: "",
      narration: "",
    },
    mode: "all",
    resolver: yupResolver(walletTransferSchema),
    context: { wallet: user?.balances?.wallet },
  });

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
    setValue,
  } = form;

  const {
    formState: { errors: transferErrors, isValid },
    handleSubmit: transferHandleSubmit,
    register: transferRegister,
    getValues: transferGetValues,
    setValue: transFerSetValue,
    watch: transferWatch,
    reset,
  } = transferForm;

  const { mutate: verifyUsername, isPending } = useVerifyUsername();
  const { mutate: walletTransfer, isPending: walletPending } =
    useWalletTransfer();

  const handleVerifyUsername = useCallback(
    (values: UsernameVaidationFormValues) => {
      verifyUsername(values, {
        onError: (error: any) => {
          console.log(error.message);
          toast.error(error?.message);
          showAlert({
            icon: "error",
            title: "Error",
            text: error.message,
          });
          setUsernameVerified(false);
        },
        onSuccess: (response: any) => {
          console.log(response, "resrta_verifi");
          toast.success(response?.data?.message);
          showAlert({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
          setUsernameVerified(true);
          setAccountName(response?.data?.data);
        },
      });
    },
    [verifyUsername]
  );

  const handleWalletTransfer = useCallback(
    (values: WalletTransferFormValues) => {
      const reference = `REF-${Math.random().toString(36).substring(2, 15)}`;

      walletTransfer(
        { ...values, user_name: getValues("user_name"), reference },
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
    [getValues, refetch, reset, router, walletTransfer]
  );

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsernameVerified(false);
    setValue("user_name", e.target.value);
  };

  const amountValue = transferWatch("amount");
  const description = transferWatch("narration");

  return (
    <form
      onSubmit={transferHandleSubmit(handleWalletTransfer)}
      className="flex flex-col gap-6"
    >
      <div className="">
        <label className="text-neutral-800 text-sm font-medium mb-5">
          Recipient&apos;s Username/Email/Phonenumber
        </label>
        <Input
          type="text"
          placeholder=""
          className="w-full h-12 bg-zinc-100"
          {...register("user_name")}
          onChange={handleUsernameChange}
        />
        {usernameVerified ? (
          <div className="flex items-center gap-3 mt-2">
            <CheckCircleIcon className="h-6 w-6 text-green-500 " />
            <span className="text-sm font-medium text-neutral-800">
              {accountName}
            </span>
          </div>
        ) : (
          <Button
            type="button"
            className="mt-2"
            onClick={handleSubmit(handleVerifyUsername)}
          >
            {isPending ? <Spinner /> : "Verify"}
          </Button>
        )}
        {errors?.user_name && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.user_name?.message}</p>
          </div>
        )}
      </div>
      {usernameVerified && (
        <div>
          <label className="text-neutral-800 text-sm font-medium mb-5">
            Amount
          </label>
          <Input
            type="number"
            placeholder=""
            className="w-full h-12 bg-zinc-100"
            {...transferRegister("amount")}
          />
          {transferErrors?.amount && (
            <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
              <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                !
              </div>
              <p>{transferErrors?.amount?.message}</p>
            </div>
          )}
        </div>
      )}

      {amountValue && (
        <div>
          <label className="text-neutral-800 text-sm font-medium mb-5">
            Narration
          </label>
          <Input
            type="text"
            placeholder=""
            className="w-full h-12 bg-zinc-100"
            {...transferRegister("narration")}
          />
        </div>
      )}

      <AlertDialog>
        <AlertDialogTrigger asChild>
          {usernameVerified && amountValue && description && isValid && (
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
                ₦{formatAmount(transferGetValues("amount"))}
              </p>
            </div>

            <AlertDialogDescription>
              <div className="max-w-[197px] text-center text-zinc-500 text-[13px] font-normal tracking-tight">
                {`About to transfer ₦${formatAmount(
                  transferGetValues("amount")
                )} from your wallet to ${getValues("user_name")}
                wallet`}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <CustomButton
              type="button"
              onClick={() => transferHandleSubmit(handleWalletTransfer)()}
            >
              {walletPending ? <Spinner /> : "Proceed"}
            </CustomButton>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
};
