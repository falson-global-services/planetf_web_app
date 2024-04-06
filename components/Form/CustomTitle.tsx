import React from "react";

type Props = {
  title: string;
  desc: string;
};

export const CustomTitle = ({ title, desc }: Props) => {
  return (
    <div className="text-center bg-[#163e63] text-white py-10 flex flex-col gap-3">
      <p className="text-2xl font-semibold">{title}</p>
      <span className="text-base font-medium max-w-lg mx-auto">
        {desc}
      </span>
    </div>
  );
};
