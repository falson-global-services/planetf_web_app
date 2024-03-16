import { useMutation } from "@tanstack/react-query";
import { ApiResponse, BackendError } from "@/types";
import { BvnFormValues } from "@/models/auth";
import { verifyBvn } from "@/mutation/verifyBvn";


export const useVerifyBvn = () =>
  useMutation<ApiResponse, BackendError, BvnFormValues, () => void>({
    mutationFn: (props) => verifyBvn(props),
  });
