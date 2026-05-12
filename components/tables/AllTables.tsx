"use client";
import React, { useEffect, useState } from "react";
import { Input } from "../ui/input";
import { Dialog } from "../ui/dialog";
import { Receipt } from "../Transactions/Receipt";
import { Transactions } from "@/types/transaction";
import { formatAmount } from "@/utils/formatNumber";
import Image from "next/image";
import nodata from "@/images/empty.png";
import { format } from "date-fns";
import DynamicDateRangePicker from "../Form/DynamicDateRangePicker";
import {
  Search,
  Receipt as ReceiptIcon,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from "lucide-react";

type Props = {
  setDate: any;
  startDate: any;
  endDate: any;
  date: any;
  data: any;
  noCashback?: boolean;
  receipt?: string;
};

const statusConfig: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  delivered: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
    dot: "bg-emerald-500",
  },
  success: {
    label: "Success",
    className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
    dot: "bg-emerald-500",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70",
    dot: "bg-amber-400",
  },
  reversed: {
    label: "Reversed",
    className: "bg-red-50 text-red-700 ring-1 ring-red-200/70",
    dot: "bg-red-500",
  },
};

const StatusBadge = ({ status }: { status: string }) => {
  const key = status?.toLowerCase();
  const config = statusConfig[key] ?? {
    label: status,
    className: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
    dot: "bg-slate-400",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${config.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} />
      {config.label}
    </span>
  );
};

const TablePagination = ({
  totalItems,
  pageSize,
  currentPage,
  onPageChange,
}: {
  totalItems: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}) => {
  const totalPages = Math.ceil(totalItems / pageSize);
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPages = (): (number | "...")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const result: (number | "...")[] = [1];
    if (currentPage > 3) result.push("...");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      result.push(i);
    }
    if (currentPage < totalPages - 2) result.push("...");
    result.push(totalPages);
    return result;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
      <p className="text-xs text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">{startItem}</span>–
        <span className="font-semibold text-slate-700">{endItem}</span> of{" "}
        <span className="font-semibold text-slate-700">{totalItems}</span>{" "}
        transactions
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150"
        >
          <ChevronLeft size={14} />
        </button>
        {getPages().map((page, i) =>
          page === "..." ? (
            <span
              key={`ellipsis-${i}`}
              className="w-8 h-8 flex items-center justify-center text-slate-400 text-xs"
            >
              ···
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page as number)}
              className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-all duration-150 ${
                currentPage === page
                  ? "bg-[#164e63] text-white shadow-sm"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              {page}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

export const AllTables = ({
  setDate: _setDate,
  startDate: _startDate,
  endDate: _endDate,
  data,
  noCashback,
  receipt,
  date: _date,
}: Props) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [filteredTrans, setFilteredTrans] = useState<Transactions[]>([]);
  const [selectedTrans, setSelectedTrans] = useState<Transactions | null>(null);
  const [open, setOpen] = useState(false);

  const handleRowClick = (transaction: Transactions) => {
    setSelectedTrans(transaction);
    setOpen(true);
  };

  useEffect(() => {
    setFilteredTrans(data);
  }, [data]);

  useEffect(() => {
    const results = data?.filter(
      (trans: any) =>
        trans?.description?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
        trans?.amount?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
        trans?.status?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
        trans?.ref?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
        trans?.name?.toLowerCase()?.includes(searchTerm.toLowerCase())
    );
    setFilteredTrans(results);
    setCurrentPage(1);
  }, [searchTerm, data]);

  const pageSize = 10;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedTransaction = filteredTrans?.slice(
    startIndex,
    startIndex + pageSize
  );

  return (
    <div className="mt-5" id={receipt}>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div className="relative w-full sm:max-w-[280px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <Input
            placeholder="Search service, amount, status…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9 text-sm bg-white border-slate-200 rounded-lg shadow-none focus-visible:ring-[#164e63]/30 focus-visible:border-[#164e63]/50 placeholder:text-slate-400"
          />
        </div>
        <DynamicDateRangePicker
          placeholder="Filter by date"
          onRangeSelect={() => {}}
        />
      </div>

      {filteredTrans?.length > 0 ? (
        <>
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            {/* Table header bar */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowUpDown size={14} className="text-[#164e63]" />
                <span className="text-sm font-semibold text-slate-700">
                  Transaction History
                </span>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#164e63]/10 text-[#164e63]">
                {filteredTrans?.length}{" "}
                {filteredTrans?.length === 1 ? "record" : "records"}
              </span>
            </div>

            {/* Scrollable table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      ID
                    </th>
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Service
                    </th>
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider min-w-[200px]">
                      Description
                    </th>
                    <th className="py-3 px-4 text-right text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Amount
                    </th>
                    <th className="py-3 px-4 text-right text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Bal. Before
                    </th>
                    <th className="py-3 px-4 text-right text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Bal. After
                    </th>
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Status
                    </th>
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Date & Time
                    </th>
                    <th className="py-3 px-4 text-center text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Receipt
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {paginatedTransaction?.map((userItem: any, key: number) => (
                    <tr
                      key={key}
                      onClick={() => handleRowClick(userItem)}
                      className="group bg-white hover:bg-slate-50/70 transition-colors duration-100 cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[11px] font-mono">
                          #{userItem?.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-slate-800 font-semibold text-[13px] capitalize whitespace-nowrap">
                          {userItem?.name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[220px]">
                        <span className="text-slate-500 text-[13px] line-clamp-2 leading-snug block">
                          {userItem?.description}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="text-slate-800 font-bold text-[13px] tabular-nums">
                          ₦{formatAmount(userItem?.amount)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="text-slate-500 text-[13px] tabular-nums">
                          ₦{formatAmount(userItem?.i_wallet)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="text-slate-500 text-[13px] tabular-nums">
                          ₦{formatAmount(userItem?.f_wallet)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={userItem?.status} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-slate-700 text-[13px] font-medium block">
                          {format(
                            new Date(userItem?.created_at),
                            "MMM dd, yyyy"
                          )}
                        </span>
                        <span className="text-slate-400 text-[11px] font-mono mt-0.5 block">
                          {format(new Date(userItem?.created_at), "HH:mm:ss")}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(userItem);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#164e63] bg-[#164e63]/8 hover:bg-[#164e63]/14 border border-[#164e63]/15 hover:border-[#164e63]/30 transition-all duration-150 cursor-pointer whitespace-nowrap"
                        >
                          <ReceiptIcon size={11} strokeWidth={2} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-5 py-4">
              <TablePagination
                totalItems={filteredTrans?.length}
                pageSize={pageSize}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
              />
            </div>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <Receipt action={selectedTrans} noCashback={noCashback} />
          </Dialog>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-5">
              <Image
                src={nodata}
                alt="No transactions"
                width={48}
                height={48}
                className="object-contain opacity-50"
              />
            </div>
            <p className="text-base font-semibold text-slate-700 mb-1.5">
              No transactions found
            </p>
            <p className="text-sm text-slate-400 max-w-[260px] leading-relaxed">
              Try adjusting your search term or date range filter to find what
              you&apos;re looking for.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
