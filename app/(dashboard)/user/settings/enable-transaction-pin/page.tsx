"use client";

import { CustomTitle } from "@/components/Form/CustomTitle";
import { useUser } from "@/hooks/auth/useUser";
import React, { useCallback } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import CustomButton from "@/components/Form/CustomButton";
import clsx from "clsx";
import { Spinner } from "@/components/Spinner";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { BuyAirtimeFormValues, buyAirtimeSchema } from "@/models/auth";
import { useBuyAirtime } from "@/hooks/billsPayments/useBuyAirtime";
import { showAlert } from "@/hooks/showAlert";
import { toast } from "react-toastify";

type Props = {};

const EnableTransactionPin = (props: Props) => {
  const { data: user, isLoading } = useUser();

  const form = useForm<BuyAirtimeFormValues>({
    defaultValues: {
      provider: "",
      payment: "",
      promo: "0",
      ref: "",
      number: "",
      amount: undefined,
      discount: "",
    },
    mode: "all",
    resolver: yupResolver(buyAirtimeSchema),
  });

  console.log(user, "user");

  const { mutate: enablePin, isPending } = useBuyAirtime();

  const {
    formState: { errors },
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    setError,
    register,
    watch,
  } = form;

  const handleEnablePin = useCallback(
    (values: BuyAirtimeFormValues) => {
      const payload = {
        ...values,
      };

      enablePin(payload, {
        onError: (error: unknown) => {
          if (error instanceof Error) {
            console.log(error?.message);
            toast.error(error?.message);
            showAlert({
              icon: "error",
              title: "Error",
              text: error.message,
            });
          }
        },
        onSuccess: (response: any) => {
          console.log(response?.data);
          showAlert({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
        },
      });
    },
    [enablePin]
  );

  return (
    <div className="flex flex-col gap-16">
      <CustomTitle
        title="Enable Transaction Pin"
        desc="Fill out the form below correctly to enable your pin for transaction. minimum of 4 digits"
      />
      <form onSubmit={handleSubmit(handleEnablePin)} className="flex flex-col ">
        <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
          PIN
        </label>
        <InputOTP maxLength={4} >
          <InputOTPGroup>
            <InputOTPSlot index={0} className="border-[#163e63] border-2" />
            <InputOTPSeparator />
            <InputOTPSlot index={1} className="border-[#163e63] border-2" />
            <InputOTPSeparator />
            <InputOTPSlot index={2} className="border-[#163e63] border-2" />
            <InputOTPSeparator />
            <InputOTPSlot index={3} className="border-[#163e63] border-2" />
          </InputOTPGroup>
        </InputOTP>
        <CustomButton
          type="submit"
          className={clsx({
            "bg-[#164e63] !w-32 mt-10 border border-[#164e63] text-white hover:opacity-80":
              true,
            "opacity-70 cursor-not-allowed": isPending,
          })}
        >
          {isPending ? <Spinner /> : "Save"}
        </CustomButton>
      </form>
    </div>
  );
};

export default EnableTransactionPin;
