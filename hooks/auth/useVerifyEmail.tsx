import { useMutation } from '@tanstack/react-query';
import { ForgotPasswordFormOneValues, VerifyEmailFormValues } from '@/models/auth';
import { ApiResponse, BackendError } from '@/types';
import { requestPasswordReset } from '@/mutation/requestPasswordReset';
import { verifyEmail } from '@/mutation/verifyEmail';

export const useVerifyEmail = () =>
  useMutation<
    ApiResponse,
    BackendError,
    VerifyEmailFormValues,
    () => void
  >({
    mutationFn: (props) => verifyEmail(props),
  });
