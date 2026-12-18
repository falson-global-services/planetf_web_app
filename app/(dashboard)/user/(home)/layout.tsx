"use client";

import Dashboard from "@/components/dashboard/Dashboard";
import { Card, LoadFailed, Skeleton } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";
import { usePathname } from "next/navigation";
import React from "react";

/** The home page. Airtime, data and the other services open as a pop-up over it, each at its own address. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  const { data: user, isPending, refetch } = useUser();
  const pathname = usePathname();

  return (
    <>
      {user ? (
        <Dashboard user={user} behindPopup={pathname !== "/user"} />
      ) : isPending ? (
        <main aria-label="Loading" className="flex flex-col gap-3.5 lg:gap-5">
          <div className="grid gap-3.5 lg:grid-cols-[minmax(320px,0.63fr)_minmax(0,1fr)] lg:gap-5">
            <Skeleton className="h-[230px] !bg-pf-line lg:h-[276px]" />
            <Skeleton className="h-[150px] !bg-pf-line lg:h-[276px]" />
          </div>
          <Skeleton className="h-[380px] !bg-pf-line" />
        </main>
      ) : (
        // Never show a balance of ₦0 because the account did not load
        <main>
          <Card>
            <LoadFailed what="Your account" onRetry={() => refetch()} />
            <p className="text-pf-muted">Your money is safe. Check your connection first.</p>
          </Card>
        </main>
      )}
      {children}
    </>
  );
}
