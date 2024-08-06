"use client";
import React, { useEffect, useState } from "react";
import { FiFileText } from "react-icons/fi";
import  { AllTables } from "../tables/AllTables";
import { ScreenLoader } from "../ScreenLoader";
import { getTransaction } from "@/query/getTransactions";
import { toast } from "react-toastify";
import { CSVLink } from "react-csv";
import { DataTable } from "../tables/CustomTable";
import { allTrnasactionscolumns } from "../tables/TableColumns";
import { getSuccessTransaction } from "@/query/getSuccessTransactions";
import { DateRange } from "react-day-picker";

type Props = {};

const SuccessfulTransactions = (props: Props) => {
  const [transactionData, setTransactionData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState(["", ""]);
  const [startDate, endDate] = dateRange;
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(2024, 0, 1),
    to: new Date(Date.now()),
  });

  useEffect(() => {
    const fetchTransactionData = async () => {
      setIsLoading(true);
      try {
        const dateFrom = date?.from
        ? new Date(date?.from).toISOString().split("T")[0]
        : "";
      const dateTo = date?.to
        ? new Date(date?.to).toISOString().split("T")[0]
        : "";

        const data = await getSuccessTransaction(`${dateFrom}`, `${dateTo}`);

        setTransactionData(data?.data);
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error);
        setIsLoading(false);
      }
    };
    fetchTransactionData();
  }, [date?.from, date?.to, endDate, startDate]);

  console.log(transactionData, "sftft");
  

  if (isLoading) {
    return <ScreenLoader />;
  }

  return (
    <section className=" py-5 px-5 my-10">
      <div>
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-0 sm:items-center justify-between">
          <h1 className="bg-[#164e63] w-fit text-white px-5 py-2 text-lg font-medium rounded-sm">
            SuccessfulTransactions
          </h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white shadow-sm transition duration-200 py-2 px-3 rounded-md cursor-pointer text-[#475569]">
              <FiFileText />
              <CSVLink
                data={transactionData}
                className=" font-medium whitespace-nowrap"
              >
                Export to Excel
              </CSVLink>
            </div>
            <div className="flex items-center gap-2 bg-white shadow-sm transition duration-200 py-2 px-3 rounded-md cursor-pointer text-[#475569]">
              <FiFileText />
              <CSVLink
                data={transactionData}
                className="font-medium whitespace-nowrap"
              >
                Export to PDF
              </CSVLink>
            </div>
          </div>
        </div>
        <AllTables
          startDate={date?.from}
          endDate={date?.to}
          setDate={setDate}
          date={date}
          data={transactionData}
        />
        {/* <DataTable
          columns={allTrnasactionscolumns}
          data={transactionData}
          setDateRange={setDateRange}
          startDate={startDate}
          endDate={endDate}
        /> */}
      </div>
    </section>
  );
};

export default SuccessfulTransactions;
