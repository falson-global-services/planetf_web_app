import { BecomeReseller } from "@/components/landingpage/BecomeReseller";
import { FAQ } from "@/components/landingpage/FAQ";
import { GetApp } from "@/components/landingpage/GetApp";
import { GiftVouchers } from "@/components/landingpage/GiftVouchers";
import { HeroSection } from "@/components/landingpage/HeroSection";
import Layout from "@/components/landingpage/Layout";
import { NeverRunOut } from "@/components/landingpage/NeverRunOut";
import { OurServices } from "@/components/landingpage/OurServices";
import { Safety } from "@/components/landingpage/Safety";
import { WallofLove } from "@/components/landingpage/WallofLove";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PlanetF | Airtime, data, electricity and TV in Nigeria",
  description: "Buy airtime, data, electricity tokens and TV from one wallet, send them as gifts, and turn extra airtime into cash.",
};

export default function Home() {
  return (
    <Layout>
      <HeroSection />
      <OurServices />
      <GiftVouchers />
      <NeverRunOut />
      <Safety />
      <BecomeReseller />
      <WallofLove />
      <FAQ />
      <GetApp />
    </Layout>
  );
}
