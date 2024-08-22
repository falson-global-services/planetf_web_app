"use client";
import { useCommissionRecord } from "@/hooks/queries/useCommissionRecord";
import { Commissions, Transactions } from "@/types/transaction";
import { formatAmount } from "@/utils/formatNumber";
import { format } from "date-fns";
import Image from "next/image";
import React, { useState } from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import nodata from "@/images/empty.png";
import { CommissionTables } from "./tables/CommissionTables";

type Props = {};

const CommisionRecord = (props: Props) => {
  const { data: commissionData, isPending } = useCommissionRecord();
  console.log(commissionData?.data, "commi");

  return (
    <div>
      <CommissionTables data={commissionData?.data} isPending={isPending} />
    </div>
  );
};

export default CommisionRecord;
