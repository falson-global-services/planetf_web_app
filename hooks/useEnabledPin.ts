"use client";

import { useUser } from "./auth/useUser";

export const useEnabledPin = () => {
  const { data: user } = useUser();

  // Check if PIN is enabled (1 means enabled, 0 means disabled)
  const isPinEnabled = user?.user?.pin_enabled === 1;

  return { isPinEnabled };
};
