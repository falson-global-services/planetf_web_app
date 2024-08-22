"use client";

import { ReactNode, useEffect, useRef, useCallback } from "react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";


export const AutoLogout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const logout = useCallback(() => {
    toast.error("Session expired due to inactivity.");
    Cookies.remove("token");
    router.push("/login");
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

  return <>{children}</>;
};
