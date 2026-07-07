import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { LogoMarquee } from "./components/LogoMarquee";
import { Features } from "./components/Features";
import { HowItWorks } from "./components/HowItWorks";
import { Benefits } from "./components/Benefits";
import { Screenshots } from "./components/Screenshots";
import { Statistics } from "./components/Statistics";
import { Testimonials } from "./components/Testimonials";
import { WhyChoose } from "./components/WhyChoose";
import { FAQ } from "./components/FAQ";
import { DownloadCTA } from "./components/DownloadCTA";
import { Newsletter } from "./components/Newsletter";
import { Footer } from "./components/Footer";
import { BackgroundFX } from "./components/BackgroundFX";
import { CursorGlow, ScrollProgress, BackToTop } from "./components/FX";

function App() {
  return (
    <div className="relative min-h-screen">
      <BackgroundFX />
      <div className="noise-layer" />
      <CursorGlow />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <LogoMarquee />
        <Features />
        <HowItWorks />
        <Benefits />
        <Screenshots />
        <Statistics />
        <Testimonials />
        <WhyChoose />
        <FAQ />
        <DownloadCTA />
        <Newsletter />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

export default App;
