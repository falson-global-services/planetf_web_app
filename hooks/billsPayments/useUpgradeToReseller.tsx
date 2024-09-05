import { BizFormValues, UpgradeToResellerFormValues } from "@/models/auth";
import { upgradeToReseller, verifyBiz } from "@/mutation/upgradeToReseller";
import { ApiResponse, BackendError } from "@/types";
import { useMutation } from "@tanstack/react-query";

export const useUpgradeToReseller = () =>
  useMutation<
    ApiResponse,
    BackendError,
    UpgradeToResellerFormValues,
    () => void
  >({
    mutationFn: (props) => upgradeToReseller(props),
  });

export const useVerifyBiz = () =>
  useMutation<
    ApiResponse,
    BackendError,
    BizFormValues,
    () => void
  >({
    mutationFn: (props) => verifyBiz(props),
  });
