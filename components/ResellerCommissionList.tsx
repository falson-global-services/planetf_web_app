"use client";

import React, { FC, useState } from "react";
import { useCommissionList } from "@/hooks/queries/useCommissionList";
import { ScreenLoader } from "./ScreenLoader";
import { formatAmount } from "@/utils/formatNumber";

type Props = {};
type CommissionCategory =
  | "airtime"
  | "airtime2cash"
  | "cabletv"
  | "electricity";

interface Commission {
  network?: string;
  discount?: string;
  name?: string;
  type?: string;
  level1?: string;
}

interface Commissions {
  [category: string]: Commission[] | undefined;
}

interface CommissionData {
  reseller: Commissions;
}

export const ResellerCommissionList: FC<Props> = () => {
  const { data, isPending } = useCommissionList();
  const commissionData = data as CommissionData | undefined;

  console.log(commissionData?.reseller, "commi");

  if (isPending || !commissionData) {
    return <ScreenLoader />;
  }

  return (
    <div className="my-5 flex flex-col gap-10 pb-10">
      {commissionData.reseller &&
        Object.entries(commissionData.reseller).map(
          ([category, commissions]) => (
            <div key={category}>
              <h2 className=" text-base font-bold text-[#164e63] uppercase">
                {category}
              </h2>
              <table className="w-full mt-2 table-auto">
                <thead>
                  <tr className="bg-gray-300">
                    <th className="text-left p-2 border border-gray-500">
                      Provider
                    </th>
                    <th className="text-left p-2 border border-gray-500">
                      Reseller
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {commissions?.map(
                    (
                      commission: Commission,
                      index: React.Key | null | undefined
                    ) => (
                      <tr key={index} className="bg-white">
                        <td className="text-left p-2 border border-gray-500 capitalize">
                          {category === "airtime2cash" || category === "airtime"
                            ? commission?.network
                            : category === "cabletv"
                            ? commission?.type
                            : commission?.name}
                        </td>
                        <td className="text-left p-2 border border-gray-500">
                          {category === "airtime"
                            ? commission?.level1
                            : category === "cabletv"
                            ? commission?.level1?.replace("%%", "%")
                            : commission?.discount}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )
        )}
    </div>
  );
};
