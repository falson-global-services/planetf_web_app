"use client";
import React from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "./button";
import CustomButton from "../Form/CustomButton";

type Props = {
  register: any;
  errors: any;
};

const PinModal = ({ register, errors }: Props) => {
  return (
    <Drawer>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent className="lg:w-1/2  mx-auto bg-primary text-white bottom-10">
        <DrawerHeader className="text-center">
          <DrawerTitle className="text-center text-base font-semibold">
            Input Transaction Pin
          </DrawerTitle>
          <DrawerDescription className="text-center text-white text-sm font-medium">
            Enter Your 4 digit pin below
          </DrawerDescription>
        </DrawerHeader>
        <form action="" className="w-full px-8 lg:px-0 lg:w-5/12 mx-auto">
          <div className="flex flex-col mb-8">
            <label className="block text-sm font-medium leading-6 text-white mb-2">
              Enter Pin
            </label>
            <input
              type="text"
              placeholder=""
              {...register("n_pin")}
              className="w-full text-sm text-primary px-4 py-3 rounded-md border"
              onKeyPress={(event) => {
                const isValidInput = /^\d+$/.test(event.key);
                if (!isValidInput) {
                  event.preventDefault();
                }
              }}
              onKeyUp={(event) => {
                const target = event.target as HTMLInputElement; // Cast event target to HTMLInputElement
                const phoneNumber = target.value; // Access the value property
                // Check if phone number has reached desired length (11 digits)
                if (phoneNumber.length === 11) {
                  // Blur the input field to make it lose focus
                  target.blur();
                }
              }}
            />

            {errors?.n_pin && (
              <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                  !
                </div>
                <p>{errors?.n_pin?.message}</p>
              </div>
            )}
          </div>
          <CustomButton>Submit</CustomButton>
        </form>
        <DrawerFooter>
          <DrawerClose>
            <Button className="text-red-400">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default PinModal;
