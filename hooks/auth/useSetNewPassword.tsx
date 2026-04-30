import { useMutation } from '@tanstack/react-query';
import { SetNewPasswordFormValues } from '@/models/auth';
import { ApiResponse, BackendError } from '@/types';
import { setNewPassword } from '@/mutation/setNewPassword';

export const useSetNewPassword = () =>
  useMutation<
    ApiResponse,
    BackendError,
    SetNewPasswordFormValues,
    () => void
  >({
    mutationFn: (props) => setNewPassword(props),
  });
