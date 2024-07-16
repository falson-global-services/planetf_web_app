import { useMutation } from "@tanstack/react-query";
import {  UsernameVaidationFormValues } from "@/models/auth";
import { ApiResponse, BackendError } from "@/types";
import { signinWithEmail } from "@/mutation/signinWithEmail";
import { verifyUsername } from "@/mutation/verifyUsername";

export const useVerifyUsername = () =>
  useMutation<ApiResponse, BackendError, UsernameVaidationFormValues, () => void>({
    mutationFn: (props) => verifyUsername(props),
  });
