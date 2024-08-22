/* eslint-disable @next/next/no-sync-scripts */
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import QueryProviders from "@/context/query-provider";
import { ModalProvider } from "@/context/useModal";
import { AutoLogout } from "@/context/AutoLogout";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Toaster } from "sonner";

const font = Poppins({ subsets: ["latin"], weight: "400" });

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
      <head>
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#5bbad5" />
        <meta name="msapplication-TileColor" content="#da532c" />
        <meta name="theme-color" content="#ffffff" />
        <script
          type="text/javascript"
          src="https://sdk.monnify.com/plugin/monnify.js"
        ></script>
      </head>
      <body className={font.className} suppressHydrationWarning={true}>
        <ModalProvider>
          <QueryProviders>
            <ErrorBoundary>
              <AutoLogout>
                <>
                  <Toaster position="top-center" theme="system" richColors />

                  <ToastContainer
                    position="top-center"
                    autoClose={5000}
                    hideProgressBar={true}
                    closeOnClick={false}
                    rtl={false}
                    draggable
                    pauseOnFocusLoss
                    theme="light"
                  />
                  {children}
                </>
              </AutoLogout>
            </ErrorBoundary>
          </QueryProviders>
        </ModalProvider>

        <script
          type="text/javascript"
          src="https://sdk.monnify.com/plugin/monnify.js"
        ></script>
      </body>
    </html>
  );
}
