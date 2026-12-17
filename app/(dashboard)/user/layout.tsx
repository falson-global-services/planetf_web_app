import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import Navbar from "@/components/Navbar";
import SubNavs from "@/components/SubNavs";
import Sidebar from "@/components/Sidebar";
import { MessagingIcon } from "@/icons/MessagingIcon";
import { CustomerCare } from "@/components/CustomerCare";
import AppDownloadBanner from "@/components/dashboard/AppDownloadBanner";
import { Toaster } from "sonner";
import { ResumeClaim } from "@/components/ResumeClaim";

const roboto = Roboto({ subsets: ["latin"], weight: "700" });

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
    <html lang="en">
      <div className={roboto.className}>
        <Toaster position="top-center" theme="system" richColors />
        <ResumeClaim />
        <Navbar />

        <div className="flex">
          <Sidebar />
          <div className=" pt-10 sm:pt-36 bg-slate-100 w-full md:w-11/12 xl:w-[80%] px-3 md:px-5">
            <div className="pb-24">
              <AppDownloadBanner />
              {children}
            </div>
            <div className="fixed bottom-5 right-7 ">
              <CustomerCare />
            </div>
          </div>
        </div>
      </div>
    </html>
  );
}
