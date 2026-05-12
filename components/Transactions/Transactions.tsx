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
    <section className="pb-10">
      <div>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-1">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Transactions</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              View and export your full transaction history
            </p>
          </div>
          <div className="flex items-center gap-2">
            <CSVLink
              data={transactionData}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all duration-150 whitespace-nowrap"
            >
              <FiFileText size={14} />
              Export CSV
            </CSVLink>
            <button
              onClick={downloadAsPDF}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-[#164e63] text-white hover:bg-[#0f3d4f] shadow-sm transition-all duration-150 whitespace-nowrap cursor-pointer"
            >
              <FiFileText size={14} />
              {isPdfLoading ? <Spinner /> : "Export PDF"}
            </button>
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
