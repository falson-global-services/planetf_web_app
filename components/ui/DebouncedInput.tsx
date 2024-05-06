"use cient";
import React, { useEffect, useState } from "react";
import { Label } from "./label";
import { Input } from "./input";

type Props = {
  initialValue: string;
  onchange: () => void;
};

export const DebouncedInput = ({ initialValue, onchange }: Props) => {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  return (
    <div className="flex items-center gap-3 w-full">
      <Label>Search:</Label>
      <Input
        placeholder=""
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="max-w-sm"
      />
    </div>
  );
};
