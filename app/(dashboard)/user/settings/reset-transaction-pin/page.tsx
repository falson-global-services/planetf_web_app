"use client";

import { CustomTitle } from "@/components/Form/CustomTitle";
import { Spinner } from "@/components/Spinner";
import { useChangePin } from "@/hooks/auth/useChangePin";
import { useUser } from "@/hooks/auth/useUser";
import { ChangePinFormValues, changePinSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { showAlert } from "@/hooks/showAlert";

type Props = {};

const ResetTransactionPin = (props: Props) => {
  const {  refetch } = useUser();

  const form = useForm<ChangePinFormValues>({
    defaultValues: {
      o_pin: "",
      n_pin: "",
      confirmPin: "",
    },
    mode: "all",
    resolver: yupResolver(changePinSchema),
  });

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = form;

  const { mutate: changePin, isPending } = useChangePin();

  const handleSignUp = useCallback(
    (values: ChangePinFormValues) => {
      changePin(values, {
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
          toast.success(response?.data?.message);
          showAlert({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
          refetch();
        },
      });
    },
    [changePin, refetch]
  );

  return (
    <div className="flex flex-col gap-16 h-screen">
      <CustomTitle
        title="Reset Transaction Pin"
        desc="Fill out the form below correctly to Reset your security outside the app."
      />
      <form
        onSubmit={handleSubmit(handleSignUp)}
        className="flex flex-col gap-4 w-full md:w-[40%] "
      >
        <div className="flex flex-col">
          <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
            Username/Email
          </label>
          <input
            type="text"
            placeholder="Enter your username / email"
            {...register("o_pin")}
            className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
          />

          {errors?.o_pin && (
            <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
              <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                !
              </div>
              <p>{errors?.o_pin?.message}</p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#164e63] hover:opacity-80  text-white w-full px-4 py-3"
        >
          {isPending ? <Spinner /> : "Reset"}
        </button>
      </form>
    </div>
  );
};

export default ResetTransactionPin;
