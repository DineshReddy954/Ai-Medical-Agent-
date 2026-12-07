import { useState } from "react";
import { ArrowRight, Mic } from "lucide-react";

interface HeroSectionProps {
  onGetStarted: () => void;
  onJumpToDemo: () => void;
}

const PROOF_METRICS = [
  {
    value: "42 sec",
    label: "Median symptom triage to confirmed booking across 24/7 voice intake",
  },
  {
    value: "99.2%",
    label: "Allergy & dosage discrepancy catch rate in 12,400+ audited encounters",
  },
  {
    value: "−64%",
    label: "After-hours physician charting time across 18 outpatient clinics",
  },
  {
    value: "30+ langs",
    label: "Real-time spoken patient intake with zero hold queue",
  },
];

export function HeroSection({ onGetStarted, onJumpToDemo }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section id="top" className="border-b border-[#E2E8F0] bg-[#F8FAFB]">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#0F4C81]">
                HIPAA-Ready Clinical Voice Automation · Outpatient &amp; Telehealth
              </p>

              <h1
                className="mt-4 font-display font-bold tracking-tight text-[#0F172A] leading-[1.08]"
                style={{ fontSize: "clamp(2.25rem, 4vw, 3.5rem)" }}
              >
                Transform Healthcare with AI Medical Voice Agents
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#334155] sm:text-lg">
                Provide 24/7 intelligent medical support using conversational AI.
                Triage symptoms, book appointments, and deliver empathetic care with
                voice-first automation.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F4C81] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B3B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onJumpToDemo}
                className="inline-flex items-center gap-2 px-2 py-2 text-sm font-semibold text-[#0F172A] hover:text-[#0F4C81] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                AI Medical Assistant Demo
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F4F7] sm:h-96 lg:h-full lg:min-h-[380px]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_clinical_consultation_1796622213174.jpg"
                  alt="Physician speaking with a patient in a sunlit modern consultation room with a tabletop voice microphone"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F1F4F7] to-[#E2E8F0] p-8 text-center">
                  <Mic className="h-10 w-10 text-[#0F4C81]" aria-hidden="true" />
                  <p className="mt-3 font-display text-base font-semibold text-[#0F172A]">
                    Voice-First Clinical Consultation
                  </p>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Ambient transcription, safety checks, and patient triage
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROOF_METRICS.map((item) => (
            <div key={item.value} className="space-y-1.5">
              <div className="font-mono text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
                {item.value}
              </div>
              <p className="text-sm leading-snug text-[#64748B]">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
