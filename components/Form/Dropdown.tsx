import { DropDownArrow } from "@/icons/DropDownArrow";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { FieldError } from "react-hook-form";

interface DropDownProps {
  options: { key: string; label: string }[];
  currentValue?: string | undefined;
  onSelect: (value: string) => void;
  error?: string | FieldError | undefined;
  placeholder?: string;
  label?: string;
  buttonstyle?: string;
  optionsStyle?: string;
  searchable?: boolean;
  disabled?: boolean;
}

export const DropDown = ({
  options,
  currentValue,
  placeholder,
  onSelect,
  label,
  buttonstyle,
  error,
  searchable,
  disabled,
}: DropDownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedValue, setSelectedValue] = useState(
    currentValue
      ? options.filter((op) => op.key === currentValue)[0]?.label
      : ""
  );

  useEffect(() => {
    if (!currentValue) {
      setSelectedValue("");
      return;
    }

    const newLabel = options.find((op) => op.key === currentValue)?.label ?? "";
    setSelectedValue(newLabel);
  }, [currentValue, options]);

  const closeDropDown = () => {
    setIsOpen(false);
    setSearchTerm("");
  };

  const toggleDropDown = () => {
    setIsOpen((open) => !open);
  };

  const selectValue = ({ key, label }: { key: string; label: string }) => {
    onSelect(key);
    setSelectedValue(label);
    closeDropDown();
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    event.stopPropagation(); // Stop the blur event from bubbling up
  };

  const filteredOptions = searchTerm
    ? options?.filter((option) =>
        option?.label
          .toLocaleLowerCase()
          .includes(searchTerm?.toLocaleLowerCase())
      )
    : options;

  return (
    <button
      type="button"
      className="relative w-full flex flex-col"
      // onBlur={closeDropDown}
      disabled={disabled}
    >
      {label && <p className="w-full text-sm mb-3 text-start">{label}</p>}
      <div
        className={clsx({
          "flex items-center justify-between px-4": true,
          "w-full h-14 overflow-y-auto rounded-lg border border-gray-300 text-gray-500 text-sm bg-white":
            !buttonstyle,
          [buttonstyle || ""]: buttonstyle,
        })}
        onClick={toggleDropDown}
      >
        <p>{selectedValue || placeholder}</p>
        <DropDownArrow />
      </div>

      {error && (
        <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
          <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
            !
          </div>
          <p>{typeof error === "string" ? error : error.message}</p>
        </div>
      )}

      {isOpen && (
        <div className="absolute max-h-60 overflow-y-auto  w-full border border-gray-300 rounded-lg z-10 bg-white top-full mt-1">
          {searchable && (
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={handleSearchFocus}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm mb-2 outline-none"
            />
          )}

          {filteredOptions?.map((option, index) => {
            return (
              <div key={index}>
                {option.label && (
                  <div
                    className={clsx({
                      "w-full h-12 hover:bg-blue-100 flex items-center text-gray-500 text-sm md:text-base px-3 md:px-4 whitespace-nowrap":
                        true,
                      "rounded-b-lg": index === options.length - 1,
                      "rounded-t-lg": index === 0,
                    })}
                    onClick={() => selectValue(option)}
                  >
                    {option.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </button>
  );
};
