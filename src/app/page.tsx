import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { AmbienceSection } from "@/components/landing/AmbienceSection";
import { MenuShowcaseSection } from "@/components/landing/MenuShowcaseSection";
import { EventsSection } from "@/components/landing/EventsSection";
import { LocationSection } from "@/components/landing/LocationSection";
import { ContactFooterSection } from "@/components/landing/ContactFooterSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1E2822]">
      <LandingNavbar />
      <main>
        <HeroSection />
        <AboutSection />
        <AmbienceSection />
        <MenuShowcaseSection />
        <EventsSection />
        <LocationSection />
      </main>
      <ContactFooterSection />
    </div>
  );
}
