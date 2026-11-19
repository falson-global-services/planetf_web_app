"use client";

import CustomButton from "@/components/Form/CustomButton";
import { TextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import { useUser } from "@/hooks/auth/useUser";
import { useUpgradeToReseller } from "@/hooks/billsPayments/useUpgradeToReseller";
import {
  UpgradeToResellerFormValues,
  upgradeToResellerSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { showAlert } from "@/hooks/showAlert";
import Swal from "sweetalert2";
import { formatAmount } from "@/utils/formatNumber";

type Props = {};

const Upgrade = (props: Props) => {
  const form = useForm<UpgradeToResellerFormValues>({
    defaultValues: {
      full_name: "",
      company_name: "",
      dob: "",
      bvn: "",
      website: "",
    },
    mode: "all",
    resolver: yupResolver(upgradeToResellerSchema),
  });

  const { data: user, refetch } = useUser();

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
    [refetch, upgrade]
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

  useEffect(() => {
    Swal.fire({
      title: "Upgrade?",
      html: `
        <div>
          <p>Upgrade to reseller to enjoy a lot of packages</p>
        </div>
      `,
      imageUrl: "/Animation.gif",
      imageWidth: 200,
      imageHeight: 200,
      confirmButtonText: "Continue",
      customClass: {
        confirmButton: "!swal-confirm-button",
      },
    });
  }, []);

  const formatResellerAmount = (amount: number | string) => {
    return `₦${Number(amount).toLocaleString()}`;
  };

  const resellerTerms = user?.others?.reseller_terms?.replace(
    /#(\d+)/g,
    (_, amount) => formatResellerAmount(amount)
  );

  console.log(user);

  return (
    <main className=" min-h-screen rounded-md  w-full ">
      <div className="w-full lg:w-11/12 mx-auto flex flex-col gap-8">
        <div className="flex flex-col gap-3 md:w-1/2">
          <h2 className="lg:text-center text-2xl font-bold xl:text-left xl:text-3xl">
            Upgrade to Reseller
          </h2>
          <p className="font-bold text-base">{resellerTerms}</p>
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
              label="Website (optional)"
              placeholder="www.planetf.com"
              register={register}
              fieldName={"website"}
              error={errors.website}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>
          <div className="w-full relative">
            <TextInput
              label="BVN"
              placeholder="Enter your BVN number"
              register={register}
              fieldName={"bvn"}
              error={errors.bvn}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>
          <div className="w-full  ">
            <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
              DOB
            </label>

            <input
              type="date"
              {...register("dob")}
              className="w-full bg-gray-100 h-14 py-2 pl-6 pr-16 rounded-sm border border-zinc-600 "
            />
            {errors.dob && (
              <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                  !
                </div>
                <p>{errors.dob.message}</p>
              </div>
            )}
          </div>
          <CustomButton
            type="submit"
            className="bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80 my-5"
          >
            {isPending ? <Spinner /> : "Submit"}
          </CustomButton>
          <p className="text-red-500 font-semibold text sm">
            Note! A PAYMENT of ₦{formatAmount(user?.others?.reseller_fee ?? 0)}{" "}
            will be debited from your wallet
          </p>
        </form>
      </div>
    </main>
  );
};

export default Upgrade;
