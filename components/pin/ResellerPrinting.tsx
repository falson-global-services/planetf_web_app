"use client";

import { useGetPlans } from "@/hooks/queries/useGetPlans";
import React, { useState } from "react";
import { ScreenLoader } from "../ScreenLoader";
import { toast } from "react-toastify";
import axios from "axios";
import { useToken } from "@/hooks/auth/useToken";
import { BASE_URL } from "@/utils/baseUrl";
import { Spinner } from "../Spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

type Props = {};

const ResellerPrinting = (props: Props) => {
  const { token } = useToken();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const { data, isPending } = useGetPlans();
  const planData = data?.data;
  const currentPlan = data?.current;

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

  const openConfirmModal = (planId: string) => {
    setSelectedPlanId(planId);
    setConfirmOpen(true);
  };

  const confirmSubscription = async () => {
    if (selectedPlanId) {
      await handleSubscribe(selectedPlanId);
      setConfirmOpen(false);
      setSelectedPlanId(null);
    }
  };

  if (isPending || !planData) {
    return <ScreenLoader />;
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px] my-5">
        {planData?.map((plan: any) => (
          <div
            key={plan?.id}
            className={`relative flex flex-col items-center bg-white border rounded-xl shadow-sm py-5 ${
              currentPlan === plan?.id ? "border-green-600" : "border-gray-200"
            }`}
          >
            {/* Badge for active plan */}
            {currentPlan === plan?.id && (
              <span className="absolute top-2 right-2 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                Current Plan
              </span>
            )}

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
              <h3 className="text-center text-xl font-semibold mb-3">
                Benefits
              </h3>
              <ul className="text-sm text-gray-900 space-y-2">
                <li className="flex items-center gap-2">
                  ✅ Start with just ₦{Number(plan.amount).toLocaleString()}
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
                disabled={loadingId === plan.id || currentPlan === plan.id}
                onClick={() => openConfirmModal(plan.id)}
                className={`mt-4 bg-[#164E63] text-white py-2.5 w-full rounded-full font-medium transition-opacity ${
                  loadingId === plan?.id || currentPlan === plan.id
                    ? "opacity-60 cursor-not-allowed"
                    : ""
                }`}
              >
                {loadingId === plan?.id ? (
                  <Spinner />
                ) : currentPlan === plan.id ? (
                  "Subscribed"
                ) : (
                  `Purchase for ₦${Number(plan?.amount).toLocaleString()}`
                )}
              </button>

              <p className="text-xs text-center text-gray-600 mt-1">
                one time payment
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Subscription</DialogTitle>
          </DialogHeader>
          <p className="text-center">Are you sure you want to subscribe to this plan?</p>
          <DialogFooter className="flex justify-end gap-2">
            <DialogClose asChild>
              <button className="px-4 py-2 border rounded">Cancel</button>
            </DialogClose>
            <button
              onClick={confirmSubscription}
              className="px-4 py-2 bg-[#164E63] text-white rounded"
            >
              {loadingId ? <Spinner /> : "Confirm"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ResellerPrinting;
