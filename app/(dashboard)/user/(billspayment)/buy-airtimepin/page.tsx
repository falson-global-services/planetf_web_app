"use client";
/* eslint-disable react-hooks/rules-of-hooks */

import { amountData, providerImages } from "@/components/pin/data";
import ProtectedRoutes from "@/components/ProtectedRoutes";
import { Spinner } from "@/components/Spinner";
import { BuyAirtimePinFormValues, buyAirtimePinSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useUser } from "@/hooks/auth/useUser";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import { useRouter } from "next/navigation";
import { promptForPin } from "@/hooks/promptForPin";
import clsx from "clsx";
import { DropDown } from "@/components/Form/Dropdown";
import { formatAmount } from "@/utils/formatNumber";
import { TextInput } from "@/components/Form/TextInput";
import CustomButton from "@/components/Form/CustomButton";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { useBuyAirtimePin } from "@/hooks/billsPayments/useBuyAirtime";
import { getAirtime } from "@/query/getAirtime";
import EpinModal from "@/components/EpinModal";
import { useAirtimePinStore } from "@/store/useAirtimeStore";

type Props = {};
interface BuyDataProps {
  id: string;
  name: string;
  network: string;
  discount: number;
}

const BuyAirtimePin = (props: Props) => {
  const { data: user } = useUser();

  const form = useForm<BuyAirtimePinFormValues>({
    defaultValues: {
      network: "",
      payment: "",
      promo: "0",
      ref: "",
      amount: undefined,
      quantity: undefined,
      pin: undefined,
    },
    mode: "all",
    resolver: yupResolver(buyAirtimePinSchema),
    context: { wallet: user?.balances?.wallet },
  });

  const {
    formState: { errors, isValid },
    handleSubmit,
    setValue,
    getValues,
    register,
    watch,
  } = form;

  const [data, setData] = useState<BuyDataProps[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<BuyAirtimePinFormValues | null>(
    null
  );
  const [activeNetwork, setActiveNetwork] = useState<string | null>(null);
  const [selectedAmount, setSelectedAmount] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const { setResponse } = useAirtimePinStore();

  const router = useRouter();
  const { isPinEnabled } = useEnabledPin();

  const { mutate: buyAirtimePin, isPending } = useBuyAirtimePin();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await getAirtime();

        setData(data);

        setIsLoading(false);
      } catch (error: any) {
        toast.error(error);
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const quantity = watch("quantity");
  const network = watch("network");

  const isFormReady = selectedAmount && network && quantity;

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const handleAirtimeResponse = (payload: any) => {
    buyAirtimePin(payload, {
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

        setResponse(response?.data);
        router.push("/user/buy-airtimepin/success");
      },
    });
  };

  const handleBuyAirtimePin = useCallback(
    async (values: BuyAirtimePinFormValues) => {
      const network = values?.network ? values?.network.toUpperCase() : "";

      const { quantity, amount, ...rest } = values;
      const payload = {
        ...rest,
        network,
        quantity,
        amount,
      };

      try {
        if (isPinEnabled) {
          const pin = await promptForPin();
          if (!pin) return;
          payload.pin = pin;
        }

        handleAirtimeResponse(payload);
      } catch (error) {
        console.error("Error handling airtime purchase:", error);
      }
    },

    [handleAirtimeResponse, isPinEnabled]
  );

  const handleSelectedData = async (selectedValue: string) => {
    const category = data?.find(
      (category) => category?.network === selectedValue
    );

    if (category) {
      setValue("network", category?.network);
      setValue("amount", undefined as unknown as number);
      setValue("quantity", undefined as unknown as number);
      setSelectedAmount(null);
    }
  };

  const handleSelectedAmount = async (selectedValue: string) => {
    const selectedAmount = parseInt(selectedValue, 10);
    setSelectedAmount(selectedValue);
    setValue("amount", selectedAmount);
  };

  const proceedWithPurchase = () => {
    setFormData(getValues());

    openModal();
  };

  const handleClick = () => {
    proceedWithPurchase();
  };

  return (
    <ProtectedRoutes>
      <div className=" min-h-screen rounded-md  w-full ">
        <div className="w-full lg:w-11/12 mx-auto">
          <h2 className="lg:text-center text-2xl font-bold xl:text-left xl:text-3xl">
            Airtime Pin
          </h2>

          <form
            className="mt-8 flex flex-col gap-4 md:w-1/2 "
            onSubmit={handleSubmit(handleBuyAirtimePin)}
          >
            <div className="w-full ">
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Network Provider
              </label>

              {isLoading ? (
                <Spinner />
              ) : (
                <div className="flex items-center justify-between my-5">
                  {data?.map((category) => (
                    <div key={category?.id} className="cursor-pointer">
                      <button
                        onClick={() => {
                          handleSelectedData(category?.network);
                          setActiveNetwork(category?.network);
                        }}
                        className={clsx("focus:outline-none", {
                          "bg-[#164e63]/20 p-2 rounded-full":
                            activeNetwork === category?.network,
                        })}
                      >
                        <Image
                          src={providerImages[category?.network]}
                          alt={category.network}
                          width={42}
                          height={42}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="w-full relative">
              <div className="w-full mb-3">
                <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                  Select denomination
                </label>
                <DropDown
                  options={
                    amountData?.map((category) => ({
                      key: category?.label,
                      label: `₦${formatAmount(category?.amount)} `,
                    })) || []
                  }
                  currentValue={selectedAmount ?? undefined}
                  onSelect={handleSelectedAmount}
                  placeholder={"Select denomination"}
                  buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
                  disabled={!activeNetwork}
                />
              </div>
              <TextInput
                label="Quantity"
                placeholder="1"
                register={register}
                fieldName={"quantity"}
                error={errors.quantity}
                className="bg-gray-100 rounded-sm border border-zinc-600 "
              />
            </div>

            <CustomButton
              onClick={(e) => {
                e.preventDefault();
                handleClick();
              }}
              className={clsx(
                "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80",
                {
                  "opacity-20 hover:opacity-20  cursor-not-allowed":
                    !isFormReady,
                }
              )}
              disabled={!isFormReady}
            >
              Proceed
            </CustomButton>
          </form>
        </div>
        <EpinModal
          isOpen={isOpen}
          closeModal={closeModal}
          formData={formData}
          isPending={isPending}
          isLoading={isLoading}
          handleBuyAirtimePin={handleBuyAirtimePin}
        />
      </div>
    </ProtectedRoutes>
  );
};

export default BuyAirtimePin;
