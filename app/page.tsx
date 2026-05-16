import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import Services from "@/components/Services";
import Courses from "@/components/Courses";
import WhyUs from "@/components/WhyUs";
import Founder from "@/components/Founder";
import Industries from "@/components/Industries";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustStrip />
        <Services />
        <Courses />
        <WhyUs />
        <Founder />
        <Industries />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFAB />
    </>
  );
}
