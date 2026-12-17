import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { billsFont } from "@/components/bills/font";
import { Footer } from "@/components/shell/Footer";
import { Toaster } from "sonner";
import { ResumeClaim } from "@/components/ResumeClaim";

export const metadata: Metadata = {
  title: "PlanetF",
  description: "moving forward",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className={`${billsFont.className} flex min-h-screen flex-col bg-pf-canvas text-pf-ink`}>
        <Toaster position="top-center" theme="system" richColors />
        <ResumeClaim />
        <Navbar />

        {/* Room at the bottom for the phone tabs */}
        <div className="mx-auto w-full max-w-[1240px] flex-1 px-4 pb-28 pt-2 xl:px-6 xl:pb-12 xl:pt-6">{children}</div>
        <Footer />
      </div>
    </>
  );
}
