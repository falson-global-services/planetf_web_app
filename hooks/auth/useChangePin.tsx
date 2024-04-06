import { ChangePinFormValues } from '@/models/auth';
import { changePin } from '@/mutation/changePin';
import { ApiResponse, BackendError } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const useChangePin = () =>
  useMutation<ApiResponse, BackendError, ChangePinFormValues, () => void>({
    mutationFn: (props) => changePin(props),
  });