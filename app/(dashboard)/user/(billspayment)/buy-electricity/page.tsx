/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import CustomButton from "@/components/Form/CustomButton";
import { DropDown } from "@/components/Form/Dropdown";
import { ReadOnlyTextInput, TextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import {
  BuyDataFormValues,
  BuyElectricityFormValues,
  buyDataSchema,
  buyElectricitySchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import clsx from "clsx";
import { toast } from "react-toastify";
import { useBuyElectricity } from "@/hooks/billsPayments/useBuyElectricity";
import { getElectricity } from "@/query/getElectricity";
import axios from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import { useToken } from "@/hooks/auth/useToken";
import { useModal } from "@/context/useModal";
import Modal from "react-modal";
import Swal from "sweetalert2";
import { useUser } from "@/hooks/auth/useUser";
import { formatAmount } from "@/utils/formatNumber";
import { ElectricityTransaction } from "@/components/Transactions/ElectricityTransactions";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { promptForPin } from "@/hooks/promptForPin";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import ProtectedRoutes from "@/components/ProtectedRoutes";

const customStyles: Modal.Styles = {
  overlay: {
    position: "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    opacity: "1",
  },
  content: {
    borderRadius: "10px",
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "50%",
    marginRight: "-50%",
    opacity: "1",
  },
};

type Props = {};

const types = [
  {
    id: "1",
    name: "PREPAID",
  },
  {
    id: "2",
    name: "POSTPAID",
  },
];

interface ElectricityProviderProps {
  code: string;
  name: string;
  network: string;
  discount: string;
}

interface ValidatedData {
  customerName: string;
  customerAddress: string;
}

const BuyElectricity = (props: Props) => {
  const { data: user } = useUser();
  const { isPinEnabled } = useEnabledPin();

  const form = useForm<BuyElectricityFormValues>({
    defaultValues: {
      provider: "",
      payment: "",
      promo: "0",
      ref: "",
      number: "",
      amount: undefined,
      phone: "",
      pin: "",
    },
    mode: "all",
    resolver: yupResolver(buyElectricitySchema),
    context: { wallet: user?.balances?.wallet },
  });

  const { token } = useToken();
  const [providers, setProviders] = useState<ElectricityProviderProps[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [validatedData, setValidatedData] = useState<ValidatedData | null>(
    null,
  );
  const [selectedProviderData, setSelectedProviderData] =
    useState<ElectricityProviderProps | null>(null);
  const [isValidated, setIsValidated] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [buttonType, setButtonType] = useState<"validate" | "buy">("validate");
  const [formData, setFormData] = useState<BuyElectricityFormValues | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);

  const [cashbackAmount, setCashbackAmount] = useState(0);
  const [meterVerified, setMeterVerified] = useState<boolean>(false);

  const { mutate: buyElectricity, isPending } = useBuyElectricity();

  const router = useRouter();

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await getElectricity();
        setProviders(data);

        setIsLoading(false);
      } catch (error: any) {
        toast.error(error);
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleValidateData = async () => {
    setIsValidated(false);
    setIsValidating(true);

    try {
      const validationValues = {
        provider: getValues("provider"),
        number: getValues("number"),
        service: "electricity",
        type: getValues("payment") || "PREPAID",
      };

      const validationResponse = await axios.post(
        `${BASE_URL}/validate`,
        validationValues,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(validationResponse, "res");

      if (validationResponse?.data?.success === 1) {
        setValidatedData(validationResponse?.data?.others);
        setIsValidated(true);
        setIsValidating(false);
        setButtonType("buy");
        toast.success(validationResponse?.data?.message);
        // Swal.fire({
        //   icon: "success",
        //   title: "Success",
        //   text: validationResponse?.data?.message,
        // });
      } else {
        toast.error(validationResponse?.data?.message);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: validationResponse?.data?.message,
        });

        setIsValidating(false);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(error.message);
        toast.error(error.message);
        setIsValidating(false);
      }
    }
  };

  const handleElectricityResponse = (values: any) => {
    buyElectricity(values, {
      onError: (error: unknown) => {
        if (error instanceof Error) {
          console.log(error?.message);
          toast.error(error?.message);
          setIsValidating(false);
        }
      },
      onSuccess: (response: any) => {
        console.log(response?.data);
        toast.success(response?.data?.message);
        setIsValidating(false);
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response?.data?.message,
          confirmButtonText: "Okay",
        }).then(() => {
          closeModal();
          router.push("/user");
        });
      },
    });
  };

  const handleBuyElectricity = useCallback(
    async (values: BuyElectricityFormValues) => {
      try {
        if (isPinEnabled) {
          const pin = await promptForPin();
          if (!pin) return;
          values.pin = pin;
        }

        handleElectricityResponse(values);
      } catch (error) {
        console.error("Error handling airtime purchase:", error);
      }
    },
    [buyElectricity, selectedType, isValidated, isPinEnabled],
  );

  const {
    formState: { errors, isValid },
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    setError,
    register,
    watch,
  } = form;

  const handleTypeSelect = (selectedValue: string) => {
    setSelectedType(selectedValue);
    setValue("payment", selectedValue);
  };

  const handleProviderSelect = (selectedValue: string) => {
    const provider = providers?.find(
      (provider) => provider?.code === selectedValue,
    );
    if (provider) {
      setValue("provider", provider?.code);
      setValue("amount", undefined as unknown as number);
      setSelectedProviderData(provider);
    }
  };

  const amount = watch("amount");

  useEffect(() => {
    if (amount !== undefined && selectedProviderData) {
      const amountValue = amount;
      const discount = parseFloat(selectedProviderData.discount);

      if (!isNaN(amountValue) && isFinite(amountValue)) {
        const cashback = (discount / 100) * amountValue;

        setCashbackAmount(parseFloat(cashback.toFixed(2)));
      } else {
        setCashbackAmount(0);
      }
    }
  }, [amount, selectedProviderData, setValue]);

  const proceedWithPurchase = () => {
    setFormData(getValues());
    openModal();
  };

  const handleClick = () => {
    // if (user?.user?.bvn === true) {
    //   proceedWithPurchase();
    // } else {
    //   Swal.fire({
    //     title: "Account Restricted",
    //     html: "Your account was restricted based on CBN requirement. Kindly update your info to continue enjoying PlanetF services.",
    //     icon: "warning",
    //     showCancelButton: true,
    //     confirmButtonText: "Update Info",
    //     allowOutsideClick: false,
    //   }).then((result) => {
    //     if (result.isConfirmed) {
    //       router.push("/kyc");
    //     }
    //   });
    // }
    proceedWithPurchase();
  };

  return (
    <ProtectedRoutes>
      <div className="  rounded-md  w-full ">
        <div className="w-full lg:w-11/12 mx-auto">
          <h2 className="lg:text-center text-2xl font-bold xl:text-left xl:text-3xl">
            Electricity TopUp
          </h2>

          <form
            className="mt-8 flex flex-col gap-4 lg:w-1/2 "
            // onSubmit={handleSubmit(handleValidateData)}
          >
            <div className="w-full">
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Type
              </label>
              <DropDown
                options={
                  types?.map((type) => ({
                    key: type.name,
                    label: type.name,
                    value: type.name,
                  })) || []
                }
                currentValue={selectedType || undefined}
                placeholder={"Select Type"}
                onSelect={(selectedValue) => handleTypeSelect(selectedValue)}
                buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Platform
              </label>

              {isLoading ? (
                <div>
                  <Spinner />
                </div>
              ) : (
                providers?.length > 0 && (
                  <DropDown
                    options={
                      providers?.map((provider) => ({
                        key: provider?.code,
                        label: `${provider?.name} `,
                      })) || []
                    }
                    currentValue={watch("provider") || undefined}
                    placeholder={"Select Platform"}
                    onSelect={handleProviderSelect}
                    buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
                  />
                )
              )}
            </div>

            <div className="w-full">
              <TextInput
                label="Meter Number"
                placeholder="Enter your Meter number"
                register={register}
                fieldName={"number"}
                error={errors.number}
                className="bg-gray-100 rounded-sm border border-zinc-600"
              />
              {isValidated ? (
                <div className="flex flex-col gap-4 mt-4">
                  <div className="w-full ">
                    <ReadOnlyTextInput
                      label="Customer Name"
                      value={validatedData?.customerName}
                      placeholder={validatedData?.customerName}
                      className="bg-gray-100 rounded-sm border border-zinc-600"
                    />
                  </div>
                  <div className="w-full ">
                    <ReadOnlyTextInput
                      label="Customer Address"
                      value={validatedData?.customerAddress}
                      placeholder={validatedData?.customerAddress}
                      className="bg-gray-100 rounded-sm border border-zinc-600"
                    />
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  className="mt-2"
                  onClick={handleValidateData}
                >
                  {isValidating ? <Spinner /> : "Verify"}
                </Button>
              )}
            </div>
            {isValidated && (
              <div className="w-full">
                <TextInput
                  label="Amount"
                  placeholder="Enter Amount"
                  register={register}
                  fieldName={"amount"}
                  value={amount && `₦${formatAmount(amount)}`}
                  error={errors.amount}
                  className={`bg-gray-100 rounded-sm border  ${
                    errors.amount
                      ? "border-red-500 text-red-500"
                      : " border-zinc-600"
                  } `}
                />
              </div>
            )}

            {isValidated && (
              <div className="w-full">
                <ReadOnlyTextInput
                  label="Cashback"
                  placeholder=""
                  value={
                    cashbackAmount !== undefined
                      ? `₦${formatAmount(cashbackAmount)}`
                      : ""
                  }
                  className="bg-gray-100 rounded-sm border border-zinc-600"
                />
              </div>
            )}
            {isValidated && (
              <div className="w-full">
                <div className="w-full">
                  <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                    Phone Numbers
                  </label>
                  <input
                    type="text"
                    placeholder="Phone Number"
                    {...register("phone")}
                    className="w-full bg-gray-100 h-14 rounded-lg py-2 pl-6 pr-16 placeholder:text-gray-400 outline-none text-sm sm:leading-6 border border-zinc-600"
                    onKeyPress={(event) => {
                      const isValidInput = /^\d+$/.test(event.key);
                      if (!isValidInput) {
                        event.preventDefault();
                      }
                    }}
                    onKeyUp={(event) => {
                      const target = event.target as HTMLInputElement;
                      const phoneNumber = target.value;

                      if (phoneNumber.length === 11) {
                        target.blur();
                      }
                    }}
                  />
                  {errors?.phone && (
                    <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                      <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                        !
                      </div>
                      <p>{errors?.phone?.message}</p>
                    </div>
                  )}
                </div>

                <p className="text-red-500 text-base font-medium">
                  Dear Customer always be certain that you have entered the
                  correct number as PLANETF will not be responsible for any
                  number entered incorrectly. Thank You.{" "}
                </p>
              </div>
            )}

            {isValidated && (
              <div className="w-full mx-auto h-9 my-10">
                {buttonType === "validate" && (
                  <CustomButton
                    type="submit"
                    className={clsx({
                      "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80": true,
                      "opacity-40 hover:opacity-40 cursor-not-allowed":
                        isPending || isLoading || isValidating || !isValid,
                    })}
                    disabled={
                      isPending || isLoading || isValidating || !isValid
                    }
                  >
                    {isPending || isValidating ? <Spinner /> : "Proceed"}
                  </CustomButton>
                )}

                {buttonType === "buy" && (
                  <CustomButton
                    onClick={(e) => {
                      e.preventDefault();
                      handleClick();
                    }}
                    className="bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80"
                  >
                    Pay
                  </CustomButton>
                )}
              </div>
            )}
          </form>
        </div>

        <div className="mt-16">
          <ElectricityTransaction />
        </div>

        {isOpen && (
          <Modal
            isOpen={isOpen}
            onRequestClose={closeModal}
            style={customStyles}
            ariaHideApp={false}
            shouldCloseOnOverlayClick={true}
            shouldCloseOnEsc={true}
            contentLabel="Start Project Modal"
            overlayClassName={`fixed inset-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 z-[999]`}
            className="w-full h-full flex items-center justify-center px-4"
          >
            <div className="bg-white rounded-2xl px-5 py-6 sm:px-8 sm:py-8 flex flex-col gap-4 sm:gap-6 w-full sm:w-11/12 lg:w-[50%] max-h-[90dvh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h1 className="text-xl sm:text-2xl font-bold">Buy Electricity</h1>
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-sm font-bold text-white flex justify-center items-center w-10 h-10 bg-[#164e63] rounded-full shrink-0"
                >
                  X
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500">Type</p>
                <span className="text-[#164e63] uppercase font-medium text-sm">{formData?.payment}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500">Disco</p>
                <span className="text-[#164e63] font-semibold text-sm">{selectedProviderData?.name}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500">Meter Number</p>
                <span className="text-[#164e63] text-sm font-medium">{formData?.number}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500">Amount</p>
                <span className="text-[#164e63] font-semibold text-sm">
                  ₦{formatAmount(formData?.amount || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500">Cashback</p>
                <span className="text-[#164e63] font-semibold text-sm">
                  ₦{formatAmount(cashbackAmount.toFixed(2))}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500">Customer Name</p>
                <span className="text-[#164e63] text-sm font-medium text-right max-w-[60%]">
                  {validatedData?.customerName}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <p className="text-sm text-gray-500 shrink-0">Customer Address</p>
                <span className="text-[#164e63] text-sm font-medium text-right max-w-[60%] ml-4">
                  {validatedData?.customerAddress}
                </span>
              </div>

              <div className="w-full sm:w-1/2 sm:mx-auto mt-2">
                <CustomButton
                  onClick={() => {
                    if (formData) {
                      handleBuyElectricity(formData);
                    }
                  }}
                  className={clsx({
                    "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80": true,
                    "opacity-70 cursor-not-allowed": isPending,
                  })}
                  disabled={isPending || isLoading}
                >
                  {isPending ? <Spinner /> : "Pay"}
                </CustomButton>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </ProtectedRoutes>
  );
};

export default BuyElectricity;
