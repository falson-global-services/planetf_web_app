"use client";

import { CommissionList } from "@/components/CommissionList";
import MovingBanner from "@/components/MovingBanner";
import { ResellerCommissionList } from "@/components/ResellerCommissionList";

import React, { useState } from "react";

type Props = {};

const Commission = (props: Props) => {
  const [selectedTab, setSelectedTab] = useState("user");

  const handleTabClick = (tabName: string) => {
    setSelectedTab(tabName);
  };

  return (
    <main>
      <div className="flex flex-col gap-12">
        <h2 className="text-2xl font-bold text-[#1e293b]">Commission List</h2>
        <div className="flex items-center text-[#333333]  bg-white">
          <button
            className={`flex flex-1 items-center md:justify-center sm:text-xl md:text-3xl font-medium py-6 border-b border-b-[#E1DDDD] transition ease-in duration-200 ${
              selectedTab === "user"
                ? "!border-b-[#164e63] border-b-[6px]"
                : ""
            }`}
            onClick={() => handleTabClick("user")}
          >
            User Commission
          </button>
          <button
            className={`flex flex-1 items-center justify-center sm:text-xl md:text-3xl font-medium py-6 border-b border-b-[#E1DDDD] transition ease-in duration-200  ${
              selectedTab === "reseller"
                ? "!border-b-[#164e63] border-b-[6px]"
                : ""
            }`}
            onClick={() => handleTabClick("reseller")}
          >
            Reseller Commission
          </button>
        </div>
      </div>

      {selectedTab === "user" && <CommissionList />}
      {selectedTab === "reseller" && <ResellerCommissionList />}
    </main>
  );
};

export default Commission;
