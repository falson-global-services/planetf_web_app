"use client";

import { ArrowBack } from "@/icons/Arrows";
import { getVirtualacount } from "@/query/getVirtualaccounts";
import { ArrowRight } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { CiCreditCard2 } from "react-icons/ci";
import { toast } from "react-toastify";

type Props = {};

type AccountDetails = {
  id: string;
  bank_name: string;
  account_name: string;
  account_number: string;
};


const FundWalletDetails = (props: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<AccountDetails[] | null>([]);

  const params = useParams();
  const router = useRouter();

  console.log(params.id, "para");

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

  const selectedAccount = accounts?.find((account) => account?.id == params.id);

  console.log(selectedAccount, "ftyfsa");

  return (
    <div className="flex flex-col gap-10">
      <div
        onClick={() => router.back()}
        className="flex items-center gap-3 cursor-pointer"
      >
        <ArrowBack />
        <p>Back</p>
      </div>
      <div className="bg-[#FDFDFD] w-1/2 rounded-lg px-3 flex flex-col ">
        <div className="flex items-center justify-between py-5  px-3 cursor-pointer ">
          <CiCreditCard2 size={48} />
          <div className="flex flex-col gap-1">
            <p className="text-base text-[#7F7F7F]">Bank</p>
            <span className="text-base font-medium text-[#222]">
              {selectedAccount?.bank_name ?? ""}
            </span>
          </div>
          <ArrowRight />
        </div>
        <div className="flex items-center justify-between py-5  px-3 cursor-pointer ">
          <CiCreditCard2 size={48} />
          <div className="flex flex-col gap-1">
            <p className="text-base text-[#7F7F7F]">Name</p>
            <span className="text-base font-medium text-[#222]">
              {selectedAccount?.account_name}
            </span>
          </div>
          <ArrowRight />
        </div>
        <div className="flex items-center justify-between py-5  px-3 cursor-pointer ">
          <CiCreditCard2 size={48} />
          <div className="flex flex-col gap-1">
            <p className="text-base text-[#7F7F7F]">Account number</p>
            <span className="text-base font-medium text-[#222222]">
              {selectedAccount?.account_number}
            </span>
          </div>
          <p className="bg-[#164E63] flex items-center justify-center py-1.5 px-5 cursor-pointer rounded-[5px] text-white">
            Copy
          </p>
        </div>
      </div>
    </div>
  );
};

export default FundWalletDetails;
