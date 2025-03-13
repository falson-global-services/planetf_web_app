"use client";

import CustomButton from "@/components/Form/CustomButton";
import { DropDown } from "@/components/Form/Dropdown";
import {TextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import {
  BuyAirtimePinFormValues,
  buyAirtimePinSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, {
  useCallback,
  useEffect,
  useState,
} from "react";
import { useForm } from "react-hook-form";
import clsx from "clsx";
import { toast } from "react-toastify";
import {
  useBuyAirtimePin,
} from "@/hooks/billsPayments/useBuyAirtime";
import { getAirtime } from "@/query/getAirtime";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";
import Modal from "react-modal";
import Image, { StaticImageData } from "next/image";
import CreatableSelect from "react-select/creatable";
import Styles from "react-select/creatable";
import { Switch } from "@/components/ui/switch";
import Swal from "sweetalert2";
import { useUser } from "@/hooks/auth/useUser";
import { formatAmount } from "@/utils/formatNumber";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/tables/CustomTable";
import { AirtimeTransaction } from "@/components/Transactions/AirtimeTransactions";
import { CGwallets } from "@/types/cg";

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

interface ProviderImages {
  mtn: StaticImageData;
  glo: StaticImageData;
  airtel: StaticImageData;
  "9mobile": StaticImageData;
  [key: string]: StaticImageData;
}

const providerImages: ProviderImages = {
  mtn: mtnImage,
  glo: gloImage,
  airtel: airtelImage,
  "9mobile": mobileImage,
};

interface BuyDataProps {
  id: string;
  name: string;
  network: string;
  discount: number;
}

interface Option {
  readonly label: string;
  readonly value: string;
}

const amountData = [
  {
    id: 1,
    label: "100",
    amount: "100",
  },
  {
    id: 2,
    label: "200",
    amount: "200",
  },
  {
    id: 3,
    label: "500",
    amount: "500",
  },
  {
    id: 4,
    label: "1000",
    amount: "1000",
  },
];

const BuyAirtimePin = () => {
  const { data: user } = useUser();

  const form = useForm<BuyAirtimePinFormValues>({
    defaultValues: {
      network: "",
      payment: "",
      promo: "0",
      ref: "",
      amount: undefined,
      quantity: undefined,
    },
    mode: "all",
    resolver: yupResolver(buyAirtimePinSchema),
    context: { wallet: user?.balances?.wallet },
  });

  const [data, setData] = useState<BuyDataProps[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<BuyAirtimePinFormValues | null>(
    null
  );
  const [activeNetwork, setActiveNetwork] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<BuyDataProps | null>(
    null
  );
  const [value, setValues] = React.useState<readonly Option[]>([]);
  const [numberErr, setNumberErr] = useState(false);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const [cashbackAmount, setCashbackAmount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
    const [selectedCategoryData, setSelectedCategoryData] =
      useState<BuyDataProps | null>(null);
    const [dataWallet, setDataWallet] = useState<CGwallets[]>([]);
      const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
        string | null
      >(null);



  const router = useRouter();

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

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

  const handleBuyAirtimePin = useCallback(
    (values: BuyAirtimePinFormValues) => {
      const network = values?.network ? values?.network.toUpperCase() : "";

      const payload = {
        ...values,
        network,
      };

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
    },
    [buyAirtimePin, router]
  );

  const handleSelectedData = async (selectedValue: string) => {
    const category = data?.find(
      (category) => category?.network === selectedValue
    );

    console.log(category, "net");

    if (category) {
      setSelectedCategory(category);

      setValue("network", category?.network);
      setValue("amount", undefined as unknown as number);
    }
  };

  const handleSelectedAmount = async (selectedValue: string) => {
    const selectedAmount = parseInt(selectedValue, 10);

    setValue("amount", selectedAmount);
  };

  const amountInputed = watch("amount");

  useEffect(() => {
    if (amountInputed !== undefined && selectedCategory) {
      const amountValue = amountInputed;

      if (!isNaN(amountValue) && isFinite(amountValue)) {
        const discountValue = parseFloat(
          String(selectedCategory.discount).replace("%", "")
        );

        let cashback;

        if (isSwitchOn && value.length > 0) {
          cashback = (discountValue / 100) * amountValue * value.length;
        } else {
          cashback = (discountValue / 100) * amountValue;
        }

        setCashbackAmount(parseFloat(cashback.toFixed(2)));
      } else {
        setCashbackAmount(0);
      }
    }
  }, [amountInputed, isSwitchOn, selectedCategory, setValue, value]);

  const selectPaymentMethod = (selectedValue: string) => {
    setSelectedPaymentMethod(selectedValue);
  };

  const inputStyles: Partial<Styles> = {
    control: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: "#f5f5f5",
      border: "1px solid #D1D5DB",
      borderRadius: "0.5rem",
      minHeight: "3.5rem",
    }),
    input: (provided: any, state: any) => ({
      ...provided,
      color: "#111827",
    }),
  };

  useEffect(() => {
    if (formData && formData.amount && value.length > 0) {
      const total = formData?.amount * value.length;
      setTotalAmount(total);
    } else {
      setTotalAmount(0);
    }
  }, [formData, value]);

  const proceedWithPurchase = () => {
    setFormData(getValues());

    openModal();
    setNumberErr(false);
  };

  const handleClick = () => {
    if (user?.user?.bvn === true) {
      proceedWithPurchase();
    } else {
      Swal.fire({
        title: "Account Restricted",
        html: "Your account was restricted based on CBN requirement. Kindly update your info to continue enjoying PlanetF services.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Update Info",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) {
          router.push("/kyc");
        }
      });
    }
  };

  console.log(cashbackAmount, "cashhh");

  return (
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
                Amount
              </label>
              <DropDown
                options={
                  amountData?.map((category) => ({
                    key: category?.label,
                    label: `₦${formatAmount(category?.amount)} `,
                  })) || []
                }
                onSelect={handleSelectedAmount}
                placeholder={"Select Amount"}
                buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
              />
            </div>
            <TextInput
              label="Quantity"
              placeholder="Enter your Quantity"
              register={register}
              fieldName={"quantity"}
              error={errors.quantity}
              className="bg-gray-100 rounded-sm border border-zinc-600 "
            />
          </div>

          <div className="w-full mb-3">
            <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
              Payment Method
            </label>
            <DropDown
              options={
                dataWallet
                  ?.filter((category) => {
                    if (selectedCategoryData?.network === "MTN") {
                      if (selectedCategoryData?.name?.includes("SME")) {
                        return (
                          category.name.includes("MTN SME") ||
                          category.name.includes("wallet")
                        );
                      }
                      if (selectedCategoryData?.name?.includes("SME2")) {
                        return (
                          category.name.includes("MTN SME2") ||
                          category.name.includes("wallet")
                        );
                      }
                      if (selectedCategoryData?.name?.includes("CG")) {
                        return (
                          category.name.includes("MTN CG") ||
                          category.name.includes("wallet")
                        );
                      }
                      if (selectedCategoryData?.name?.includes("DG")) {
                        return (
                          category.name.includes("MTN DG") ||
                          category.name.includes("wallet")
                        );
                      }
                      if (selectedCategoryData?.name?.includes("AWOOF")) {
                        return (
                          category.name.includes("MTN AWOOF") ||
                          category.name.includes("wallet")
                        );
                      } else {
                        return category.name.includes("wallet");
                      }
                    }
                    if (selectedCategoryData?.network === "AIRTEL") {
                      if (selectedCategoryData?.name?.includes("CG")) {
                        return (
                          category.name.includes("AIRTEL CG") ||
                          category.name.includes("wallet")
                        );
                      }
                      if (selectedCategoryData?.name?.includes("DG")) {
                        return (
                          category.name.includes("AIRTEL DG") ||
                          category.name.includes("wallet")
                        );
                      } else {
                        return category.name.includes("wallet");
                      }
                    }

                    if (selectedCategoryData?.network === "GLO") {
                      return (
                        category.name.includes("GLO") ||
                        category.name.includes("wallet")
                      );
                    }
                    if (selectedCategoryData?.network === "GLO CG") {
                      return (
                        category.name.includes("GLO CG") ||
                        category.name.includes("wallet")
                      );
                    }

                    if (selectedCategoryData?.network === "9MOBILE") {
                      return (
                        category.name.includes("9MOBILE") ||
                        category.name.includes("wallet")
                      );
                    }
                    if (selectedCategoryData?.network === "9MOBILE SME") {
                      return (
                        category.name.includes("9MOBILE SME") ||
                        category.name.includes("wallet")
                      );
                    }
                  })
                  ?.map((category: { name: string; balance: string }) => ({
                    key: category.name,
                    label: `${category.name} - ${category?.balance}`,
                    value: category.name,
                  })) || []
              }
              placeholder={"Select Payment Method "}
              onSelect={(selectedValue) => selectPaymentMethod(selectedValue)}
              buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
            />
          </div>

          <CustomButton
            onClick={(e) => {
              e.preventDefault();
              handleClick();
            }}
            className={clsx(
              "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80",
              { "opacity-40 hover:opacity-40 cursor-not-allowed": !isValid }
            )}
            disabled={!isValid}
          >
            Proceed
          </CustomButton>
        </form>
      </div>
      <div className="mt-16">
        <AirtimeTransaction />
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
          overlayClassName={`inset-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 z-[999]`}
          className="w-full h-full flex items-center justify-center"
        >
          <div className="bg-white px-10 py-10 flex flex-col gap-10 w-11/12 lg:w-[50%]">
            <div className="flex justify-between">
              <h1 className="text-2xl font-bold">Airtime Pin</h1>
              <button
                type="button"
                onClick={closeModal}
                className=" text-lg text-white flex justify-center items-center w-10 h-10 bg-[#164e63] rounded-full"
              >
                X
              </button>
            </div>

            <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Network Provider: </p>
              {/* <span className="text-[#164e63] uppercase">{`${formData?.provider} `}</span> */}
              {formData?.network == "mtn" ? (
                <Image
                  src={mtnImage}
                  alt={formData?.network}
                  width={42}
                  height={42}
                />
              ) : formData?.network == "glo" ? (
                <Image
                  src={gloImage}
                  alt={formData?.network}
                  width={42}
                  height={42}
                />
              ) : formData?.network == "airtel" ? (
                <Image
                  src={airtelImage}
                  alt={formData?.network}
                  width={42}
                  height={42}
                />
              ) : (
                <Image
                  src={mobileImage}
                  alt={`${formData?.network}`}
                  width={42}
                  height={42}
                />
              )}
            </div>

            <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Amount: </p>
              {isSwitchOn ? (
                <span className="text-[#164e63]">
                  ₦{formatAmount(totalAmount)}
                </span>
              ) : (
                <span className="text-[#164e63]">
                  ₦{formatAmount(formData?.amount || 0)}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Quantity: </p>
              <span className="text-[#164e63]">
                <span className="text-[#164e63]">{formData?.quantity}</span>
              </span>
            </div>
            {/* <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Recipient Numbers: </p>
              {isSwitchOn ? (
                <span className="text-[#164e63]">
                  {value?.map((option) => option.value).join(", ")}
                </span>
              ) : (
                <span className="text-[#164e63]">{formData?.number}</span>
              )}
            </div> */}

            <div className="w-1/2 mx-auto">
              <CustomButton
                onClick={() => {
                  if (formData) {
                    handleBuyAirtimePin(formData);
                  }
                }}
                className={clsx({
                  "bg-[#164e63] border border-[#164e63] mx-auto text-white hover:opacity-80":
                    true,
                  "opacity-70 cursor-not-allowed": isPending,
                })}
                disabled={isPending || isLoading}
              >
                {isPending ? <Spinner /> : "Buy Airtime Pin"}
              </CustomButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default BuyAirtimePin;
