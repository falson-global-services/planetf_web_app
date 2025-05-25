import { BecomeReseller } from "@/components/landingpage/BecomeReseller";
import { FAQ } from "@/components/landingpage/FAQ";
import { Features } from "@/components/landingpage/Features";
import { HeroSection } from "@/components/landingpage/HeroSection";
import Layout from "@/components/landingpage/Layout";
import { OurServices } from "@/components/landingpage/OurServices";
import { WallofLove } from "@/components/landingpage/WallofLove";
import { WhoWeAre } from "@/components/landingpage/WhoWeAre";
import { WhyChooseUs } from "@/components/landingpage/WhyChooseUs";

export default function Home() {
  return (
    <Layout>
      <HeroSection />
      <Features />
      <OurServices />
      <WhyChooseUs />
      <WhoWeAre />
      <BecomeReseller />
      <WallofLove />
      <FAQ />
    </Layout>
  );
}
