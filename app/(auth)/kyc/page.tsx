"use client";
import React, { useCallback, useState } from "react";
import { Spinner } from "@/components/Spinner";
import {
  BvnFormValues,
  NinFormValues,
  verifyBVNSchema,
  verifyNINSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import { useForm } from "react-hook-form";
import kycImage from "@/images/Group 2.png";
import rec1 from "@/images/Rectangle 6.png";
import rec2 from "@/images//Rectangle 7.png";
import Modal from "react-modal";
import { useModal } from "@/context/useModal";
import { CheckIcon } from "@/icons/CheckIcon";
import { useVerifyBvn, useVerifyNin } from "@/hooks/auth/useVerifyBvn";
import { ReadOnlyTextInput, TextInput } from "@/components/Form/TextInput";
import { useUser } from "@/hooks/auth/useUser";
import { useRouter } from "next/navigation";
import { ScreenLoader } from "@/components/ScreenLoader";
import { DropDown } from "@/components/Form/Dropdown";
import { toast } from "sonner";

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

interface KYCProps {
  id: number;
  name: string;
}

const mode = [
  {
    id: 1,
    name: "BVN",
  },
  {
    id: 2,
    name: "NIN",
  },
];

const KYC = (props: Props) => {
  const form = useForm<BvnFormValues>({
    defaultValues: {
      email: "",
      bvn: "",
    },
    mode: "all",
    resolver: yupResolver(verifyBVNSchema),
  });

  const ninForm = useForm<NinFormValues>({
    defaultValues: {
      email: "",
      nin: "",
    },
    mode: "all",
    resolver: yupResolver(verifyNINSchema),
  });

  const { openModal, closeModal, isOpen } = useModal();
  const [verificationData, setVerificationData] = useState<any | null>(null);
  const [verificationMethod, setVerificationMethod] = useState<KYCProps | null>(
    null
  );

  const { mutate: bvn, isPending } = useVerifyBvn();
  const { mutate: nin, isPending: ninIsPending } = useVerifyNin();
  const router = useRouter();

  const { data: user, isPending: userPending } = useUser();
  console.log(user);

  const handleVerifyBvn = useCallback(
    (values: BvnFormValues) => {
      const payload = {
        ...values,
        email: user?.user?.email,
      };
      bvn(payload, {
        onError: (error: any) => {
          console.log(error.message);
          toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          console.log(response?.data);
          toast.success(response?.data?.message);
          setVerificationData(response?.data);
          openModal();
        },
      });
    },
    [bvn, openModal, user?.user?.email]
  );

  const handleVerifyNin = useCallback(
    (values: NinFormValues) => {
      const payload = {
        ...values,
        email: user?.user?.email,
      };
      nin(payload, {
        onError: (error: any) => {
          console.log(error.message);
          toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          console.log(response?.data);
          toast.success(response?.data?.message);
          setVerificationData(response?.data);
          openModal();
        },
      });
    },
    [nin, openModal, user?.user?.email]
  );
  const {
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = form;

  const {
    formState: { errors: ninErrors },
    handleSubmit: ninHandleSbmit,
    register: ninRegister,
    setValue: ninSetValue,
  } = ninForm;

  const handleSelectedData = (selectedValue: string) => {
    const selectedCategory = mode?.find(
      (category) => category?.name === selectedValue
    );

    if (selectedCategory) {
      setValue("bvn", selectedCategory?.name);
      ninSetValue("nin", selectedCategory?.name);
      setVerificationMethod(selectedCategory);
    }
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row justify-center items-center ">
        <div className="relative overflow-x-hidden  flex-1 ">
          <div className="relative flex  flex-col justify-between items-center ">
            <div className="">
              <Image
                src={rec1}
                alt=""
                className="w-[300px] lg:w-[492px] lg:h-[377px]"
              />
              <Image
                src={rec2}
                alt=""
                className="absolute top-0 right-2 lg:right-0 2xl:right-32 w-[300px] lg:w-[492px] lg:h-[377px]"
              />
              <Image
                src={kycImage}
                alt=""
                className="absolute right-0  lg:right-4 2xl:right-32 -bottom-8 lg:-bottom-14 w-[300px]  lg:w-[450px] lg:h-[301px]"
              />
            </div>
          </div>
          <div className="flex flex-col py-24 gap-8 max-w-[385px] mx-auto px-5">
            <h1 className="text-center text-zinc-900 text-base font-bold ">
              Why BVN?
            </h1>
            <div className="">
              <span className="text-black text-base font-normal ">
                This is a new policy from the{" "}
              </span>
              <span className="text-black text-base font-semibold ">
                CENTRAL BANK OF NIGERIA (CBN)
              </span>
              <span className="text-black text-base font-normal ">
                , which mandates that all virtual accounts must be linked to a 
              </span>
              <span className="text-black text-base font-semibold ">BVN</span>
              <span className="text-black text-base font-normal ">.</span>
            </div>
          </div>
        </div>

        {userPending ? (
          <ScreenLoader />
        ) : (
          <div className="mx-auto my-auto w-[90%] sm:w-[60%] sm:px-8 lg:flex-1 lg:ml-20 lg:w-auto  lg:p-0  ">
            <div className="lg:max-w-md  py-10 ">
              <h1 className=" text-center text-zinc-900 text-base font-bold ">
                Your data is secured and is for personal information
                authentication and account safety.
              </h1>

              <form
                className="mt-10 flex flex-col gap-6 "
                onSubmit={
                  verificationMethod?.name == "BVN"
                    ? handleSubmit(handleVerifyBvn)
                    : ninHandleSbmit(handleVerifyNin)
                }
              >
                {/* <div className="w-full ">
                  <ReadOnlyTextInput
                    label="Emaill address:"
                    placeholder=""
                    value={`${user?.user?.email}`}
                  />
                </div> */}
                <label className="block text-base capitalize font-semibold leading-6 text-gray-900 mb-2">
                  Identification method
                </label>
                <DropDown
                  label="ID Type"
                  options={
                    mode?.map((category) => ({
                      key: category?.name,
                      label: `${category?.name}`,
                    })) || []
                  }
                  currentValue={verificationMethod?.name || undefined}
                  placeholder={"Select an ID type"}
                  onSelect={handleSelectedData}
                  buttonstyle="w-full border   !h-14 text-sm"
                />

                {verificationMethod?.name == "BVN" && (
                  <div className="w-full">
                    <TextInput
                      label="Bvn (₦10)"
                      placeholder="12345678910"
                      register={register}
                      fieldName={"bvn"}
                      error={errors.bvn}
                    />
                  </div>
                )}

                {verificationMethod?.name === "NIN" && (
                  <div className="w-full">
                    <TextInput
                      label="NIN (₦65)"
                      placeholder="12345678910"
                      register={ninRegister}
                      fieldName={"nin"}
                      error={ninErrors.nin}
                    />
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <button
                    type="submit"
                    disabled={isPending || ninIsPending}
                    className="transition duration-200 shadow-sm inline-flex items-center justify-center bg-green-500 rounded-[50px] font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50  hover:opacity-80  text-white w-full px-4 py-3"
                  >
                    {isPending || ninIsPending ? <Spinner /> : "Validate"}
                  </button>
                  <button
                    onClick={() => router.back()}
                    className="transition duration-200 shadow-sm inline-flex items-center justify-center bg-[#299fbb] text-white rounded-[50px] font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50  hover:opacity-80  w-full px-4 py-3"
                  >
                    Back
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isOpen && (
          <Modal
            isOpen={isOpen}
            onRequestClose={() => {
              closeModal();
              setVerificationData(null);
            }}
            style={customStyles}
            ariaHideApp={false}
            shouldCloseOnOverlayClick={true}
            shouldCloseOnEsc={true}
            contentLabel="Start Project Modal"
            overlayClassName={`left-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500`}
            className="w-full h-full flex items-center justify-center"
          >
            <div className="bg-white rounded-lg shadow  px-10 py-10 flex flex-col items-center justify-center gap-4 w-[380px] ">
              <div>
                <CheckIcon />
              </div>
              <div className="flex flex-col max-w-[344px] gap-3">
                <h1 className=" text-center text-zinc-800 text-base font-semibold  leading-normal">
                  {verificationData?.message}
                </h1>
                <span className=" text-center text-neutral-800 text-opacity-80 text-sm font-normal leading-snug">
                  Thanks for verifying your <br />
                  account with us <br />
                  {verificationData?.data}
                </span>
              </div>
              <button
                onClick={() => {
                  closeModal();
                  setVerificationData(null);
                  router.push("/identity-verify");
                }}
                className="h-8 w-full flex items-center justify-center py-2 bg-green-500 rounded-[3px] shadow border border-green-500 text-white text-xs font-medium  "
              >
                Done
              </button>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
};

export default KYC;
