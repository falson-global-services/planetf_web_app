import React from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Motion } from "./Motion";
import css from "./landing.module.css";
import { landingFont } from "./parts";

const Layout = ({ children }: { children?: React.ReactNode }) => (
  <div data-festive-root className={`${landingFont.className} ${css.page} relative isolate flex min-h-screen flex-col bg-white`}>
    <Header />
    <main className="flex-1">{children}</main>
    <Footer />
    <Motion />
  </div>
);

export default Layout;
