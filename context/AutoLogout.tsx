"use client";

import { ReactNode, useEffect, useRef, useCallback, useState } from "react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";

export const AutoLogout = ({ children }: { children: ReactNode }) => {
  const [isClient, setIsClient] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const logout = useCallback(() => {
    toast.error("Session expired due to inactivity.");
    Cookies.remove("token");
    setTimeout(() => {
      router.push("/login");
    }, 0); // Delay navigation slightly
  }, [router]);

  const shouldAutoLogout = [
    "/login",
    "/register",
    "/forgotpassword",
    "/resetPassword",
    "/code-verify",
    "/email-verify",
    "/kyc",
    "/identity-verify",
    "/user/documentation",
    "/2fa-login",
  ]?.includes(pathname);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(logout, 600000); // 10 minutes
  }, [logout]);

  useEffect(() => {
    if (!shouldAutoLogout) {
      const events = [
        "mousemove",
        "mousedown",
        "keypress",
        "scroll",
        "touchstart",
      ];

      const resetEvents = () => {
        resetTimer();
      };

      events.forEach((event) => {
        window.addEventListener(event, resetEvents);
      });

      resetTimer(); // Start the timer when the component mounts

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        events.forEach((event) => {
          window.removeEventListener(event, resetEvents);
        });
      };
    }
  }, [resetTimer, shouldAutoLogout]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return <>{children}</>;
};
