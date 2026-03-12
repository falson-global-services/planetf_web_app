"use client";
import React, { useCallback, useEffect, useState } from "react";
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
import { Country, State, City } from "country-state-city";
import { ICountry, IState, ICity } from "country-state-city";
import { TextInput } from "@/components/Form/TextInput";
import { useVerifyIdentity } from "@/hooks/auth/useVerifyIdentity";
import { VerifyIdentityFormValues, VerifyIdentitySchema } from "@/models/auth";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

type Props = {};

interface StateOption {
  label: string;
  value: string;
}

interface CityOption {
  label: string;
  value: string;
}

const VerifyIdentity = (props: Props) => {
  const router = useRouter();
  const { data: user, isPending: userPending } = useUser();
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [states, setStates] = useState<StateOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);

  const nigeria = State.getStatesOfCountry("NG");

  const allCities = City.getCitiesOfState("NG", selectedState);

  const handleStateChange = (selectedState: string) => {
    setSelectedState(selectedState);
  };

  const handleCityChange = (selectedCity: string) => {
    setSelectedCity(selectedCity);
  };

  const form = useForm<VerifyIdentityFormValues>({
    defaultValues: {
      email: "",
      street: "",
      state: "",
      city: "",
      dob: ""
    },
    mode: "all",
    resolver: yupResolver(VerifyIdentitySchema),
  });

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
  } = form;

  const { mutate: verifyIdentity, isPending } = useVerifyIdentity();

  const handleSubmitAddress = useCallback(
    (values: VerifyIdentityFormValues) => {

      const payload = {
        ...values,
        state: selectedState,
        city: selectedCity
      }
      
      verifyIdentity(payload, {
        onError: (error: any) => {
          console.log(error.message);
          toast.error(error?.message);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: error.message,
          });
        },
        onSuccess: (response: any) => {
          console.log(response);
          toast.success(response?.message);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: response?.message,
          }).then((result) => {
            if (result.isConfirmed) {
              router.push(`/user`);
            }
          });
        },
      });
    },
    [selectedState, selectedCity, verifyIdentity, router]
  );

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

        <div className="mx-auto my-auto w-[90%] sm:w-[60%] sm:px-8 lg:flex-1 lg:ml-20 lg:w-auto  lg:p-0  ">
          <div className="lg:max-w-md  py-10 ">
            <h1 className=" text-center text-zinc-900 text-base font-bold ">
              Your data is secured and is for personal information
              authentication and account safety.
            </h1>

            <form
              onSubmit={handleSubmit(handleSubmitAddress)}
              className="mt-10 flex flex-col gap-6 "
            >
              <div className="w-full">
                <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                  Email
                </label>
                <input
                  type="text"
                  placeholder="Email"
                  {...register("email")}
                  className="w-full text-sm border-gray-300 h-14 rounded-lg py-2 pl-6 pr-16 placeholder:text-gray-400 outline-none sm:leading-6 border"
                />
                {errors?.email && (
                  <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                    <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                      !
                    </div>
                    <p>{errors?.email?.message}</p>
                  </div>
                )}
              </div>
              <div className="w-full">
                <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                  DOB
                </label>
                <input
                  type="date"
                  placeholder="Enter your date of birth"
                  {...register("dob")}
                  className="w-full text-sm border-gray-300 h-14 rounded-lg py-2 pl-6 pr-16 placeholder:text-gray-400 outline-none sm:leading-6 border"
                />
                {errors?.dob && (
                  <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                    <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                      !
                    </div>
                    <p>{errors?.dob?.message}</p>
                  </div>
                )}
              </div>
              <DropDown
                label="State"
                options={
                  nigeria?.map((category) => ({
                    key: category?.isoCode,
                    label: `${category?.name}`,
                  })) || []
                }
                currentValue={selectedState || undefined}
                placeholder="Select a State"
                onSelect={handleStateChange}
              />
              {selectedState && (
                <DropDown
                  label="City"
                  options={
                    allCities?.map((category) => ({
                      key: category?.name,
                      label: `${category?.name}`,
                    })) || []
                  }
                  currentValue={selectedCity || undefined}
                  placeholder="Select a City"
                  onSelect={handleCityChange}
                />
              )}

              {selectedCity && (
                <div className="w-full">
                  <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your Address"
                    {...register("street")}
                    className="w-full text-sm border-gray-300 h-14 rounded-lg py-2 pl-6 pr-16 placeholder:text-gray-400 outline-none sm:leading-6 border"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <button
                  type="submit"
                  disabled={isPending}
                  className="transition duration-200 shadow-sm inline-flex items-center justify-center bg-green-500 rounded-[50px] font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50  hover:opacity-80  text-white w-full px-4 py-3"
                >
                  {isPending ? <Spinner /> : "Submit"}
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

        {/* {userPending ? (
          <ScreenLoader />
        ) : (
          <div className="mx-auto my-auto w-[90%] sm:w-[60%] sm:px-8 lg:flex-1 lg:ml-20 lg:w-auto  lg:p-0  ">
            <div className="lg:max-w-md  py-10 ">
              <h1 className=" text-center text-zinc-900 text-base font-bold ">
                Your data is secured and is for personal information
                authentication and account safety.
              </h1>

              <form onSubmit={handleSubmitAddress} className="mt-10 flex flex-col gap-6 ">
                <DropDown
                  label="State"
                  options={
                    nigeria?.map((category) => ({
                      key: category?.isoCode,
                      label: `${category?.name}`,
                    })) || []
                  }
                  placeholder="Select a State"
                  onSelect={handleStateChange}
                />
                {selectedState && (
                  <DropDown
                    label="City"
                    options={
                      allCities?.map((category) => ({
                        key: category?.name,
                        label: `${category?.name}`,
                      })) || []
                    }
                    placeholder="Select a City"
                    onSelect={handleCityChange}
                  />
                )}

                {selectedCity && (
                  <div className="w-full">
                    <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                      Address
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your Address"
                      className="w-full text-sm border-gray-300 h-14 rounded-lg py-2 pl-6 pr-16 placeholder:text-gray-400 outline-none sm:leading-6 border"
                    />
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <button
                    type="submit"
                    // disabled={isPending}
                    className="transition duration-200 shadow-sm inline-flex items-center justify-center bg-green-500 rounded-[50px] font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50  hover:opacity-80  text-white w-full px-4 py-3"
                  >
                    {"Submit"}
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
        )} */}
      </div>
    </>
  );
};

export default VerifyIdentity;
