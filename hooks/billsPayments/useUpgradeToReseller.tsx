import {  UpgradeToResellerFormValues } from '@/models/auth';
import { upgradeToReseller } from '@/mutation/upgradeToReseller';
import { ApiResponse, BackendError } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const useUpgradeToReseller = () =>
  useMutation<ApiResponse, BackendError, UpgradeToResellerFormValues, () => void>({
    mutationFn: (props) => upgradeToReseller(props),
  });