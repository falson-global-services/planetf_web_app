"use client";
import { ScreenLoader } from "@/components/ScreenLoader";
import Dashboard from "@/components/dashboard/Dashboard";
import { useUser } from "@/hooks/auth/useUser";

export default function Home() {
  const { data: user, isPending, refetch } = useUser();

  if (isPending) {
    return <ScreenLoader />;
  }

  // Never show a balance of ₦0 because the account did not load
  if (!user) {
    return (
      <main role="alert" className="rounded-2xl bg-white p-6">
        <h1 className="text-lg font-semibold">Your account did not load</h1>
        <p className="mt-1 text-pf-muted">Check your connection and try again. Your money is safe.</p>
        <button type="button" onClick={() => refetch()} className="mt-4 min-h-[48px] rounded-xl bg-primary px-6 font-semibold text-white hover:opacity-90">
          Try again
        </button>
      </main>
    );
  }

  return <Dashboard user={user} />;
}
