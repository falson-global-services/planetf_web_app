"use client";
import Regular from "@/components/pin/Regular";
import ResellerPrinting from "@/components/pin/ResellerPrinting";
import ProtectedRoutes from "@/components/ProtectedRoutes";
import { AirtimePinTransaction } from "@/components/Transactions/AirtimePinTransactions";
import { AirtimeTransaction } from "@/components/Transactions/AirtimeTransactions";
import React, { useState } from "react";

type Props = {};

const EPin = (props: Props) => {
  const [selectedTab, setSelectedTab] = useState("user");

  const handleTabClick = (tabName: string) => {
    setSelectedTab(tabName);
  };

  return (
    <ProtectedRoutes>
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold text-[#1e293b]">
          Recharge Card Print
        </h2>

        <div className="flex items-center text-[#333333]  bg-white">
          <button
            className={`flex flex-1 items-center md:justify-center sm:text-xl md:text-3xl font-medium py-6 border-b border-b-[#E1DDDD] transition ease-in duration-200 ${
              selectedTab === "user" ? "!border-b-[#164e63] border-b-[6px]" : ""
            }`}
            onClick={() => handleTabClick("user")}
          >
            Regular user
          </button>
          <button
            className={`flex flex-1 items-center justify-center sm:text-xl md:text-3xl font-medium py-6 border-b border-b-[#E1DDDD] transition ease-in duration-200  ${
              selectedTab === "reseller"
                ? "!border-b-[#164e63] border-b-[6px]"
                : ""
            }`}
            onClick={() => handleTabClick("reseller")}
          >
            Reseller
          </button>
        </div>
      </div>


      <div className="mt-8">
        {selectedTab === "user" && <Regular />}
        {selectedTab === "reseller" && <ResellerPrinting />}
      </div>
      <div className="">
        <AirtimePinTransaction />
      </div>
    </ProtectedRoutes>
  );
};

export default EPin;
