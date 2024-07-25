import { useMutation } from "@tanstack/react-query";
import { ApiResponse, BackendError } from "@/types";
import { BvnFormValues, NinFormValues } from "@/models/auth";
import { verifyBvn, verifyNin } from "@/mutation/verifyBvn";

export const useVerifyBvn = () =>
  useMutation<ApiResponse, BackendError, BvnFormValues, () => void>({
    mutationFn: (props) => verifyBvn(props),
  });

export const useVerifyNin = () =>
  useMutation<ApiResponse, BackendError, NinFormValues, () => void>({
    mutationFn: (props) => verifyNin(props),
  });
