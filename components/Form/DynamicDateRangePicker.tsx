import React, { useState, useRef, useEffect } from "react";
import {
  format,
  parse,
  setYear,
  setMonth,
  setDate,
  isAfter,
  isBefore,
} from "date-fns";
import { FiChevronDown } from "react-icons/fi";
import CustomButton from "./button/CustomButton";

interface DateRangePickerProps {
  onRangeSelect: (start: string | null, end: string | null) => void;
  placeholder: string;
}

const DynamicDateRangePicker: React.FC<DateRangePickerProps> = ({
  onRangeSelect,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [currentDate, setCurrentDate] = useState("");
  const [endDate, setEndDate] = useState<Date>(new Date());
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    // Ensure end date is not before start date
    if (isBefore(endDate, startDate)) {
      setEndDate(startDate);
    }
  }, [startDate, endDate]);

  const years = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - 6 + i
  );
  const months = Array.from({ length: 12 }, (_, i) => i);
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  const handleYearChange = (isStart: boolean, year: number) => {
    const newDate = setYear(isStart ? startDate : endDate, year);
    if (isStart) {
      setStartDate(newDate);
      if (isBefore(endDate, newDate)) {
        setEndDate(newDate);
      }
    } else {
      if (isAfter(newDate, startDate)) {
        setEndDate(newDate);
      }
    }
  };

  const handleMonthChange = (isStart: boolean, month: number) => {
    const newDate = setMonth(isStart ? startDate : endDate, month);
    if (isStart) {
      setStartDate(newDate);
      if (isBefore(endDate, newDate)) {
        setEndDate(newDate);
      }
    } else {
      if (isAfter(newDate, startDate)) {
        setEndDate(newDate);
      }
    }
  };

  const handleDayChange = (isStart: boolean, day: number) => {
    const newDate = setDate(isStart ? startDate : endDate, day);
    if (isStart) {
      setStartDate(newDate);
      if (isBefore(endDate, newDate)) {
        setEndDate(newDate);
      }
    } else {
      if (isAfter(newDate, startDate)) {
        setEndDate(newDate);
      }
    }
  };

  const handleApply = () => {
    const formattedStartDate = format(startDate, "yyyy-MM-dd");
    const formattedEndDate = format(endDate, "yyyy-MM-dd");
    onRangeSelect(formattedStartDate, formattedEndDate);
    setCurrentDate(`${formattedStartDate}-${formattedEndDate}`);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  const renderDatePicker = (isStart: boolean) => {
    const currentDate = isStart ? startDate : endDate;
    return (
      <div className="flex space-x-2 mb-4">
        <select
          value={currentDate.getFullYear()}
          onChange={(e) => handleYearChange(isStart, parseInt(e.target.value))}
          className="border rounded px-2 py-1 bg-white"
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <select
          value={currentDate.getMonth()}
          onChange={(e) => handleMonthChange(isStart, parseInt(e.target.value))}
          className="border rounded px-2 py-1 bg-white"
        >
          {months.map((month) => (
            <option key={month} value={month}>
              {format(new Date(2000, month, 1), "MMM")}
            </option>
          ))}
        </select>
        <select
          value={currentDate.getDate()}
          onChange={(e) => handleDayChange(isStart, parseInt(e.target.value))}
          className="border rounded px-2 py-1 bg-white"
        >
          {days.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <CustomButton
        variant="primary"
        className="w-[17rem] justify-start"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-sm ">
          {" "}
          {placeholder} : <span className="font-extrabold">{currentDate}</span>
        </span>{" "}
        <FiChevronDown className="ml-auto" />
      </CustomButton>
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-fit bg-white shadow-lg rounded-lg p-4 z-10">
          <div className="mb-4">
            <h3 className="font-semibold mb-1 text-sm">Start Date</h3>
            {renderDatePicker(true)}
          </div>
          <div className="mb-4">
            <h3 className="font-semibold mb-1 text-sm">End Date</h3>
            {renderDatePicker(false)}
          </div>
          <div className=" flex justify-end space-x-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 transition-all ease-linear duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-3 py-1 bg-primary text-white rounded hover:bg-primary/50 transition-all ease-linear duration-200"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DynamicDateRangePicker;
