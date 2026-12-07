import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { VoiceAssistantDemo } from "./components/VoiceAssistantDemo";
import { CapabilitiesBento } from "./components/CapabilitiesBento";
import { ClinicalProofSection } from "./components/ClinicalProofSection";
import { OnboardingSection } from "./components/OnboardingSection";
import { Footer } from "./components/Footer";
import { LoginModal } from "./components/LoginModal";
import { ClinicianSession } from "./types/clinical";

export default function App() {
  const [session, setSession] = useState<ClinicianSession | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFB] text-[#0F172A]">
      <Navbar
        session={session}
        onOpenLogin={() => setLoginOpen(true)}
        onLogout={() => setSession(null)}
      />

      <main>
        <HeroSection
          onGetStarted={() => scrollToSection("get-started")}
          onJumpToDemo={() => scrollToSection("voice-demo")}
        />
        <VoiceAssistantDemo session={session} />
        <CapabilitiesBento />
        <ClinicalProofSection />
        <OnboardingSection />
      </main>

      <Footer />

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={(nextSession) => setSession(nextSession)}
      />
    </div>
  );
}
