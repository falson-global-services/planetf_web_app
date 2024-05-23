'use client';

import { ReactNode, useEffect, useRef, useCallback } from 'react';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

export const AutoLogout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const logout = useCallback(() => {
    toast.error('Session expired due to inactivity.');
    Cookies.remove('token');
    router.push('/login');
  }, [router]);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(logout, 120000); // 2 minutes
  }, [logout]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];

    const resetEvents = () => {
      resetTimer();
    };

    events.forEach(event => {
      window.addEventListener(event, resetEvents);
    });

    resetTimer(); // Start the timer when the component mounts

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, resetEvents);
      });
    };
  }, [resetTimer]);

  return <>{children}</>;
};
