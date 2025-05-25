import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

type Props = {
  children?: React.ReactNode;
};

const Layout = ({ children }: Props) => {
  return (
    <main className="bg-hero bg-cover bg-top bg-no-repeat w-full h-screen py-7">
      <Header />
      <div>
        {children}
        <Footer />
      </div>
    </main>
  );
};

export default Layout;
