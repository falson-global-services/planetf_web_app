import { AddReferalFormValues } from '@/models/auth';
import { signUp } from '@/mutation/SignUp';
import { addReferal } from '@/mutation/addReferal';
import { ApiResponse, BackendError } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const useAddReferal = () =>
  useMutation<ApiResponse, BackendError, AddReferalFormValues, () => void>({
    mutationFn: (props) => addReferal(props),
  });