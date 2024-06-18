import { useMutation } from "@tanstack/react-query";
import { CodeSigninFormValues } from "@/models/auth";
import { ApiResponse, BackendError } from "@/types";
import { signinWithEmail } from "@/mutation/signinWithEmail";
import { signinWithCode } from "@/mutation/signinWithCode";

export const useCodeSignin = () =>
  useMutation<ApiResponse, BackendError, CodeSigninFormValues, () => void>({
    mutationFn: (props) => signinWithCode(props),
  });
