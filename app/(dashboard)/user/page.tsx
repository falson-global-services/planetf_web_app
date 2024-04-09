"use client";
import MovingBanner from "@/components/MovingBanner";
import { ScreenLoader } from "@/components/ScreenLoader";
import Transactions from "@/components/Transactions/Transactions";
import Dashboard from "@/components/dashboard/Dashboard";
import { useUser } from "@/hooks/auth/useUser";
import Image from "next/image";

export default function Home() {

  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return <ScreenLoader />;
  }
  
  return (
    <main>
      <Dashboard user={user}  />
      <MovingBanner user = {user}  />
      <Transactions />
    </main>
  );
}
