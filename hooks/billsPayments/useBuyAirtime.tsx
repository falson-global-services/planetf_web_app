import { BuyAirtimeFormValues, BuyAirtimePinFormValues } from '@/models/auth';
import { buyAirtime, buyAirtimePin } from '@/mutation/buyAirtime';
import { ApiResponse, BackendError } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const useBuyAirtime = () =>
  useMutation<ApiResponse, BackendError, BuyAirtimeFormValues, () => void>({
    mutationFn: (props) => buyAirtime(props),
  });

  export const useBuyAirtimePin = () =>
    useMutation<ApiResponse, BackendError, BuyAirtimePinFormValues, () => void>({
      mutationFn: (props) => buyAirtimePin(props),
    });