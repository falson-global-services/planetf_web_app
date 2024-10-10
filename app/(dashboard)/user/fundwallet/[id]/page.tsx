"use client";

import { ArrowBack } from "@/icons/Arrows";
import { getVirtualacount } from "@/query/getVirtualaccounts";
import { ArrowRight } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { CiBank, CiCreditCard2 } from "react-icons/ci";
import wema from "@/images/wemab.jpg";
import sterling from "@/images/sterling.png";
import moniepoint from "@/images/moniepoint.png";
import safehaven from "@/images/safehaven.jpg";
import netbank from "@/images/netb.png";
import premiumbank from "@/images/premiumbank.jpg";
import Image from "next/image";
import { FaRegUser } from "react-icons/fa6";
import { CopyToClipboard } from "react-copy-to-clipboard";
import Swal from "sweetalert2";
import { ScreenLoader } from "@/components/ScreenLoader";
import { useUser } from "@/hooks/auth/useUser";
import { toast } from "sonner";

type Props = {};

type AccountDetails = {
  id: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  provider: string;
};

const FundWalletDetails = (props: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<AccountDetails[] | null>([]);

  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const fetchirtualData = async () => {
      setIsLoading(true);
      try {
        const data = await getVirtualacount();

        setAccounts(data?.data);
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error);
        setIsLoading(false);
      }
    };
    fetchirtualData();
  }, []);

  const { data: user } = useUser();
  const payment = user?.payment;
  const monifyFundingMessage = user?.payment?.monnify_funding_message;
  const budPayFundingMessage = user?.payment?.budpay_funding_message;
  const paylonyFundingMessage = user?.payment?.paylony_funding_message;

  console.log(payment, "funding____");

  const selectedAccount = accounts?.find((account) => account?.id == params.id);

  if (isLoading) {
    return <ScreenLoader />;
  }

  return (
    <div className="flex flex-col gap-10 min-h-screen">
      <div
        onClick={() => router.back()}
        className="flex items-center gap-3 cursor-pointer"
      >
        <ArrowBack />
        <p>Back</p>
      </div>
      <h2 className="text-sm w-full md:w-1/2 leading-5 text-[#F13535] font-semibold">
        {selectedAccount?.provider === "monnify"
          ? monifyFundingMessage
          : selectedAccount?.provider === "budpay"
          ? budPayFundingMessage
          : paylonyFundingMessage}
      </h2>
      <div className="bg-[#FDFDFD] w-full md:w-1/2 rounded-lg px-3 flex flex-col ">
        <div className="flex items-center gap-12 py-5  px-3 cursor-pointer border-b border-b-[#ABABAB99]">
          <div className="w-9 h-9 rounded-full object-cover ">
            <Image
              src={
                selectedAccount?.bank_name == "Sterling bank"
                  ? sterling
                  : selectedAccount?.bank_name == "Wema bank"
                  ? wema
                  : selectedAccount?.bank_name == "Wema Bank"
                  ? wema
                  : selectedAccount?.bank_name == "Moniepoint Microfinance Bank"
                  ? moniepoint
                  : selectedAccount?.bank_name == "SAFEHAVEN BANK"
                  ? safehaven
                  : selectedAccount?.bank_name == "Premium Trust Bank"
                  ? premiumbank
                  : selectedAccount?.bank_name == "NETBANK BANK"
                  ? netbank
                  : ""
              }
              alt="funding bank"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className=" flex flex-col gap-1">
            <p className="text-base text-[#7F7F7F]">Bank</p>
            <span className="text-base font-medium text-[#222]">
              {selectedAccount?.bank_name ?? ""}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-10 py-5  px-3 cursor-pointer border-b border-b-[#ABABAB99]">
          <FaRegUser size={36} />
          <div className=" flex flex-col gap-1">
            <p className="text-base text-[#7F7F7F]">Name</p>
            <span className="text-base font-medium text-[#222]">
              {selectedAccount?.account_name}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between py-5  px-3 cursor-pointer border-b border-b-[#ABABAB99]">
          <div className="flex items-center gap-10">
            <CiBank size={36} />
            <div className=" flex flex-col gap-1">
              <p className="text-base text-[#7F7F7F]">Account number</p>
              <span className="text-base font-medium text-[#222222]">
                {selectedAccount?.account_number}
              </span>
            </div>
          </div>

          <CopyToClipboard
            text={`${selectedAccount?.account_number}`}
            onCopy={() =>
              Swal.fire({
                icon: "success",
                title: `${selectedAccount?.account_number} Copied!`,
                showConfirmButton: false,
                timer: 1500,
              })
            }
          >
            <p className="bg-[#164E63] flex items-center justify-center py-1.5 px-5 cursor-pointer rounded-[5px] text-white">
              Copy
            </p>
          </CopyToClipboard>
        </div>
        <p className="text-center text-[#F13535] py-5">
          {selectedAccount?.provider === "monnify"
            ? `1% VAT charge is applicable`
            : selectedAccount?.provider === "budpay"
            ? `₦35 charge is applicable`
            : `₦30 charge is applicable"`}
        </p>
      </div>
      <div className="bg-[#FDFDFD] w-full md:w-1/2 rounded-lg py-5 px-3 flex flex-col gap-5">
        <h3 className="text-[#222222] text-sm">
          Simple 3 steps to add money via Bank Transfer
        </h3>
        <ol className=" list-decimal px-3 ">
          <li className="text-[#222222] text-sm">
            Copy the account details above ({selectedAccount?.account_number})
            is your Account number.
          </li>
          <li className="text-[#222222] text-sm my-6">
            Open the bank app, you want to transfer from.
          </li>
          <li className="text-[#222222] text-sm">
            Transfer the ammount you want to transfer to your PlanetF account.
          </li>
        </ol>
      </div>
    </div>
  );
};

export default FundWalletDetails;
