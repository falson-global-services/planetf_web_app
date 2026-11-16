import { KeyboardEventHandler, useState } from "react";
import CreatableSelect from "react-select/creatable";
import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { Switch } from "@/components/ui/switch";

const PHONE_LENGTH = 11;

const selectStyles = {
  control: (provided: object) => ({
    ...provided,
    backgroundColor: "#f5f5f5",
    border: "1px solid #D1D5DB",
    borderRadius: "0.5rem",
    minHeight: "3.5rem",
  }),
  input: (provided: object) => ({ ...provided, color: "#111827" }),
};

const FieldMessage = ({ children }: { children: React.ReactNode }) => (
  <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
    <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
      !
    </div>
    <p>{children}</p>
  </div>
);

type Props = {
  isMulti: boolean;
  onToggleMulti: () => void;
  /** react-hook-form registration for the single-number input */
  register: UseFormRegisterReturn;
  singleError?: FieldError;
  numbers: string[];
  onNumbersChange: (numbers: string[]) => void;
  /** set by the parent when the user tries to proceed with no numbers */
  showRequiredError: boolean;
};

export const RecipientInput = ({
  isMulti,
  onToggleMulti,
  register,
  singleError,
  numbers,
  onNumbersChange,
  showRequiredError,
}: Props) => {
  const [inputValue, setInputValue] = useState("");
  const [lengthError, setLengthError] = useState(false);

  const handleKeyDown: KeyboardEventHandler = (event) => {
    if (!inputValue) return;
    if (event.key !== "Enter" && event.key !== "Tab") return;

    event.preventDefault();
    if (inputValue.length === PHONE_LENGTH) {
      (event.target as HTMLInputElement).blur();
      setLengthError(false);
      onNumbersChange([...numbers, inputValue]);
      setInputValue("");
    } else {
      setLengthError(true);
    }
  };

  return (
    <>
      <div className="w-full">
        <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
          Phone Numbers
          {isMulti && " (press Enter after each number)"}
        </label>

        {isMulti ? (
          <>
            <CreatableSelect
              components={{ DropdownIndicator: null }}
              inputValue={inputValue}
              isClearable
              isMulti
              menuIsOpen={false}
              onChange={(selected) =>
                onNumbersChange(selected.map((option) => option.value))
              }
              onInputChange={(value, meta) => {
                if (meta.action !== "input-change") return;
                setInputValue(value.replace(/\D/g, "").slice(0, PHONE_LENGTH));
                setLengthError(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Enter phone number"
              value={numbers.map((n) => ({ label: n, value: n }))}
              styles={selectStyles}
            />
            {lengthError && (
              <FieldMessage>
                Phone number must be {PHONE_LENGTH} digits
              </FieldMessage>
            )}
            {showRequiredError && (
              <FieldMessage>
                Kindly enter a phone number and press Enter
              </FieldMessage>
            )}
          </>
        ) : (
          <>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Phone Number"
              {...register}
              className="w-full bg-gray-100 h-14 rounded-lg py-2 pl-6 pr-16 placeholder:text-gray-400 outline-none text-sm sm:leading-6 border border-zinc-600"
              onKeyPress={(event) => {
                if (!/^\d+$/.test(event.key)) event.preventDefault();
              }}
              onKeyUp={(event) => {
                const target = event.target as HTMLInputElement;
                if (target.value.length === PHONE_LENGTH) target.blur();
              }}
            />
            {singleError && <FieldMessage>{singleError.message}</FieldMessage>}
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        <p className="text-base font-medium">Add multiple numbers</p>
        <Switch onClick={onToggleMulti} checked={isMulti} />
      </div>
    </>
  );
};
