import { ChangePasswordFormValues } from '@/models/auth';
import { changePassword } from '@/mutation/changePassword';
import { ApiResponse, BackendError } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const useChangePassword = () =>
  useMutation<ApiResponse, BackendError, ChangePasswordFormValues, () => void>({
    mutationFn: (props) => changePassword(props),
  });