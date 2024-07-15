"use client";

import { useUser } from "@/hooks/auth/useUser";
import { ArrowRight } from "@/icons/Arrows";
import React from "react";

type Props = {};

const WalletTransfer = (props: Props) => {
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

  const { data: user } = useUser();

  const wallet = formatCurrency(user?.balances?.wallet);
  const bonus = formatCurrency(user?.balances?.bonus);
  const agent_commision = formatCurrency(user?.balances?.agent_commision);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-5">
        <div className="w-[355px] h-[180px] bg-gradient-to-br from-cyan-900 to-sky-500 rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer">
          <h1 className="text-zinc-100 text-base ">Main Balance</h1>
          <div className="mt-7 flex items-center justify-between text-white">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available balance
              </h2>
              <h1 className="text-zinc-100 text-[22px] "> ₦{wallet}</h1>
              <p className="text-white text-[10px]">Updated 10 sec ago</p>
            </div>
            <div className="text-white">
              <ArrowRight />
            </div>
          </div>
          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </div>
        <div className="w-[355px] h-[180px] bg-gradient-to-r from-zinc-700 to-yellow-400  rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer">
          <h1 className="text-zinc-100 text-base ">Bonus Balance</h1>
          <div className="mt-7 flex items-center justify-between text-black">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available balance
              </h2>
              <h1 className="text-zinc-100 text-[22px] ">  ₦ {bonus}</h1>
              <p className="text-white text-[10px]">Updated 10 sec ago</p>
            </div>
            <div className="text-black">
              <ArrowRight />
            </div>
          </div>
          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </div>
        <div className="w-[355px] h-[180px] bg-gradient-to-r from-zinc-700 to-yellow-400  rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer">
          <h1 className="text-zinc-100 text-base ">Commision Balance</h1>
          <div className="mt-7 flex items-center justify-between text-white">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available balance
              </h2>
              <h1 className="text-zinc-100 text-[22px] ">   ₦ {agent_commision}</h1>
              <p className="text-white text-[10px]">Updated 10 sec ago</p>
            </div>
            <div className="text-black">
              <ArrowRight />
            </div>
          </div>
          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletTransfer;
