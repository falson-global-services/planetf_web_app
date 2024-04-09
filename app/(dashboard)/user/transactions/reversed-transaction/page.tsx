import ReverseTransaction from "@/components/Transactions/SReverseTransactions";
import Transactions from "@/components/Transactions/Transactions";
import React from "react";

type Props = {};

const ReversedTransactions = (props: Props) => {
  return (
    <div>
      {" "}
      <ReverseTransaction />
    </div>
  );
};

export default ReversedTransactions;
