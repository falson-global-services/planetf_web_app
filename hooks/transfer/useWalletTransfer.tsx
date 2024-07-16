import { useMutation } from "@tanstack/react-query";
import {  UsernameVaidationFormValues, WalletTransferFormValues } from "@/models/auth";
import { ApiResponse, BackendError } from "@/types";
import { signinWithEmail } from "@/mutation/signinWithEmail";
import { verifyUsername } from "@/mutation/verifyUsername";
import { walletTransfer } from "@/mutation/walletTransfer";

export const useWalletTransfer = () =>
  useMutation<ApiResponse, BackendError, WalletTransferFormValues, () => void>({
    mutationFn: (props) => walletTransfer(props),
  });
