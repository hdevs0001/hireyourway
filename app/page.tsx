import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import { About, Features } from "@/components/landing/AboutFeatures";
import {
  HowItWorks,
  DashboardPreview,
} from "@/components/landing/ProcessDashboard";
import {
  Benefits,
  Testimonials,
} from "@/components/landing/BenefitsTestimonials";
import { Faq, CtaBanner, Footer } from "@/components/landing/FaqFooter";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Features />
        <HowItWorks />
        <DashboardPreview />
        <Benefits />
        <Testimonials />
        <Faq />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
