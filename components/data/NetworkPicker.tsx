import Image from "next/image";
import clsx from "clsx";
import { getNetworkImage } from "@/utils/data/networks";
import type { DataPlanGroup } from "@/types/data";

type Props = {
  groups: DataPlanGroup[];
  /** `${network}-${product_code}` of the active group */
  active: string | null;
  onSelect: (group: DataPlanGroup) => void;
};

export const NetworkPicker = ({ groups, active, onSelect }: Props) => (
  <div className="w-full">
    <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
      Network Provider
    </label>
    <div className="w-full grid grid-cols-4 items-center gap-10 my-3">
      {groups.map((group) => {
        const key = `${group.network}-${group.product_code}`;
        const image = getNetworkImage(group.network);
        return (
          <div key={key} className="flex flex-col justify-center items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(group)}
              className={clsx("focus:outline-none", {
                "bg-[#164e63]/20 p-2 rounded-full": active === key,
              })}
            >
              {image && (
                <Image
                  src={image}
                  alt={`${group.network} Logo`}
                  className="cursor-pointer"
                  width={42}
                  height={42}
                />
              )}
            </button>
            <span className="text-sm font-medium whitespace-nowrap mx-auto">
              {group.product_code}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);
