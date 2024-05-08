/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { IoWalletOutline } from "react-icons/io5";
import CustomCard from "@/components/CustomCard";
import { useModal } from "@/context/useModal";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { fetchDailyReprt } from "@/mutation/fetchDailyReport";
import Report from "@/components/reports/Report";
import { toast } from "react-toastify";
import { ReportData } from "@/types/transaction";
import { fetchMontlyReprt } from "@/mutation/fetchMontlyReport";
import { fetchYearlyReport } from "@/mutation/fetchYearlyReport";
import { FaRegCalendarAlt } from "react-icons/fa";

type Props = {};

type DateFormat = {
  month?: "numeric" | "2-digit" | "long" | "short" | "narrow";
  day?: "numeric" | "2-digit";
  year?: "numeric" | "2-digit";
};

const SalesReport = (props: Props) => {
  const [selectedTab, setSelectedTab] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { openModal, closeModal, isOpen } = useModal();
  const [loading, setLoading] = useState(false);
  const [dailyReport, setDailyReport] = useState<ReportData | null>(null);
  const [montlyReport, setMontlyReport] = useState<ReportData | null>(null);
  const [yearlyReport, setYearlyReport] = useState<ReportData | null>(null);

  const handleTabClick = (tab: string) => {
    setSelectedTab(tab);
    openModal();
  };

  const handleDateChange = async (date: Date) => {
    setSelectedDate(date);
    setLoading(true);

    try {
      switch (selectedTab) {
        case "daily":
          const response = await fetchDailyReprt({ date: date.toISOString() });
          console.log(response, "Response from fetchDailyReprt");
          setDailyReport(response?.data?.data || null);
          setLoading(false);
          break;

        case "monthly":
          const montlyResponse = await fetchMontlyReprt({
            date: date.toISOString(),
          });
          setMontlyReport(montlyResponse?.data?.data || null);
          setLoading(false);
          break;

        case "yearly":
          const yearlyResponse = await fetchYearlyReport({
            date: date.toISOString(),
          });
          setYearlyReport(yearlyResponse?.data?.data || null);
          setLoading(false);
          break;
        default:
          break;
      }
    } catch (error: any) {
      console.error("Error fetching report data:", error);
      toast.error(error?.message);
      setLoading(false);
    }
  };

  const formatDate = (date: Date, format: DateFormat) => {
    return date.toLocaleDateString("en-US", { ...format });
  };

  const renderReport = () => {
    switch (selectedTab) {
      case "daily":
        return (
          <div className="w-full lg:w-[40%] shadow-lg py-8 px-5 rounded-xl my-5 bg-[#2d5f72] text-white  cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between">
            <label htmlFor="dailyDate" className="text-white">
              Select Date:
            </label>
            <DatePicker
              id="dailyDate"
              selected={selectedDate}
              onChange={(date) => handleDateChange(date as Date)}
              dateFormat="yyyy-MM-dd"
              className="px-5 py-2 text-white bg-[#2d5f72] cursor-pointer outline-none border w-full"
            />
          </div>
        );
      case "monthly":
        return (
          <div className="w-full lg:w-[50%] shadow-lg py-8 px-5 rounded-xl my-5 bg-[#2d5f72] text-white  cursor-pointer flex items-center justify-between">
            <label htmlFor="monthlyDate" className="text-white">
              Select Month and Year:
            </label>
            <DatePicker
              id="monthlyDate"
              selected={selectedDate}
              onChange={(date) => handleDateChange(date as Date)}
              showMonthYearPicker
              dateFormat="MM/yyyy"
              className="px-5 py-2 text-white bg-[#2d5f72] cursor-pointer outline-none border"
            />
          </div>
        );
      case "yearly":
        return (
          <div className="w-full lg:w-[40%] shadow-lg py-8 px-5 rounded-xl my-5 bg-[#2d5f72] text-white  cursor-pointer flex items-center justify-between">
            <label htmlFor="yearlyDate" className="text-white">
              Select Year:
            </label>
            <DatePicker
              id="yearlyDate"
              selected={selectedDate}
              onChange={(date) => handleDateChange(date as Date)}
              showYearPicker
              dateFormat="yyyy"
              className="px-5 py-2 text-white bg-[#2d5f72] cursor-pointer outline-none border"
            />
          </div>
        );
      default:
        return null;
    }
  };

  const fetchInitialData = async (tab: string) => {
    setLoading(true);
    try {
      // Fetch initial data based on the selected tab
      switch (tab) {
        case "daily":
          const dailyResponse = await fetchDailyReprt({
            date: selectedDate.toISOString(),
          });
          setDailyReport(dailyResponse?.data?.data || null);
          break;

        case "monthly":
          const montlyResponse = await fetchMontlyReprt({
            date: selectedDate.toISOString(),
          });
          setMontlyReport(montlyResponse?.data?.data || null);
          break;

        case "yearly":
          const yearlyResponse = await fetchYearlyReport({
            date: selectedDate.toISOString(),
          });
          setYearlyReport(yearlyResponse?.data?.data || null);
          break;
        default:
          break;
      }
    } catch (error: any) {
      console.error("Error fetching initial data:", error);
      toast.error(error?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData(selectedTab);
  }, [selectedTab]);

  return (
    <main className="w-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-[#1e293b]">Sales Report</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <CustomCard className="" onClick={() => handleTabClick("daily")}>
          <div className="flex items-center justify-between">
            <div>
              <FaRegCalendarAlt size={30} />
            </div>
            <div>
              <h4 className="text-3xl font-bold text-right">
                {formatDate(selectedDate, {
                  month: "2-digit",
                  day: "2-digit",
                  year: "numeric",
                })}
              </h4>
              <p className="text-base font-semibold capitalize text-right">
                Today&apos;s Transactions
              </p>
            </div>
          </div>
        </CustomCard>
        <CustomCard className="" onClick={() => handleTabClick("monthly")}>
          <div className="flex items-center justify-between">
            <div>
              <FaRegCalendarAlt size={30} />
            </div>
            <div>
              <h4 className="text-3xl font-bold text-right">
                {formatDate(selectedDate, { month: "long", year: "numeric" })}
              </h4>
              <p className="text-base font-semibold capitalize text-right">
                Monthly Transactions
              </p>
            </div>
          </div>
        </CustomCard>
        <CustomCard className="" onClick={() => handleTabClick("yearly")}>
          <div className="flex items-center justify-between">
            <div>
              <FaRegCalendarAlt size={30} />
            </div>
            <div>
              <h4 className="text-3xl font-bold text-right">
                {formatDate(selectedDate, { year: "numeric" })}
              </h4>
              <p className="text-base font-semibold capitalize text-right">
                Yearly Transactions
              </p>
            </div>
          </div>
        </CustomCard>
      </div>

      {renderReport()}

      {selectedTab === "daily" && (
        <div className="my-20">
          <Report report={dailyReport} loading={loading} />
        </div>
      )}

      {selectedTab === "monthly" && (
        <div className="my-20">
          <Report report={montlyReport} loading={loading} />
        </div>
      )}

      {selectedTab === "yearly" && (
        <div className="my-20">
          <Report report={yearlyReport} loading={loading} />
        </div>
      )}
    </main>
  );
};

export default SalesReport;
