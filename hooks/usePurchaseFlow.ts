"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { showAlert } from "@/hooks/showAlert";
import { toast } from "sonner";
import { useEnabledPin } from "@/hooks/useEnabledPin";
import { promptForPin } from "@/hooks/promptForPin";

type MutateOptions = {
  onError: (error: unknown) => void;
  onSuccess: (response: any) => void;
};

type Options = {
  /** runs as soon as the purchase succeeds (e.g. to close the confirm modal), before the success alert */
  onDone?: () => void;
  redirectTo?: string;
};

/**
 * The shared "buy" sequence: ask for the transaction PIN if the user has one,
 * run the mutation, then show the success/error alert and redirect.
 * Every bill-payment page used to carry its own copy of this.
 */
export const usePurchaseFlow = <P extends { pin?: string }>(
  mutate: (payload: P, options: MutateOptions) => void,
  { onDone, redirectTo = "/user" }: Options = {},
) => {
  const router = useRouter();
  const { isPinEnabled } = useEnabledPin();

  return useCallback(
    async (payload: P) => {
      let finalPayload = payload;

      try {
        if (isPinEnabled) {
          const pin = await promptForPin();
          if (!pin) return;
          finalPayload = { ...payload, pin };
        }
      } catch (error) {
        console.error("Error prompting for PIN:", error);
        return;
      }

      mutate(finalPayload, {
        onError: (error) => {
          if (error instanceof Error) {
            toast.error(error.message);
            showAlert({ icon: "error", title: "Error", text: error.message });
          }
        },
        onSuccess: (response) => {
          toast.success(response?.data?.message);
          onDone?.();
          showAlert({
            icon: "success",
            title: "Success!",
            text: response?.data?.message,
            confirmButtonText: "Okay",
          }).then(() => {
            router.push(redirectTo);
          });
        },
      });
    },
    [isPinEnabled, mutate, onDone, redirectTo, router],
  );
};
