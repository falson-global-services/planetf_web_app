"use client";
import React, { useEffect, useState } from "react";
import { FiFileText } from "react-icons/fi";
import { ScreenLoader } from "../ScreenLoader";
import { getTransaction } from "@/query/getTransactions";
import { toast } from "react-toastify";
import { CSVLink } from "react-csv";
import { DataTable } from "../tables/CustomTable";
import { allTrnasactionscolumns } from "../tables/TableColumns";
import { DateRange } from "react-day-picker";
import { AllTables } from "../tables/AllTables";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Spinner } from "../Spinner";
import { addDays, format } from "date-fns";

type Props = {};

const Transactions = (props: Props) => {
  const [transactionData, setTransactionData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState(["", ""]);
  const [startDate, endDate] = dateRange;
  const [isPdfLoading, setIsPdfLoading] = useState(false);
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

        const data = await getTransaction(`${dateFrom}`, `${dateTo}`);

        setTransactionData(data?.data);
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error);
        setIsLoading(false);
      }
    };
    fetchTransactionData();
  }, [date?.from, date?.to, endDate, startDate]);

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
      doc.save("transactions.pdf");
      toast.success("downloaded successfully");
      setIsPdfLoading(false);
    } else {
      toast.error("Element with id 'receipt' not found.");
      setIsPdfLoading(false);
    }
  };

  if (isLoading) {
    return <ScreenLoader />;
  }

  return (
    <section className=" px-5 ">
      <div>
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-0 sm:items-center justify-between">
          <h1 className="bg-[#164e63] w-fit text-white px-5 py-2 text-lg font-medium rounded-sm">
            Transactions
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
              <p
                onClick={downloadAsPDF}
                className="font-medium whitespace-nowrap"
              >
                {isPdfLoading ? <Spinner /> : "Export to PDF"}
              </p>
            </div>
          </div>
        </div>
        <AllTables
          startDate={date?.from}
          endDate={date?.to}
          setDate={setDate}
          date={date}
          data={transactionData}
          receipt="receipt"
        />
      </div>
    </section>
  );
};

export default Transactions;
