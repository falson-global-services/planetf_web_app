"use client";

import CustomButton from "@/components/Form/CustomButton";
import { DropDown } from "@/components/Form/Dropdown";
import { TextInput } from "@/components/Form/TextInput";
import { Spinner } from "@/components/Spinner";
import { BuyAirtimePinFormValues, buyAirtimePinSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import clsx from "clsx";
import { toast } from "react-toastify";
import { useBuyAirtimePin } from "@/hooks/billsPayments/useBuyAirtime";
import { getAirtime } from "@/query/getAirtime";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";
import Image, { StaticImageData } from "next/image";
import Swal from "sweetalert2";
import { useUser } from "@/hooks/auth/useUser";
import { formatAmount } from "@/utils/formatNumber";
import { useRouter } from "next/navigation";
import html2pdf from "html2pdf.js";
import { AirtimeTransaction } from "@/components/Transactions/AirtimeTransactions";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import { promptForPin } from "@/hooks/promptForPin";
import ProtectedRoutes from "@/components/ProtectedRoutes";
import EpinModal from "@/components/EpinModal";
import { Dialog } from "@/components/ui/dialog";
import { AirtimePinModal } from "@/modal/AirtimePinModal";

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
      pin: undefined,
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
  const [modalData, setModalData] = useState();
  const [modalDataMessage, setModalDataMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isOpen, setIsOpen] = useState(false);

  const router = useRouter();
  const { isPinEnabled } = useEnabledPin();

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setIsModalOpen(false);
    setModalDataMessage("");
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
    register,
  } = form;

  const generatePDF = (htmlContent: string) => {
    const pdfOptions = {
      margin: 10,
      filename: "voucher.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf()
      .from(htmlContent)
      .set(pdfOptions)
      .save()
      .then(() => {
        setTimeout(() => {
          closeModal();
          router.push("/user");
        }, 6000);
      });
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

        setModalDataMessage(response?.data?.message);
        setModalData(response?.data?.data);
        setIsModalOpen(true);
      },
    });
  };

  const handleBuyAirtimePin = useCallback(
    async (values: BuyAirtimePinFormValues) => {
      const network = values?.network ? values?.network.toUpperCase() : "";

      const payload = {
        ...values,
        network,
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

    [buyAirtimePin, router, isPinEnabled]
  );

  const handleSelectedData = async (selectedValue: string) => {
    const category = data?.find(
      (category) => category?.network === selectedValue
    );

    if (category) {
      setValue("network", category?.network);
      setValue("amount", undefined as unknown as number);
    }
  };

  const handleSelectedAmount = async (selectedValue: string) => {
    const selectedAmount = parseInt(selectedValue, 10);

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
                  onSelect={handleSelectedAmount}
                  placeholder={"Select denomination"}
                  buttonstyle="w-full border border-gray-700 rounded bg-gray-100 h-12 text-sm"
                />
              </div>
              <TextInput
                label="Quantity"
                placeholder="100"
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
        <EpinModal
          isOpen={isOpen}
          closeModal={closeModal}
          formData={formData}
          isPending={isPending}
          isLoading={isLoading}
          handleBuyAirtimePin={handleBuyAirtimePin}
        />
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <AirtimePinModal
            open={isModalOpen}
            onClose={() => closeModal()}
            data={modalData}
            message={modalDataMessage}
            onPrint={() => generatePDF(modalData)}
          />
        </Dialog>
      </div>
    </ProtectedRoutes>
  );
};

export default BuyAirtimePin;
