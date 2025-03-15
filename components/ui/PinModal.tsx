"use client";
import React, { useState } from "react";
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Button } from "./button";
import CustomButton from "../Form/CustomButton";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (pin: string) => void;
};

const PinModal = ({ isOpen, onClose, onSubmit }: Props) => {
  const [pin, setPin] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length === 4) {
      onSubmit(pin); // Send pin to parent component
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      {/* <DrawerTrigger>Open</DrawerTrigger> */}
      <DrawerContent className="lg:w-1/2  mx-auto bg-primary/90 text-white bottom-10">
        <DrawerHeader className="text-center">
          <DrawerTitle className="text-center text-base font-semibold">
            Input Transaction Pin
          </DrawerTitle>
          <DrawerDescription className="text-center text-white text-sm font-medium">
            Enter Your 4 digit pin below
          </DrawerDescription>
        </DrawerHeader>
        <form
          onSubmit={handleSubmit}
          className="w-full px-8 lg:px-0 lg:w-5/12 mx-auto"
        >
          <div className="flex flex-col mb-8">
            <InputOTP value={pin} onChange={setPin} maxLength={4}>
              <InputOTPGroup className=" w-full">
                <InputOTPSlot className="text-white" index={0} />
                <InputOTPSeparator />
                <InputOTPSlot index={1} />
                <InputOTPSeparator />
                <InputOTPSlot className="" index={2} />
                <InputOTPSeparator />
                <InputOTPSlot className="" index={3} />
              </InputOTPGroup>
            </InputOTP>
          </div>
          <CustomButton type="submit">Submit</CustomButton>
        </form>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button className="text-red-400" onClick={onClose}>
              Cancel
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default PinModal;
