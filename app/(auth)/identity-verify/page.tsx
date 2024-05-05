"use client";
import React, { useEffect } from "react";
import kycImage from "@/images/Group 2.png";
import rec1 from "@/images/Rectangle 6.png";
import rec2 from "@/images//Rectangle 7.png";
import Image from "next/image";
import { useUser } from "@/hooks/auth/useUser";
import { ScreenLoader } from "@/components/ScreenLoader";
import { DropDown } from "@/components/Form/Dropdown";
import { Spinner } from "@/components/Spinner";
import { useRouter } from "next/navigation";
import axios from "axios";

type Props = {};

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

const VerifyIdentity = (props: Props) => {
  const router = useRouter();
  const { data: user, isPending: userPending } = useUser();
  const isPending = false;

  const handleSelectedData = (selectedValue: string) => {
    const selectedCategory = mode?.find(
      (category) => category?.name === selectedValue
    );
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

              <form className="mt-10 flex flex-col gap-6 ">
                <DropDown
                  label="State"
                  options={
                    mode?.map((category) => ({
                      key: category?.name,
                      label: `${category?.name}`,
                    })) || []
                  }
                  placeholder={"Select an ID type"}
                  onSelect={handleSelectedData}
                  buttonstyle="w-full border   !h-14 text-sm"
                />

                <div className="flex items-center gap-3 mb-4">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="transition duration-200 shadow-sm inline-flex items-center justify-center bg-green-500 rounded-[50px] font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50  hover:opacity-80  text-white w-full px-4 py-3"
                  >
                    {isPending ? <Spinner /> : "Validate"}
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
      </div>
    </>
  );
};

export default VerifyIdentity;
