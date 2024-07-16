"use client";

import { useUser } from "@/hooks/auth/useUser";
import { ArrowRight } from "@/icons/Arrows";
import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import CustomButton from "@/components/Form/CustomButton";
import { AlertIcon } from "@/icons/AlertIcon";

type Props = {};

const WalletTransfer = (props: Props) => {
  const [transferMethod, setTransferMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>("");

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
    <div className="flex flex-col gap-10 h-screen">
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
              <h1 className="text-zinc-100 text-[22px] "> ₦ {bonus}</h1>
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
              <h1 className="text-zinc-100 text-[22px] ">
                {" "}
                ₦ {agent_commision}
              </h1>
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

      <form className="w-[375px] px-5 pt-5 pb-12 bg-white rounded-[10px] flex flex-col gap-6">
        <div>
          <label className=" text-neutral-800 text-sm font-medium mb-5">
            Transfer method
          </label>

          <Select onValueChange={setTransferMethod}>
            <SelectTrigger className="w-full h-12 bg-zinc-100">
              <SelectValue
                placeholder="Select transfer method "
                className="text-zinc-500/50 text-sm"
              />
            </SelectTrigger>
            <SelectContent className="text-neutral-800  text-sm">
              <SelectGroup>
                {/* <SelectLabel>Fruits</SelectLabel> */}
                <SelectItem value="wallet">Wallet to Wallet</SelectItem>
                <SelectItem value="commission">Commission to Wallet</SelectItem>
                <SelectItem value="bonus">Bonus to wallet</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        {transferMethod && (
          <div>
            <label className="text-neutral-800 text-sm font-medium mb-5">
              Amount
            </label>
            <Input
              type="number"
              placeholder=""
              className="w-full h-12 bg-zinc-100"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        )}

        <AlertDialog>
          <AlertDialogTrigger asChild>
            {amount && <CustomButton className="mt-16">Proceed</CustomButton>}
          </AlertDialogTrigger>
          <AlertDialogContent className="w-60 pt-8 pb-6 ">
            <AlertDialogHeader className="mx-auto text-center">
              <div className="mx-auto flex flex-col items-center gap-5">
                <AlertIcon />
                <p className=" text-black text-sm font-medium ">₦3,200.00</p>
              </div>

              <AlertDialogDescription>
                <div className="max-w-[197px] text-center text-zinc-500 text-[13px] font-normal tracking-tight">
                  About to transfer ₦3,200 from your commission wallet to Main
                  wallet{" "}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Proceed</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </form>
    </div>
  );
};

export default WalletTransfer;
