"use client";
import { useGetPlans } from "@/hooks/queries/useGetPlans";
import React, { useState } from "react";
import { ScreenLoader } from "../ScreenLoader";
import { toast } from "react-toastify";
import axios from "axios";
import { useToken } from "@/hooks/auth/useToken";
import { BASE_URL } from "@/utils/baseUrl";
import { Spinner } from "../Spinner";

type Props = {};

const ResellerPrinting = (props: Props) => {
  const { token } = useToken();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const { data: planData, isPending } = useGetPlans();

  const handleSubscribe = async (id: string) => {
    const formData = new FormData();
    formData.append("id", id);

    try {
      setLoadingId(id);

      if (!token) {
        toast.error("You must be logged in to subscribe.");
        return;
      }

      const response = await axios.post(
        `${BASE_URL}/rc-plan-purchase`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log(response, "res");
      if (response?.data?.success === 1) {
        toast.success(response?.data?.message);
        setLoadingId(null);
      } else {
        toast.error(response?.data?.message);
        setLoadingId(null);
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Subscription failed. Try again."
      );
    } finally {
      setLoadingId(null);
    }
  };

  if (isPending || !planData) {
    return <ScreenLoader />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px] mt-5">
      {planData?.map((plan: any) => (
        <div
          key={plan?.id}
          className="flex flex-col items-center bg-white border rounded-xl shadow-sm py-5"
        >
          {/* Plan name */}
          <h2 className="text-xl font-semibold capitalize">{plan?.plan}</h2>
          <p className="text-gray-500 text-sm">Get more from your purchase</p>

          {/* Network prices */}
          <div className="my-4 text-center space-y-1">
            <p className="text-sm">
              MTN{" "}
              <span className="text-blue-800 font-semibold">
                ₦ {Number(plan?.mtn).toFixed(1)}
              </span>
            </p>
            <p className="text-sm">
              AIRTEL{" "}
              <span className="text-blue-800 font-semibold">
                ₦ {Number(plan?.airtel).toFixed(1)}
              </span>
            </p>
            <p className="text-sm">
              GLO{" "}
              <span className="text-blue-800 font-semibold">
                ₦ {Number(plan?.glo).toFixed(1)}
              </span>
            </p>
            <p className="text-sm">
              9MOBILE{" "}
              <span className="text-blue-800 font-semibold">
                ₦ {Number(plan?.ninemobile).toFixed(1)}
              </span>
            </p>
          </div>

          {/* Benefits card */}
          <div className="bg-yellow-400 rounded-xl w-[90%] px-4 py-6 mt-4">
            <h3 className="text-center text-xl font-semibold mb-3">Benefits</h3>
            <ul className="text-sm text-gray-900 space-y-2">
              <li className="flex items-center gap-2">
                ✅ Start with just ₦{plan.amount}
              </li>
              <li className="flex items-center gap-2">
                ✅ Access to E-Pin API Integration
              </li>
              <li className="flex items-center gap-2">
                ✅ Decent profit margin
              </li>
              <li className="flex items-center gap-2">
                ✅ Access all networks
              </li>
              <li className="flex items-center gap-2">
                ✅ Basic support during work hours
              </li>
            </ul>

            {/* Subscribe button */}
            <button
              disabled={loadingId === plan.id}
              onClick={() => handleSubscribe(plan.id)}
              className={`mt-4 bg-[#164E63] text-white py-2.5 w-full rounded-full font-medium transition-opacity ${
                loadingId === plan?.id ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {loadingId === plan?.id ? (
                <Spinner />
              ) : (
                `Purchase for ₦${plan?.amount}`
              )}
            </button>

            <p className="text-xs text-center text-gray-600 mt-1">
              one time payment
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResellerPrinting;
