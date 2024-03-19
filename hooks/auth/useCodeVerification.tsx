import { useMutation } from '@tanstack/react-query';
import { ForgotPasswordFormOneValues, VerifyEmailFormValues, VerifyOtpFormValues } from '@/models/auth';
import { ApiResponse, BackendError } from '@/types';
import { requestPasswordReset } from '@/mutation/requestPasswordReset';
import { verifyEmail } from '@/mutation/verifyEmail';
import { verifyCode } from '@/mutation/verifyCode';

export const useCodeVerification = () =>
  useMutation<
    ApiResponse,
    BackendError,
    VerifyOtpFormValues,
    () => void
  >({
    mutationFn: (props) => verifyCode(props),
  });
