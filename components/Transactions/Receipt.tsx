import React from "react";
import { DialogContent, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { format } from "date-fns";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

type Props = {
  action: any;
};

export const Receipt = ({ action }: Props) => {
  const downloadAsPDF = async () => {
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
    } else {
      console.error("Element with id 'receipt' not found.");
    }
  };

  const downloadAsImage = () => {
    const element = document.getElementById("receipt");
    if (element) {
      html2canvas(element).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = imgData;
        link.download = "receipt.png";
        link.click();
      });
    } else {
      console.error("Element with id 'receipt' not found.");
    }
  };

  return (
    <DialogContent className="sm:max-w-[600px]">
      <div id="receipt" className="grid gap-4 py-4">
        <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
          <h2 className=" block text-base font-medium text-[#163e63]">
            Reference:{" "}
          </h2>
          <span className="text-sm">{action?.id}</span>
        </div>
        <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
          <h2 className=" block text-base font-medium text-[#163e63]">
            Status:{" "}
          </h2>
          <span
            className={`text-sm capitalize ${
              action?.status === "delivered"
                ? "text-green-600"
                : action.status === "reversed"
                ? "text-red-500"
                : action.status === "successful"
                ? "text-green-400"
                : "text-orange-500"
            }`}
          >
            {action?.status}
          </span>
        </div>
        <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
          <h2 className=" block text-base font-medium text-[#163e63]">
            Name:{" "}
          </h2>
          <span className="text-sm">{action?.name}</span>
        </div>
        <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
          <h2 className=" block text-base font-medium text-[#163e63]">
            Description:{" "}
          </h2>
          <span className="text-sm">{action?.description}</span>
        </div>
        <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
          <h2 className=" block text-base font-medium text-[#163e63]">
            Amount:{" "}
          </h2>
          <span className="text-sm">₦{Number(action?.amount).toFixed(2)}</span>
        </div>
        <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
          <h2 className="block text-base font-medium text-[#163e63]">Date: </h2>
          <span className="text-sm">
            {format(new Date(action?.created_at), "MMM dd, yyyy HH:mm:ss")}{" "}
          </span>
        </div>
      </div>

      <DialogFooter className="flex items-center gap-5">
        <Button onClick={downloadAsPDF} className="bg-[#163e63]">
          Download as PDF
        </Button>
        <Button onClick={downloadAsImage} className="hover:bg-[#163e63]">
          Download as Image
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
