"use client";
/* eslint-disable react-hooks/rules-of-hooks */

import { useUser } from "@/hooks/auth/useUser";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";
import { useRouter } from "next/navigation";
import CustomButton from "@/components/Form/CustomButton";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { useAirtimePinStore } from "@/store/useAirtimeStore";
import { Copy } from "lucide-react";
import { toast } from "sonner";

type Props = {};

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

const Success = (props: Props) => {
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const { data: user } = useUser();
  const { response, clearResponse } = useAirtimePinStore();

  const [loading, setLoading] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    if (!response) {
      router.replace("/user/buy-airtimepin");
    }
  }, [response, router]);

  if (!response) return null;

  useEffect(() => {
    const images = Array.from(document.images);
    if (images.length === 0) {
      setImagesLoaded(true);
      return;
    }

    let loadedCount = 0;
    images.forEach((img) => {
      if (img.complete) {
        loadedCount++;
      } else {
        img.addEventListener("load", () => {
          loadedCount++;
          if (loadedCount === images.length) {
            setImagesLoaded(true);
          }
        });
      }
    });

    if (loadedCount === images.length) {
      setImagesLoaded(true);
    }
  }, []);

  const onPrint = async () => {
    if (!printRef.current || !imagesLoaded) return;

    setLoading(true);
    try {
      const canvas = await html2canvas(printRef.current, { scale: 3 });
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let position = 0;

      if (imgHeight > pageHeight) {
        while (position < imgHeight) {
          pdf.addImage(imgData, "PNG", 0, -position, imgWidth, imgHeight);
          position += pageHeight;
          if (position < imgHeight) pdf.addPage();
        }
      } else {
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      }

      pdf.save("purchase-summary.pdf");
    } catch (error) {
      console.error("PDF generation failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full h-full">
      <div className="flex flex-col items-center justify-center  bg-gray-100">
        <h1 className="mt-2 text-xl font-semibold text-center text-gray-500">
          Thank you {user?.user?.full_name} for using our service!
        </h1>
        <p className="mt-4 text-lg text-gray-700">
          Your purchase is ready, print or save it.
        </p>
      </div>
      <div>
        <div
          ref={printRef}
          className=" mt-10  grid md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-6"
        >
          {response?.data?.map((item: any, i: number) => (
            <div
              key={i}
              className=" bg-white border rounded-md px-6 py-4 shadow-sm text-sm "
            >
              <div className="flex justify-between items-center mb-2">
                <div>
                  <p className="font-semibold text-base">PlanetF</p>
                  <p className="text-gray-500">Lagos, Nigeria</p>
                </div>
                {getNetworkImage(item?.network) && (
                  <Image
                    src={getNetworkImage(item?.network)!}
                    alt={`${item?.network} logo`}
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
                    <Copy
                      className="w-4 h-4 text-gray-500 cursor-pointer hover:text-black"
                      onClick={() => {
                        navigator.clipboard.writeText(item?.pin);
                        toast.success("PIN copied to clipboard!");
                      }}
                    />
                  </span>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-gray-600">Serial No:</span>{" "}
                  {item?.serial}
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-gray-600">Expiry Date:</span>{" "}
                  {item?.expiry}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="lg:w-1/3 flex justify-center gap-2 mt-10">
          <CustomButton
            onClick={onPrint}
            className="bg-[#164e63] text-white w-fit"
            disabled={loading}
          >
            {loading ? "Generating PDF..." : "Print"}
          </CustomButton>
          <CustomButton
            onClick={() => {
              clearResponse();
              router.push("/user/products");
            }}
            className="bg-transparent border border-[#494949] !text-gray-700 px-4 py-2 rounded-md w-fit"
          >
            Go Home
          </CustomButton>
        </div>
      </div>
    </main>
  );
};

export default Success;
