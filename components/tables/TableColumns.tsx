"use client";
import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {};

export type Transactions = {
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
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {/* <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(action.id)}
            >
              Copy payment ID
            </DropdownMenuItem> */}
            <DropdownMenuItem className="text-[#163e63] text-base font-semibold cursor-pointer">
              View
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {/* <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(action.id)}
            >
              Copy payment ID
            </DropdownMenuItem> */}
            <DropdownMenuItem className="text-[#163e63] text-base font-semibold cursor-pointer">
              View
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
