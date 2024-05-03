"use client";
import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "react-toastify";

type Props = {};

export type Transactions = {
  name: string;
  id: string;
  amount: number;
  status: string;
  email: string;
  service: string;
  description: string;
  bef: string;
  aft: string;
  created_at: string;
};

function downloadAsPDF(action: Transactions) {
  toast.success("downloaded");
  // var doc = new jsPDF();
  // doc.text(String(20), 20, `ID: ${String(action.id)}`);
  // doc.text(String(20), 30, `Name: ${action.name}`);
  // doc.text(String(20), 40, `Description: ${action.description}`);
  // doc.text(String(20), 50, `Amount: ₦${Number(action.amount).toFixed(2)}`);
  // doc.text(
  //   20,
  //   60,
  //   `Date: ${format(new Date(action.created_at), "MMM dd, yyyy HH:mm:ss")}`
  // );
  // doc.save("transaction_details.pdf");
}

function downloadAsImage(action: Transactions) {
  toast.success("downloaded");
  // html2canvas(document.querySelector(".transaction-details")).then((canvas) => {

  //   var imgData = canvas.toDataURL("image/png");
  //   var a = document.createElement("a");
  //   a.href = imgData;
  //   a.download = "transaction_details.png";
  //   a.click();
  // });
}

export const allTrnasactionscolumns: ColumnDef<Transactions>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "name",
    header: "Service",
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "amount",
    header: () => <div className="">Amount</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      const formatted = new Intl.NumberFormat("en-Us", {
        style: "currency",
        currency: "NGN",
      }).format(amount);

      return <div className="">₦{formatted?.slice(3)}</div>;
    },
  },
  {
    accessorKey: "i_wallet",
    header: "B.bef",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("i_wallet"));
      const formatted = new Intl.NumberFormat("en-Us", {
        style: "currency",
        currency: "NGN",
      }).format(amount);

      return <div className="">₦{formatted?.slice(3)}</div>;
    },
  },
  {
    accessorKey: "f_wallet",
    header: "B.aft",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("f_wallet"));
      const formatted = new Intl.NumberFormat("en-Us", {
        style: "currency",
        currency: "NGN",
      }).format(amount);

      return <div className="">₦{formatted?.slice(3)}</div>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status: string = row.getValue("status");
      return (
        <div
          className={`bg-white shadow px-4 py-2 rounded-md ${
            status == "pending"
              ? "text-orange-500"
              : status == "reversed"
              ? "text-red-500"
              : status == "delivered"
              ? " text-green-600 capitalize font-semibold"
              : "text-green-400"
          }`}
        >
          {status}
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: " Date/Time",
    cell: ({ row }) => {
      const date: string = row.getValue("created_at");
      return <div>{format(new Date(date), "MMM dd, yyyy HH:mm:ss")} </div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const action = row.original;
      console.log(action, "act");
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">View</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <div className="grid gap-4 py-4">
              <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
                <h2 className=" block text-base font-medium text-[#163e63]">
                  ID:{" "}
                </h2>
                <span className="text-sm">{action?.id}</span>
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
                <span className="text-sm">
                  ₦{Number(action?.amount).toFixed(2)}
                </span>
              </div>
              <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
                <h2 className="block text-base font-medium text-[#163e63]">
                  Date:{" "}
                </h2>
                <span className="text-sm">
                  {format(
                    new Date(action?.created_at),
                    "MMM dd, yyyy HH:mm:ss"
                  )}{" "}
                </span>
              </div>
            </div>

            <DialogFooter className="flex items-center gap-5">
              <Button
                className="bg-[#163e63]"
                onClick={() => downloadAsPDF(action)}
              >
                Download as (PDF)
              </Button>
              <Button
                className="hover:bg-[#163e63]"
                onClick={() => downloadAsImage(action)}
              >
                Download as (Image)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    },
  },
];

export const cGWalletTrnasactionscolumns: ColumnDef<Transactions>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "name",
    header: "Service",
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "amount",
    header: () => <div className="">Amount</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      return <div className="">{amount}GB</div>;
    },
  },
  {
    accessorKey: "i_wallet",
    header: "B.bef",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("i_wallet"));
      return <div className="">{amount}GB</div>;
    },
  },
  {
    accessorKey: "f_wallet",
    header: "B.aft",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("f_wallet"));
      return <div className="">{amount}GB</div>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status: string = row.getValue("status");
      return (
        <div
          className={`bg-white shadow px-4 py-2 rounded-md ${
            status == "pending"
              ? "text-orange-500"
              : status == "reversed"
              ? "text-red-500"
              : status == "delivered"
              ? " text-green-600 capitalize font-semibold"
              : "text-green-400"
          }`}
        >
          {status}
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: " Date/Time",
    cell: ({ row }) => {
      const date: string = row.getValue("created_at");
      return <div>{format(new Date(date), "MMM dd, yyyy HH:mm:ss")} </div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const action = row.original;
      console.log(action, "act");

      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">View</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <div className="grid gap-4 py-4">
              <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
                <h2 className=" block text-base font-medium text-[#163e63]">
                  ID:{" "}
                </h2>
                <span className="text-sm">{action?.id}</span>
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
                <span className="text-sm">
                  ₦{Number(action?.amount).toFixed(2)}
                </span>
              </div>
              <div className="w-full flex items-center justify-between leading-6 border-b border-b-gray-500  py-3 px-2">
                <h2 className="block text-base font-medium text-[#163e63]">
                  Date:{" "}
                </h2>
                <span className="text-sm">
                  {format(
                    new Date(action?.created_at),
                    "MMM dd, yyyy HH:mm:ss"
                  )}{" "}
                </span>
              </div>
            </div>

            <DialogFooter className="flex items-center gap-5">
              <Button className="bg-[#163e63]">Download as (PDF)</Button>
              <Button className="hover:bg-[#163e63]">
                Download as (Image)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    },
  },
];
