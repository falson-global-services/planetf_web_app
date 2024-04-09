import Transactions from "@/components/Transactions/Transactions";
import React from "react";

type Props = {};

const PendingTransactions = (props: Props) => {
  return (
    <div>
      {" "}
      <Transactions />
    </div>
  );
};

export default PendingTransactions;
