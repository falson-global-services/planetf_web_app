"use client";
import CustomButton from "@/components/Form/CustomButton";
import { ReadOnlyTextInput } from "@/components/Form/TextInput";
import { ScreenLoader } from "@/components/ScreenLoader";
import { Spinner } from "@/components/Spinner";
import { useToken } from "@/hooks/auth/useToken";
import { useUser } from "@/hooks/auth/useUser";
import { BASE_URL } from "@/utils/baseUrl";
import axios, { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { showAlert } from "@/hooks/showAlert";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {};

const AccountStatement = (props: Props) => {
  const { data: user, isPending: userPending } = useUser();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [format, setFormat] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useToken();

  const getFirstDayOfMonth = () => {
    const currentDate = new Date();
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );
    return firstDayOfMonth.toISOString().split("T")[0];
  };

  useEffect(() => {
    setFromDate(getFirstDayOfMonth());
    setToDate(new Date().toISOString().split("T")[0]);
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${BASE_URL}/account-statement`,
        {
          from: fromDate,
          to: toDate,
          format,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response?.data?.success === 1) {
        showAlert({
          icon: "success",
          title: "Success",
          text: response?.data?.message,
        });
        setIsLoading(false);
      } else {
        showAlert({
          icon: "error",
          title: "Error",
          text: response?.data?.message,
        });
        setIsLoading(false);

        throw new Error(response?.data?.message);
      }
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        setIsLoading(false);
        toast.error(error?.response?.data?.error?.message);
        throw new Error(error?.response?.data?.error?.message);
      } else if (error instanceof Error) {
        throw error;
      } else throw new Error("Error occurred while creating account");
    }
  };

  if (userPending) {
    return <ScreenLoader />;
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-10 rounded-md  md:w-8/12 bg-white  py-8 px-5"
      >
        <div className="w-full ">
          <ReadOnlyTextInput
            label="Emaill address:"
            placeholder=""
            value={`${user?.user?.email}`}
            color
          />
        </div>
        <div className="w-full">
          <label className="block mb-2 text-[#164e63]">Start Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border rounded p-2 w-full"
          />
        </div>
        <div className="w-full">
          <label className="block mb-2 text-[#164e63]">End Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border rounded p-2 w-full"
          />
        </div>
        <div className="w-full">
          <label className="block mb-2 text-[#164e63]">Format</label>
          <Select onValueChange={(value) => setFormat(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a Format" />
            </SelectTrigger>
            <SelectContent className="">
              <SelectGroup>
                {/* <SelectLabel>Fruits</SelectLabel> */}
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="excel">EXCEL</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <CustomButton
          type="submit"
          className="bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80 mt-10"
        >
          {isLoading ? <Spinner /> : "Submit"}
        </CustomButton>
      </form>
    </div>
  );
};

export default AccountStatement;
