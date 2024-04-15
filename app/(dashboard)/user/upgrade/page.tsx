"use client";

import CustomButton from "@/components/Form/CustomButton";
import { TextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import { useUpgradeToReseller } from "@/hooks/billsPayments/useUpgradeToReseller";
import {
  UpgradeToResellerFormValues,
  upgradeToResellerSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

type Props = {};

const Upgrade = (props: Props) => {
  const form = useForm<UpgradeToResellerFormValues>({
    defaultValues: {
      full_name: "",
      company_name: "",
      dob: "",
      bvn: "",
    },
    mode: "all",
    resolver: yupResolver(upgradeToResellerSchema),
  });

  const { mutate: upgrade, isPending } = useUpgradeToReseller();

  const handleUpgrade = useCallback(
    (values: UpgradeToResellerFormValues) => {
      const payload = {
        ...values,
      };

      upgrade(payload, {
        onError: (error: unknown) => {
          if (error instanceof Error) {
            console.log(error?.message);
            toast.error(error?.message);
            Swal.fire({
              icon: "error",
              title: "Error",
              text: error.message,
            });
          }
        },
        onSuccess: (response: any) => {
          console.log(response?.data);
          toast.success(response?.data?.message);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
        },
      });
    },
    [upgrade]
  );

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

  return (
    <main className=" min-h-screen rounded-md  w-full ">
      <div className="w-full lg:w-11/12 mx-auto flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <h2 className="lg:text-center text-2xl font-bold xl:text-left xl:text-3xl">
            Upgrade to Reseller
          </h2>
          <p>
            To become a reseller you must have a minimum of ₦2000 in your wallet
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleUpgrade)}
          className=" flex flex-col gap-4 md:w-1/2 "
        >
          <div className="w-full relative">
            <TextInput
              label="Full Name"
              placeholder="Enter your Full Name"
              register={register}
              fieldName={"full_name"}
              error={errors.full_name}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>
          <div className="w-full relative">
            <TextInput
              label="Business name"
              placeholder="Enter your Business name"
              register={register}
              fieldName={"company_name"}
              error={errors.company_name}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>
          <div className="w-full relative">
            <TextInput
              label="BVN"
              placeholder="Enter your Full Name"
              register={register}
              fieldName={"bvn"}
              error={errors.bvn}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>
          <div className="w-full relative">
            <TextInput
              label="DOB"
              placeholder="Enter your Full"
              register={register}
              fieldName={"dob"}
              error={errors.dob}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>
          <CustomButton
            type="submit"
            className="bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80 my-5"
          >
            {isPending ? <Spinner /> : "Submit"}
          </CustomButton>
          <p className="text-red-500 "> Note! A PAYMENT of #2000 will be debited from your wallet</p>
        </form>
      </div>
    </main>
  );
};

export default Upgrade;
