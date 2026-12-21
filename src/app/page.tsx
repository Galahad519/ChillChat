import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { FooterCta } from "@/components/landing/footer-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { Pricing } from "@/components/landing/pricing";
import { SocialProof } from "@/components/landing/social-proof";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111315]">
      <Navbar />
      <main>
        <Hero />
        <SocialProof />
        <Features />
        <HowItWorks />
        <DashboardPreview />
        <Pricing />
        <Faq />
      </main>
      <FooterCta />
    </div>
  );
}
