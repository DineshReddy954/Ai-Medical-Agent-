import { useState } from "react";
import { ShieldCheck } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Dr. S. Jenkins, MD",
    role: "Medical Director, Internal Medicine",
    organization: "Harbor Health Outpatient Clinic",
    avatar: "/src/assets/images/clinician_portrait_elena_1796622212344.jpg",
    outcome: "Saved 95 minutes per physician daily across 24 providers",
    quote:
      "Before deploying Vesper Clinical, our primary care team spent two hours every evening finishing notes. Now our ambient transcripts, allergy checks, and draft SOAP summaries are ready before the patient reaches the front desk.",
  },
  {
    name: "Dr. K. Tanaka, MD",
    role: "Chief of Cardiology",
    organization: "City Hospital Medical Group",
    avatar: "/src/assets/images/clinician_portrait_marcus_1796622214305.jpg",
    outcome: "Caught 38 dosage discrepancies in first 90 days",
    quote:
      "Voice-first triage cut overnight nurse callback bottlenecks in half, and real-time error detection routinely flags beta-blocker or anticoagulant dosing mismatches during medication reconciliation.",
  },
];

const COMPLIANCE_ITEMS = [
  {
    title: "HIPAA & BAA Ready",
    detail: "End-to-end TLS 1.3 transport and AES-256 encryption at rest with signed Business Associate Agreements.",
  },
  {
    title: "Zero Audio Retention",
    detail: "Configurable ephemeral audio processing discards raw voice streams immediately after diarized transcription.",
  },
  {
    title: "HL7 FHIR & EHR Sync",
    detail: "Structured SOAP notes and booked intake slots map directly into Epic, Athenahealth, and eClinicalWorks.",
  },
];

export function ClinicalProofSection() {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  return (
    <section
      id="clinical-proof"
      className="border-b border-[#E2E8F0] bg-white py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#0F4C81]">
            Verified Outpatient Outcomes
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
            Trusted by Practicing Physicians &amp; Care Teams
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.name}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFB] p-7"
            >
              <div>
                <div className="text-sm font-semibold text-[#0F4C81]">
                  {item.outcome}
                </div>
                <blockquote className="mt-3 text-base leading-relaxed text-[#0F172A]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-6 flex items-center gap-3.5 border-t border-[#E2E8F0] pt-5">
                {!failedAvatars[item.name] ? (
                  <img
                    src={item.avatar}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedAvatars((prev) => ({ ...prev, [item.name]: true }))
                    }
                    className="h-12 w-12 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0F172A]">
                    {item.name.slice(0, 2)}
                  </div>
                )}
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">{item.name}</div>
                  <div className="text-xs text-[#64748B]">
                    {item.role} · {item.organization}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-10 md:grid-cols-3">
          {COMPLIANCE_ITEMS.map((item) => (
            <div key={item.title} className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#0F4C81] shrink-0" aria-hidden="true" />
                {item.title}
              </div>
              <p className="text-sm leading-relaxed text-[#64748B]">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
