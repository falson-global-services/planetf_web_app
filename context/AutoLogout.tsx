"use client";

import { ReactNode, useEffect, useRef, useCallback, useState } from "react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";

// Public pages that show nothing personal, so they are sent ready to read. The others wait for the browser, as they
// need the login.
const READY_TO_READ = ["/", "/login", "/onboarding", "/send-gift", "/developers"];

export const AutoLogout = ({ children }: { children: ReactNode }) => {
  const [isClient, setIsClient] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const logout = useCallback(() => {
    toast.error("Session expired due to inactivity.");
    Cookies.remove("token");
    setTimeout(() => {
      router.push("/");
    }, 0); 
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
    "/developers",
    "/2fa-login",
    "/send-gift",
    "/wrap",
  ]?.includes(pathname);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(logout, 600000);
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

  if (!isClient && !READY_TO_READ.includes(pathname)) {
    return null;
  }

  return <>{children}</>;
};
