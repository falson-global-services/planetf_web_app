import { useMutation } from "@tanstack/react-query";
import { confirmResetPassword, ConfirmResetPasswordValues } from "@/mutation/confirmResetPassword";

export const useConfirmResetPassword = () =>
  useMutation<any, Error, ConfirmResetPasswordValues>({
    mutationFn: (props) => confirmResetPassword(props),
  });
