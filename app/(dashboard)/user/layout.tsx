import type { Metadata } from "next";
import { ResumeClaim } from "@/components/ResumeClaim";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = {
  title: "PlanetF",
  description: "moving forward",
};

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ResumeClaim />
      <AppShell>{children}</AppShell>
    </>
  );
}
