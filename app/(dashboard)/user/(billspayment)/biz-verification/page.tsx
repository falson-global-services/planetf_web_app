"use client";

import CustomButton from "@/components/Form/CustomButton";
import { TextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import { useUser } from "@/hooks/auth/useUser";
import { useVerifyBiz } from "@/hooks/billsPayments/useUpgradeToReseller";
import { BizFormValues, bizVeificationSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { formatAmount } from "@/utils/formatNumber";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import { promptForPin } from "@/hooks/promptForPin";
import ProtectedRoutes from "@/components/ProtectedRoutes";

type Props = {};

const BizVerification = (props: Props) => {
  const form = useForm<BizFormValues>({
    defaultValues: {
      biz: "",
      ref: "",
      pin: undefined,
    },
    mode: "all",
    resolver: yupResolver(bizVeificationSchema),
  });

  const { data: user, refetch } = useUser();

  const { isPinEnabled } = useEnabledPin();

  const { mutate: upgrade, isPending } = useVerifyBiz();

  const handleBizResponse = (payload: any) => {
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
        refetch();
      },
    });
  };

  const handleUpgrade = useCallback(
    async (values: BizFormValues) => {
      const payload = {
        ...values,
      };

      try {
        if (isPinEnabled) {
          const pin = await promptForPin();
          if (!pin) return;
          payload.pin = pin;
        }

        handleBizResponse(payload);
      } catch (error) {
        console.error("Error handling airtime purchase:", error);
      }
    },
    [refetch, upgrade]
  );

  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
  } = form;

  //   useEffect(() => {
  //     Swal.fire({
  //       title: "Upgrade?",
  //       html: `
  //         <div>
  //           <p>Upgrade to reseller to enjoy a lot of packages</p>
  //         </div>
  //       `,
  //       imageUrl: "/Animation.gif",
  //       imageWidth: 200,
  //       imageHeight: 200,
  //       confirmButtonText: "Continue",
  //       customClass: {
  //         confirmButton: "!swal-confirm-button",
  //       },
  //     });
  //   }, []);

  const formatResellerAmount = (amount: number | string) => {
    return `₦${Number(amount).toLocaleString()}`;
  };

  const resellerTerms = user?.others?.reseller_terms?.replace(
    /#(\d+)/g,
    (_, amount) => formatResellerAmount(amount)
  );

  console.log(user);

  return (
    <ProtectedRoutes>
      <main className=" min-h-screen rounded-md  w-full ">
        <div className="w-full lg:w-11/12 mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-3 md:w-1/2">
            <h2 className=" text-2xl font-bold  xl:text-3xl mb-5">
              BIZ VERIFICATION
            </h2>
            <p className="font-bold text-base ">
              Confirm people&apos;s business before having deal with them.
              <br /> <br />
              Fill out the form below with the Business Name and you will get
              response instantly
            </p>
          </div>

          <form
            onSubmit={handleSubmit(handleUpgrade)}
            className=" flex flex-col gap-4 md:w-1/2 "
          >
            <div className="w-full relative">
              <TextInput
                label="Enter Business name"
                placeholder="e.g 5star inn company"
                register={register}
                fieldName={"biz"}
                error={errors.biz}
                className="bg-gray-100 rounded-sm border border-zinc-600 "
              />
            </div>

            <CustomButton
              type="submit"
              className="bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80 my-5"
            >
              {isPending ? <Spinner /> : "Submit"}
            </CustomButton>
            {/* <p className="text-red-500 font-semibold text sm">
            Note! A PAYMENT of ₦{formatAmount(user?.others?.reseller_fee ?? 0)}{" "}
            will be debited from your wallet
    
          </p> */}
          </form>
        </div>
      </main>
    </ProtectedRoutes>
  );
};

export default BizVerification;
