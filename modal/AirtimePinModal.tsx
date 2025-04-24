"use client";

import { DialogContent } from "@/components/ui/dialog";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";
import Image from "next/image";
import { CheckIcon } from "@/icons/CheckIcon";
import { ClipboardCopy } from "lucide-react";
import { toast } from "sonner";

interface AirtimePin {
  network: string;
  pin: string;
  serial: string;
  amount: string;
  expiry: string;
  message: string;
  id: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  data: AirtimePin[];
  message: string;
  onPrint: () => void;
}

const getNetworkImage = (network: string) => {
  switch (network.toLowerCase()) {
    case "mtn":
      return mtnImage;
    case "glo":
      return gloImage;
    case "airtel":
      return airtelImage;
    case "9mobile":
      return mobileImage;
    default:
      return null;
  }
};

export function AirtimePinModal({
  open,
  onClose,
  data,
  message,
  onPrint,
}: Props) {
  if (!open) return null;

  return (
    <DialogContent className="w-[380px]">
      <div className="flex flex-col md:flex-row items-center gap-2 mb-4 text-green-600">
        <CheckIcon />
        <p className="text-sm font-medium">{message}</p>
      </div>

      <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
        {data?.map((item, i) => (
          <div
            key={i}
            className="border rounded-md p-4 shadow-sm text-sm relative"
          >
            <div className="flex justify-between items-center mb-2">
              <div>
                <p className="font-semibold text-base">PlanetF</p>
                <p className="text-gray-500">Lagos, Nigeria</p>
              </div>
              {getNetworkImage(item.network) && (
                <Image
                  src={getNetworkImage(item.network)!}
                  alt={`${item.network} logo`}
                  width={40}
                  height={40}
                />
              )}
            </div>
            <hr className="my-2" />

            <div className="space-y-1 leading-5">
              <p className="flex items-center justify-between">
                <span className="text-gray-600">Ref No:</span>{" "}
                <span className="font-medium">{item?.id}</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-gray-600">Amount:</span>{" "}
                <span className="font-medium">₦{item?.amount}</span>
              </p>
              <p className="flex items-center justify-between gap-2">
                <span className="text-gray-600">PIN:</span>
                <span className="font-bold tracking-wider text-lg flex items-center gap-2">
                  {item.pin}
                  <ClipboardCopy
                    className="w-4 h-4 text-gray-500 cursor-pointer hover:text-black"
                    onClick={() => {
                      navigator.clipboard.writeText(item.pin);
                    }}
                  />
                </span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-gray-600">Serial No:</span> {item.serial}
              </p>
              <p className="flex items-center justify-between">
                <span className="text-gray-600">Expiry Date:</span>{" "}
                {item.expiry}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2 mt-4">
        <button
          onClick={onPrint}
          className="bg-[#164e63] text-white px-4 py-2 rounded-md"
        >
          Print
        </button>
        <button
          onClick={onClose}
          className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md"
        >
          Close
        </button>
      </div>
    </DialogContent>
  );
}
