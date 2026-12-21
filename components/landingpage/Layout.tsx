import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

type Props = {
  children?: React.ReactNode;
};

const Layout = ({ children }: Props) => {
  return (
    <div data-festive-root className="relative isolate bg-hero bg-cover bg-top bg-no-repeat h-screen w-full">
      {/* Background layer */}
      {/* <div className="fixed inset-0 -z-10 bg-hero bg-cover bg-top bg-no-repeat" /> */}

      {/* Content */}
      <div className="flex flex-col my-7">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
