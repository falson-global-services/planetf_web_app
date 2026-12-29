/* eslint-disable @next/next/no-sync-scripts */
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import QueryProviders from "@/context/query-provider";
import { ModalProvider } from "@/context/useModal";
import { AutoLogout } from "@/context/AutoLogout";
import { Toaster } from "sonner";
import { MetaPixel } from "@/components/MetaPixel";
import AOSInitializer from "@/context/AOSInitializer";
import { FestiveTheme } from "@/components/festive/FestiveTheme";
import { ShopClosed } from "@/components/shop/ShopClosed";

const font = Poppins({ subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "PlanetF",
  description: "Your World Your Convenience",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Favicon and icons */}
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

        {/* OG Tags */}
        <meta property="og:title" content="PlanetF" />
        <meta property="og:description" content="Your World Your Convenience" />
        <meta property="og:image" content="planetf.ng/logo.png" />
        <meta property="og:url" content="planetf.ng" />
        <meta property="og:type" content="website" />

        {/* Twitter Card Tags (optional but recommended) */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="PlanetF" />
        <meta
          name="twitter:description"
          content="Your World Your Convenience"
        />
        <meta name="twitter:image" content="planetf.ng/logo.png" />
      </head>

      <body className={font.className} suppressHydrationWarning={true}>
        <ModalProvider>
          <QueryProviders>
            <AutoLogout>
              <>
                <Toaster
                  position="top-center"
                  richColors
                  closeButton
                  expand={false}
                  duration={4000}
                  toastOptions={{
                    style: {
                      borderRadius: "12px",
                      fontSize: "14px",
                      fontFamily: "inherit",
                      boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
                    },
                  }}
                />
                <AOSInitializer />
                <MetaPixel />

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
                <FestiveTheme />
                <ShopClosed>{children}</ShopClosed>
              </>
            </AutoLogout>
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
