"use client";
import React, { useState } from "react";
import { Input } from "../ui/input";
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
import CustomButton from "../Form/CustomButton";
import { AlertIcon } from "@/icons/AlertIcon";

type Props = {};

export const CommissionTransfer = (props: Props) => {
  const [amount, setAmount] = useState<string>("");

  return (
    <form>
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
  );
};
