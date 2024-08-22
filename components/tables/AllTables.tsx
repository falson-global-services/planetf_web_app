import React, { useEffect, useState } from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Pagination } from "../Form/Pagination";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { Receipt } from "../Transactions/Receipt";
import { Transactions } from "@/types/transaction";
import { formatAmount } from "@/utils/formatNumber";
import nodata from "@/images/empty.png";
import Image from "next/image";
import { addDays, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import DynamicDateRangePicker from "../Form/DynamicDateRangePicker";

type Props = {
  setDate: any;
  startDate: any;
  endDate: any;
  date: any;
  data: any;
  noCashback?: boolean;
  receipt?: string;
};

export const AllTables = ({
  setDate,
  startDate,
  endDate,
  data,
  noCashback,
  receipt,
  date,
}: Props) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [filteredTrans, setFilteredTrans] = useState<Transactions[]>([]);

  console.log(data, "fdrahghgd");

  useEffect(() => {
    setFilteredTrans(data);
  }, [data]);

  useEffect(() => {
    const results = data?.filter(
      (trans: any) =>
        trans?.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trans?.amount?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trans?.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trans?.ref?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trans?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setFilteredTrans(results);
  }, [searchTerm, data]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const pageSize = 10;

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedTransaction = filteredTrans?.slice(
    startIndex,
    startIndex + pageSize
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRangeSelect = (start: Date, end: Date) => {
    console.log("Selected range:", start, end);
    setDate();
  };

  return (
    <div className="my-16" id={receipt}>
      <div className="flex flex-col gap-4 lg:flex-row items-center py-4 lg:justify-between w-full">
        <div className="flex items-center gap-3 w-full">
          <Label>Search:</Label>
          <Input
            placeholder="by service, description, amount,status, ref"
            value={searchTerm}
            onChange={handleSearch}
            className="max-w-sm"
          />
        </div>
        <div className="flex items-center gap-3 w-full  justify-end">
          <Label className=" whitespace-nowrap">Filter by:</Label>
          <DynamicDateRangePicker
            placeholder="Date"
            onRangeSelect={() => handleRangeSelect(date.from, date.to)}
          />
        </div>
        {/* <div className="flex items-center gap-3 w-full  justify-end">
          <Label className=" whitespace-nowrap">Filter by:</Label>
          <div className={cn("grid gap-2 ")}>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? (
                    endDate ? (
                      <>
                        {format(startDate, "LLL dd, y")} -{" "}
                        {format(endDate, "LLL dd, y")}
                      </>
                    ) : (
                      format(startDate, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={startDate}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>

         
        </div> */}
      </div>
      {filteredTrans?.length > 0 ? (
        <div>
          <div className="max-w-full overflow-x-auto no-scrollbar">
            <table className="w-full table-auto">
              <thead className="bg-[#164e63] ">
                <tr className=" text-left border-2 ">
                  <th className="min-w-[100px] py-4 px-4 text-white font-bold text-lg capitalize">
                    ID
                  </th>
                  <th className="min-w-[150px] py-4 px-4 text-white font-bold text-lg capitalize">
                    Service
                  </th>
                  <th className="min-w-[150px] py-4 px-4 text-white font-bold text-lg capitalize">
                    Description
                  </th>
                  <th className="min-w-[100px] py-4 px-4 text-white font-bold text-lg capitalize">
                    amount
                  </th>
                  <th className="min-w-[100px] py-4 px-4 text-white font-bold text-lg capitalize">
                    B.bef
                  </th>
                  <th className="min-w-[100px] py-4 px-4 text-white font-bold text-lg capitalize">
                    B.aft
                  </th>
                  <th className="min-w-[100px] py-4 px-4 text-white font-bold text-lg capitalize">
                    Status
                  </th>
                  <th className="min-w-[100px] py-4 px-4 text-white font-bold text-lg capitalize">
                    Date/Time
                  </th>
                  <th className="min-w-[120px] py-4 px-4 text-center text-white font-bold text-lg capitalize">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedTransaction?.map((userItem: any, key: number) => (
                  <tr key={key}>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <h5 className="text-[#163e63]">{userItem?.id}</h5>
                    </td>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <h5 className=" text-[#163e63] capitalize">
                        {userItem?.name}
                      </h5>
                    </td>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <h5 className="text-[#163e63]">
                        {userItem?.description}
                      </h5>
                    </td>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <p className="text-[#163e63]">
                        ₦{formatAmount(userItem?.amount)}
                      </p>
                    </td>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <p className="text-[#163e63]">
                        ₦{formatAmount(userItem?.i_wallet)}
                      </p>
                    </td>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <p className="text-[#163e63]">
                        ₦{formatAmount(userItem?.f_wallet)}
                      </p>
                    </td>
                    <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                      <div
                        className={`bg-white shadow px-4 py-2 rounded-md ${
                          userItem?.status == "pending"
                            ? "text-orange-500"
                            : userItem?.status == "reversed"
                            ? "text-red-500"
                            : userItem?.status == "delivered"
                            ? " text-green-600 capitalize font-semibold"
                            : "text-green-400"
                        }`}
                      >
                        {userItem?.status}
                      </div>
                    </td>
                    <td className="text-[#163e63]">
                      <div>
                        {format(
                          new Date(userItem?.created_at),
                          "MMM dd, yyyy HH:mm:ss"
                        )}{" "}
                      </div>
                    </td>

                    <td className="border-b border-[#eee] py-5 px-4 ">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline">View</Button>
                        </DialogTrigger>
                        <Receipt action={userItem} noCashback={noCashback} />
                      </Dialog>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            totalPages={Math.ceil(filteredTrans?.length / pageSize)}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        </div>
      ) : (
        <tr>
          <td
            className="px-6 py-4 text-[#163e63] text-xl font-semibold text-center "
            colSpan={8}
          >
            <div className="flex flex-col gap-5">
              <Image src={nodata} alt="" />
              <div className="flex flex-col gap-3">
                <p className="font-bold text-2xl uppercase">Nothing</p>
                <span className="text-sm">
                  Transaction History list is empty
                </span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </div>
  );
};
