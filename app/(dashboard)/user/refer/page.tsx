"use client";

import CustomCard from "@/components/CustomCard";
import { useUser } from "@/hooks/auth/useUser";
import Image from "next/image";
import React from "react";
import refer from "@/images/refer-and-earn.png";
import { ReadOnlyTextInput } from "@/components/Form/TextInput";
import { RWebShare } from "react-web-share";
import CustomButton from "@/components/Form/CustomButton";
import { toast } from "react-toastify";
import { ScreenLoader } from "@/components/ScreenLoader";

type Props = {};

const Refer = (props: Props) => {
  const { data: user, isPending } = useUser();

  console.log(user?.user?.user_name, "s");

  const formatCurrency = (value: any) => {
    const parsedValue = Number(value);
    if (isNaN(parsedValue)) return "0.00";

    // Use toLocaleString to format the number with commas for thousands separator
    const formattedValue = parsedValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return formattedValue;
  };

  const bonus = formatCurrency(user?.balances?.bonus);

  if(isPending) {
    return <ScreenLoader />
  }

  return (
    <main className="flex flex-col gap-8 min-h-screen pb-12">
      <CustomCard hover>
        <div className="flex items-center justify-between">
          <p className="text-3xl font-semibold capitalize text-right">
            Refferal Earning
          </p>
          <h4 className="text-2xl font-bold text-right">
            ₦ {formatCurrency(bonus)}
          </h4>
        </div>
      </CustomCard>

      <div className="w-5/6 mx-auto h-full flex flex-col gap-6">
        <Image src={refer} alt="" className="w-full  object-cover" />
        <p className="text-2xl font-semibold text-center">
          Use the link or referralcode to invite your friend to{" "}
          <span className="text-[#164e63] text-bold">PLANETF</span>
        </p>
      </div>
      <div className="flex items-center gap-5">
        <ReadOnlyTextInput label="Link" value="https://planetf.vercel.app" />
        <RWebShare
          data={{
            title: `Referal Link`,
            url: `https://planetf.vercel.app`,
            text: `Share your referal link`,
          }}
          onClick={() => toast.success("shared successfully!")}
        >
          <button className="bg-[#2d5f72] h-14 rounded-lg py-2 px-6 mt-8 text-white">
            Share
          </button>
        </RWebShare>
      </div>

      <div className="flex items-center gap-5">
        <ReadOnlyTextInput
          label="Referral Code"
          value={`${user?.user?.user_name}`}
        />
        <RWebShare
          data={{
            title: `Referal Link`,
            url: `${user?.user?.user_name}`,
            text: `Share your referal link`,
          }}
          onClick={() => toast.success("shared successfully!")}
        >
          <button className="bg-[#2d5f72] h-14 rounded-lg py-2 px-6 mt-8 text-white">
            Share
          </button>
        </RWebShare>
      </div>
    </main>
  );
};

export default Refer;
