"use client";
import React, { useEffect, useState } from "react";
import { DialogContent, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { format } from "date-fns";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Switch } from "../ui/switch";
import { formatAmount } from "@/utils/formatNumber";
import axios from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import { Spinner } from "../Spinner";
import { toast } from "react-toastify";
import { CopyToClipboard } from "react-copy-to-clipboard";
import Swal from "sweetalert2";
import { CopyIcon } from "@/icons/ReferIcons";

type Props = {
  action: any;
  noCashback?: boolean;
};

export const Receipt = ({ action, noCashback }: Props) => {
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const [isProductSwitchOn, setIsProductSwitchOn] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [support, setSupport] = useState({ email: "" });

  useEffect(() => {
    const fetchSuport = async () => {
      const response = await axios.get(`${BASE_URL}/support`);

      if (response?.data?.success === 1) {
        setSupport(response?.data?.data);
      } else {
        throw new Error(response?.data?.message);
      }
    };
    fetchSuport();
  }, []);

  const downloadAsPDF = async () => {
    setIsPdfLoading(true);
    const doc = new jsPDF();
    const element = document.getElementById("receipt");
    if (element) {
      const imgData = await html2canvas(element).then((canvas) => {
        const imgWidth = 210;
        const pageHeight = 295;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        doc.addImage(
          canvas.toDataURL("image/png"),
          "PNG",
          0,
          0,
          imgWidth,
          imgHeight
        );
        return imgHeight;
      });
      doc.save("receipt.pdf");
      toast.success("downloaded successfully");
      setIsPdfLoading(false);
    } else {
      toast.error("Element with id 'receipt' not found.");
      setIsPdfLoading(false);
    }
  };

  const downloadAsImage = () => {
    setIsImageLoading(true);
    const element = document.getElementById("receipt");
    if (element) {
      html2canvas(element).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = imgData;
        link.download = "receipt.png";
        link.click();
        toast.success("downloaded successfully");
      });
      setIsImageLoading(false);
    } else {
      toast.error("Element with id 'receipt' not found.");
      setIsImageLoading(false);
    }
  };

  const toggleSwitch = () => {
    setIsSwitchOn((prev) => !prev);
  };

  const toggleProductSwitch = () => {
    setIsProductSwitchOn((prev) => !prev);
  };

  const serverResponse = action?.server_response
    ? JSON.parse(action.server_response)
    : null;

  console.log(serverResponse, "serverResponse");

  const epins = serverResponse?.data?.epins || [];

  return (
    <DialogContent className=" sm:max-w-[600px] overflow-y-scroll h-[90vh] scrol my-auto bg-[#f7f7f7] ">
      <div id="receipt" className="grid gap-4 py-4 rounded-[10px] ">
        <div className="bg-[#163e63] flex items-center justify-center py-5 text-white">
          <h1 className="font-medium text-base">Receipt</h1>
        </div>
        <div className="bg-[#fdfdfd] rounded-[10px] w-full flex items-center justify-center py-4">
          {action?.status === "successful" && (
            <span className="text-green-400 text-xs">
              Your Transaction was successful
            </span>
          )}
          {action?.status === "delivered" && (
            <span className="text-green-600 text-xs">
              Your Transaction has been Delivered
            </span>
          )}
          {action?.status === "reversed" && (
            <span className="text-red-500 text-xs">
              Your Transaction has been Reversed
            </span>
          )}
          {action?.status === "pending" && (
            <span className="text-orange-500 text-xs">
              Your Transaction is Still pending
            </span>
          )}
        </div>

        <div className="bg-[rgb(253,253,253)] rounded-[10px] px-4">
          <CopyToClipboard
            text={`${action?.ref}`}
            onCopy={() =>
              Swal.fire({
                icon: "success",
                title: `${action?.ref} Copied!`,
                showConfirmButton: false,
                timer: 1500,
              })
            }
          >
            <div className="w-full flex items-center justify-between leading-6 py-3 px-2">
              <h2 className=" text-sm  text-[#7F7F7F]">Reference: </h2>
              <p className="max-w-[400px] text-right text-xs font-medium text-[#222] cursor-pointer flex items-center gap-2">
                {action?.ref} <CopyIcon />
              </p>
            </div>
          </CopyToClipboard>
          <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
            <h2 className=" block text-sm  text-[#7F7F7F]">Status: </h2>
            <span
              className={`text-xs max-w-[400px] text-right font-medium capitalize ${
                action?.status === "delivered"
                  ? "text-green-600"
                  : action?.status === "reversed"
                  ? "text-red-500"
                  : action?.status === "successful"
                  ? "text-green-400"
                  : "text-orange-500"
              }`}
            >
              {action?.status}
            </span>
          </div>
          <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
            <h2 className="  text-sm  text-[#7F7F7F]">Description:</h2>
            <span className="max-w-[400px] text-right text-xs font-medium text-[#222] ">
              {action?.description}
            </span>
          </div>
          {epins.length > 0 && (
            <div className="mt-2">
              {epins.map((item, index) => (
                <div
                  key={item.id}
                  className="border-b border-[#E5E5E5] py-3 last:border-none"
                >
                  {/* PIN */}
                  <CopyToClipboard
                    text={item?.pin}
                    onCopy={() =>
                      Swal.fire({
                        icon: "success",
                        title: `${item?.pin} Copied!`,
                        showConfirmButton: false,
                        timer: 1500,
                      })
                    }
                  >
                    <div className="w-full flex items-center justify-between cursor-pointer px-2">
                      <h2 className="text-sm text-[#7F7F7F]">
                        E-PIN {epins.length > 1 ? `(${index + 1})` : ""}:
                      </h2>
                      <span className="text-xs text-right font-bold text-[#222] flex items-center gap-2">
                        {item?.pin} <CopyIcon />
                      </span>
                    </div>
                  </CopyToClipboard>

                  {/* SERIAL */}
                  <div className="w-full flex items-center justify-between px-2 mt-2">
                    <h2 className="text-sm text-[#7F7F7F]">Serial:</h2>
                    <span className="text-xs text-right font-medium text-[#222]">
                      {item.serial}
                    </span>
                  </div>

                  {/* NETWORK */}
                  <div className="w-full flex items-center justify-between px-2 mt-2">
                    <h2 className="text-sm text-[#7F7F7F]">Network:</h2>
                    <span className="text-xs text-right font-medium text-[#222]">
                      {item.network}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {action?.token && (
            <CopyToClipboard
              text={`${action?.token}`}
              onCopy={() =>
                Swal.fire({
                  icon: "success",
                  title: `${action?.token} Copied!`,
                  showConfirmButton: false,
                  timer: 1500,
                })
              }
            >
              <div className="w-full flex items-center justify-between leading-6 py-3 px-2">
                <h2 className=" text-sm  text-[#7F7F7F]">Token: </h2>
                <span className="max-w-[400px] text-right text-xs font-medium text-[#222] cursor-pointer flex items-center gap-2">
                  {action?.token} <CopyIcon />
                </span>
              </div>
            </CopyToClipboard>
          )}
          <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
            <h2 className="block text-sm  text-[#7F7F7F]">Order date:</h2>
            {action?.created_at ? (
              <span className="text-xs max-w-[400px] text-right font-medium text-[#222]">
                {format(new Date(action.created_at), "MMM dd, yyyy HH:mm:ss")}
              </span>
            ) : (
              <span className="text-xs max-w-[400px] text-right font-medium text-[#222]">
                N/A
              </span>
            )}
          </div>
          {action?.serverlog?.payment_method && (
            <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
              <h2 className=" block text-sm  text-[#7F7F7F]">Paid with:</h2>
              <span className="text-xs max-w-[400px] text-right font-medium text-[#222]">
                {action?.serverlog?.payment_method}
              </span>
            </div>
          )}
          {!isProductSwitchOn && (
            <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
              <h2 className=" block text-sm  text-[#7F7F7F]">
                {action?.name === "Commission"
                  ? "Bonus Amount"
                  : "Product Amount"}
              </h2>
              <span className="text-xs max-w-[400px] text-right font-medium text-[#222]">
                {" "}
                {!isProductSwitchOn
                  ? `₦${formatAmount(action?.amount)}`
                  : "****"}{" "}
              </span>
            </div>
          )}
          {!isSwitchOn && action?.name !== "Commission" && (
            <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
              <h2 className=" block text-sm  text-[#7F7F7F]">Amount paid</h2>
              <span className="text-xs max-w-[400px] text-right font-medium text-[#F13535]">
                {!isSwitchOn ? `₦${formatAmount(action?.amount)}` : "****"}{" "}
              </span>
            </div>
          )}
          {action?.commission && (
            <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
              <h2 className=" block text-sm  text-[#7F7F7F]"> Cashback:</h2>
              <span className="text-xs max-w-[400px] text-right font-medium text-[#222]">
                ₦{formatAmount(action?.commission)}
              </span>
            </div>
          )}

          <div className="w-full flex items-center justify-between leading-6   py-3 px-2">
            <h2 className=" block text-sm  text-[#7F7F7F]">Vat:</h2>
            <span className="text-xs max-w-[400px] text-right font-medium text-[#222]">
              ₦{action?.vat ? formatAmount(action?.vat) : "00.00"}
            </span>
          </div>
        </div>
      </div>
      {action?.name !== "Commission" && (
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#7F7F7F]">Hide amount Paid</p>
            <Switch onClick={toggleSwitch} checked={isSwitchOn} />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#7F7F7F]">Hide Product amount</p>
            <Switch
              className=" "
              onClick={toggleProductSwitch}
              checked={isProductSwitchOn}
            />
          </div>
        </div>
      )}

      <DialogFooter className="grid gap-3 sm:grid-cols-3">
        <Button onClick={downloadAsPDF} className="bg-[#163e63]">
          {isPdfLoading ? <Spinner /> : "Download as PDF"}
        </Button>
        <Button onClick={downloadAsImage} className="hover:bg-[#163e63]">
          {isImageLoading ? <Spinner /> : "Download as Image"}
        </Button>

        <Button className="!bg-transparent text-[#222] border">
          <a href={`mailto:${support?.email}`}>Report</a>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
