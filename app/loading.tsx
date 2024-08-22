import React from "react";
import logo from "@/public/planetf-.png";
import Image from "next/image";

type Props = {};

const Loading = (props: Props) => {
  return (
    <div className="flex justify-center items-center min-h-screen  ">
      <Image src={logo} alt="Loading..." className="loader" />
    </div>
  );
};

export default Loading;


