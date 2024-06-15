import { useMutation } from '@tanstack/react-query';
import {  VerifyIdentityFormValues } from '@/models/auth';
import { ApiResponse, BackendError } from '@/types';
import { verifyIdentity } from '@/mutation/verifyIdentity';

export const useVerifyIdentity = () =>
  useMutation<
    ApiResponse,
    BackendError,
    VerifyIdentityFormValues,
    () => void
  >({
    mutationFn: (props) => verifyIdentity(props),
  });
