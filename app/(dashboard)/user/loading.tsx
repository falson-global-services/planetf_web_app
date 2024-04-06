import { Loader } from "@/components/Spinner";
import React from "react";

type Props = {};

const Loading = (props: Props) => {
  return (
    <div className="h-screen flex items-center justify-center text-emerald-500 text-2xl font-semibold">
      Loading........
    </div>
  );
};

export default Loading;
