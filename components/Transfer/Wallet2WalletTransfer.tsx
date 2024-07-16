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
import Swal from "sweetalert2";
import { Button } from "../ui/button";
import { CheckCircleIcon } from "lucide-react";
import { Spinner } from "../Spinner";
import { useWalletTransfer } from "@/hooks/transfer/useWalletTransfer";
import { useUser } from "@/hooks/auth/useUser";
import { formatAmount } from "@/utils/formatNumber";

type Props = {};

export const Wallet2WalletTransfer = (props: Props) => {
  // const router = useRouter()
  const [usernameVerified, setUsernameVerified] = useState<boolean>(false);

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
      amount: "",
      reference: "",
    },
    mode: "all",
    resolver: yupResolver(walletTransferSchema),
  });

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
    setValue,
  } = form;

  const {
    formState: { errors: transferErrors },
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
          Swal.fire({
            icon: "error",
            title: "Error",
            text: error.message,
          });
          setUsernameVerified(false);
        },
        onSuccess: (response: any) => {
          console.log(response, "resrta");
          toast.success(response?.data?.message);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
          setUsernameVerified(true);
        },
      });
    },
    [verifyUsername]
  );

  const handleWalletTransfer = useCallback(
    (values: WalletTransferFormValues) => {
      walletTransfer(
        { ...values, user_name: getValues("user_name"), reference: "" },
        {
          onError: (error: any) => {
            console.log(error.message);
            toast.error(error?.message);
            Swal.fire({
              icon: "error",
              title: "Error",
              text: error.message,
            });
          },
          onSuccess: (response: any) => {
            console.log(response, "resrta");
            toast.success(response?.data?.message);
            Swal.fire({
              icon: "success",
              title: "Success",
              text: response?.data?.message,
            });
            reset();
            refetch();
          },
        }
      );
    },
    [getValues, refetch, reset, walletTransfer]
  );

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsernameVerified(false);
    setValue("user_name", e.target.value);
  };

  const amountValue = transferWatch("amount");

  return (
    <form
      onSubmit={transferHandleSubmit(handleWalletTransfer)}
      className="flex flex-col gap-6"
    >
      <div className="">
        <label className="text-neutral-800 text-sm font-medium mb-5">
          Recipient&apos;s Username
        </label>
        <Input
          type="text"
          placeholder=""
          className="w-full h-12 bg-zinc-100"
          {...register("user_name")}
          onChange={handleUsernameChange}
        />
        {usernameVerified ? (
          <CheckCircleIcon className="h-6 w-6 text-green-500 mt-2" />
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
        </div>
      )}

      <AlertDialog>
        <AlertDialogTrigger asChild>
          {usernameVerified && amountValue && (
            <CustomButton className="mt-16">Proceed</CustomButton>
          )}
        </AlertDialogTrigger>
        <AlertDialogContent className="w-60 pt-8 pb-6 ">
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
