import { useMutation } from "@tanstack/react-query";
import {
  BonusTransferFormValues,
  UsernameVaidationFormValues,
  WalletTransferFormValues,
} from "@/models/auth";
import { ApiResponse, BackendError } from "@/types";
import { signinWithEmail } from "@/mutation/signinWithEmail";
import { verifyUsername } from "@/mutation/verifyUsername";
import { bonusTransfer, walletTransfer } from "@/mutation/walletTransfer";

export const useWalletTransfer = () =>
  useMutation<ApiResponse, BackendError, WalletTransferFormValues, () => void>({
    mutationFn: (props) => walletTransfer(props),
  });

export const useBonusTransfer = () =>
  useMutation<ApiResponse, BackendError, BonusTransferFormValues, () => void>({
    mutationFn: (props) => bonusTransfer(props),
  });
