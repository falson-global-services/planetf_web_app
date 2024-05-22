import React from "react";
import { ScreenLoader } from "../ScreenLoader";
import CustomCard from "../CustomCard";
import { IoWalletOutline } from "react-icons/io5";
import { ReportData } from "@/types/transaction";
import { FaRegCalendarAlt } from "react-icons/fa";
import { formatAmount } from "@/utils/formatNumber";

type Props = {
  loading: boolean;
  report: ReportData | null;
};

const Report = ({ report, loading }: Props) => {
  console.log(report);

  if (loading) {
    return <ScreenLoader />;
  }

  if (!report || Object.keys(report).length === 0) {
    return <p>No data available for the selected date.</p>;
  }

  const renderTableRows = () => {
    const rowsWithoutAmount = [];
    const rowsWithAmount = [];

    const modifiedKeys: { [key: string]: string } = {
      data_amount: "Data ",
      airtime_amount: "Airtime",
      tv_amount: "TV",
      electricity_amount: "Electricity",
    };

    for (const [key, value] of Object.entries(report)) {
      if (key !== "date") {
        const displayKey = key.endsWith("_amount")
          ? modifiedKeys[key as keyof typeof modifiedKeys] + " Amount"
          : key;
        const displayValue = key.endsWith("_amount")
          ? `₦${formatAmount(value)}`
          : value;

        if (key.endsWith("_amount")) {
          rowsWithAmount.push(
            <tr key={key} className="">
              <td className="p-2 border border-gray-300">{displayKey}</td>
              <td className="p-2 border border-gray-300">{displayValue}</td>
            </tr>
          );
        } else {
          rowsWithoutAmount.push(
            <tr key={key}>
              <td className="p-2 border border-gray-300 capitalize">{displayKey}</td>
              <td className="p-2 border border-gray-300">{displayValue}</td>
            </tr>
          );
        }
      }
    }

    return [rowsWithoutAmount, rowsWithAmount];
  };

  const [rowsWithoutAmount, rowsWithAmount] = renderTableRows();

  return (
    <div className="p-4">
      <div className="bg-[#2d5f72] text-white shadow-lg py-8 px-5">
        <div className="flex items-center justify-between">
          <div>
            <FaRegCalendarAlt size={30} />
          </div>
          <div>
            <h4 className="text-3xl font-bold text-right">{report?.date}</h4>
          </div>
        </div>
      </div>

      <div className="w-full mt-10 flex flex-col sm:flex-row items-center gap-10">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-300">
              <th className="text-left p-2 border border-gray-500">Bills</th>
              <th className="text-left p-2 border border-gray-500">Value</th>
            </tr>
          </thead>
          <tbody>{rowsWithoutAmount}</tbody>
        </table>

        <table className="w-full table-auto ">
          <thead className="">
            <tr className="bg-gray-300">
              <th className="text-left p-2 border border-gray-500">Bills</th>
              <th className="text-left p-2 border border-gray-500">Amount</th>
            </tr>
          </thead>
          <tbody>{rowsWithAmount}</tbody>
        </table>
      </div>
    </div>
  );
};

export default Report;
