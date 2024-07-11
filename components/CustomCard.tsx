import React, { HTMLAttributes, ReactNode } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  hover?: boolean;
};

const CustomCard = ({ children, className, hover, ...rest }: Props) => {
  return (
    <div
      className={`shadow-lg py-3 px-4 md:py-8 md:px-5 rounded-xl bg-[#2d5f72] text-white w-full ${
        !hover ? "hover:scale-105" : ""
      }  transition duration-200 cursor-pointer ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default CustomCard;
