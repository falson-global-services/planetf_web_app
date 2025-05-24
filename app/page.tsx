import { BecomeReseller } from "@/components/landingpage/BecomeReseller";
import { Features } from "@/components/landingpage/Features";
import { Footer } from "@/components/landingpage/Footer";
import { Header } from "@/components/landingpage/Header";
import { HeroSection } from "@/components/landingpage/HeroSection";
import { OurServices } from "@/components/landingpage/OurServices";
import { WallofLove } from "@/components/landingpage/WallofLove";
import { WhoWeAre } from "@/components/landingpage/WhoWeAre";
import { WhyChooseUs } from "@/components/landingpage/WhyChooseUs";

export default function Home() {
  return (
    <main className="bg-hero bg-cover bg-top bg-no-repeat w-full h-screen py-7">
      <Header />
      <HeroSection />
      <Features />
      <OurServices />
      <WhyChooseUs />
      <WhoWeAre />
      <BecomeReseller />
      <WallofLove />
      <Footer />
    </main>
  );
}
