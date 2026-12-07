import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Mic, Stethoscope } from "lucide-react";

const TRANSCRIPT_SAMPLE = [
  {
    time: "00:14",
    speaker: "Dr. S. Jenkins",
    line: "How long have the headaches and morning dizziness been happening?",
  },
  {
    time: "00:22",
    speaker: "Claire M.",
    line: "About ten days, mostly right after taking my blood pressure medication.",
  },
  {
    time: "00:34",
    speaker: "Dr. S. Jenkins",
    line: "Let's check your orthostatic readings and verify the pharmacy dosage label.",
  },
];

const CLINICAL_THREADS = [
  {
    name: "Dr. S. Jenkins",
    role: "Internal Medicine",
    avatar: "/src/assets/images/clinician_portrait_elena_1796622212344.jpg",
    message: "Orthostatic vitals show 18 mmHg systolic drop on standing.",
    tag: "Vitals Confirmed",
  },
  {
    name: "Dr. K. Tanaka",
    role: "Cardiology Consult",
    avatar: "/src/assets/images/clinician_portrait_marcus_1796622214305.jpg",
    message: "Hold morning ACE inhibitor; order BMP & 12-lead ECG before refill.",
    tag: "Suggested Plan",
  },
];

export function CapabilitiesBento() {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  function markFailed(key: string) {
    setFailedAvatars((prev) => ({ ...prev, [key]: true }));
  }

  return (
    <section id="capabilities" className="border-b border-[#E2E8F0] bg-[#F8FAFB] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#0F4C81]">
            Clinical Intelligence Architecture
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
            Built for Every Moment of the Patient Encounter
          </h2>
          <p className="mt-3 text-base text-[#334155]">
            Five coordinated clinical models turn spoken conversations into verified
            medical documentation without pulling clinicians away from the patient.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 01. AI Medical Transcription */}
          <article className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  01. AI Medical Transcription
                </h3>
                <Mic className="h-4 w-4 text-[#0F4C81] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Convert doctor-patient conversations into accurate medical transcripts in
                real-time, with speaker diarization and clinical terminology normalization.
              </p>
            </div>

            <div className="mt-6 border-t border-[#E2E8F0] pt-5 space-y-3">
              {TRANSCRIPT_SAMPLE.map((entry) => (
                <div key={entry.time} className="flex items-start gap-3 text-sm">
                  <span className="font-mono text-xs text-[#64748B] tabular-nums pt-0.5 shrink-0">
                    {entry.time}
                  </span>
                  <p className="text-[#334155]">
                    <span className="font-semibold text-[#0F172A]">{entry.speaker}: </span>
                    {entry.line}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* 02. Clinical Error Detection */}
          <article className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  02. Clinical Error Detection
                </h3>
                <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                AI flags inconsistencies and possible medical errors in transcribed
                content before orders are signed.
              </p>
            </div>

            <div className="mt-6 border-t border-[#E2E8F0] pt-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="text-[#991B1B]">Critical</span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                  <span className="text-[#0F172A]">Penicillin Cross-Reactivity</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  Amoxicillin 500mg spoken in plan conflicts with documented Penicillin
                  anaphylaxis in patient allergy chart.
                </p>
              </div>
              <div className="border-t border-[#F1F4F7] pt-3">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="text-[#92400E]">Review</span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                  <span className="text-[#0F172A]">10x Dosage Mismatch</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  Patient reported 250mg Metoprolol bottle vs. 25mg discharge order.
                </p>
              </div>
            </div>
          </article>

          {/* 03. Context-Aware Recommendations */}
          <article className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  03. Context-Aware Recommendations
                </h3>
                <Stethoscope className="h-4 w-4 text-[#0F4C81] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Provide contextual treatment or diagnosis suggestions based on
                conversations, active medications, and clinical guidelines.
              </p>
            </div>

            <div className="mt-6 border-t border-[#E2E8F0] pt-5 space-y-4">
              {CLINICAL_THREADS.map((item) => (
                <div key={item.name} className="flex items-start gap-3">
                  {!failedAvatars[item.name] ? (
                    <img
                      src={item.avatar}
                      alt={`${item.name}, ${item.role}`}
                      referrerPolicy="no-referrer"
                      onError={() => markFailed(item.name)}
                      className="h-10 w-10 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F1F4F7] text-xs font-semibold text-[#0F172A]">
                      {item.name.slice(0, 2)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-[#0F172A]">{item.name}</span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                      <span className="text-[#64748B]">{item.tag}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                      {item.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* 04. Patient Sentiment Monitoring */}
          <article className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  04. Patient Sentiment Monitoring
                </h3>
                <CheckCircle2 className="h-4 w-4 text-[#0F4C81] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Analyze patient tone and emotion to assist doctors with empathetic
                communication, pacing, and clear reassurance during anxious visits.
              </p>
            </div>

            <div className="mt-6 border-t border-[#E2E8F0] pt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5 shrink-0">
                {!failedAvatars["Claire"] ? (
                  <img
                    src="/src/assets/images/patient_portrait_claire_1796622213547.jpg"
                    alt="Patient portrait during follow-up telehealth visit"
                    referrerPolicy="no-referrer"
                    onError={() => markFailed("Claire")}
                    className="h-14 w-14 rounded-full object-cover border border-[#E2E8F0]"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F1F4F7] text-sm font-semibold text-[#0F172A]">
                    CM
                  </div>
                )}
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">Claire M.</div>
                  <div className="text-xs text-[#64748B]">
                    Concerned → Reassured
                  </div>
                </div>
              </div>

              <div className="flex-1 border-t border-[#F1F4F7] pt-3 sm:border-t-0 sm:border-l sm:border-[#E2E8F0] sm:pl-5 sm:pt-0">
                <div className="text-xs font-semibold text-[#0F4C81]">
                  Clinician Empathy Guidance
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  Patient hesitation increased around Friday travel plans. Acknowledge
                  recovery timeline directly before explaining antibiotic adjustment.
                </p>
              </div>
            </div>
          </article>

          {/* 05. Summarized Case Notes */}
          <article className="lg:col-span-12 rounded-xl border border-[#E2E8F0] bg-white p-7">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                    05. Summarized Case Notes
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
                  Automatically generate brief, actionable summaries of medical
                  discussions structured into Subjective, Objective, Assessment, and Plan
                  sections ready for EHR sign-off.
                </p>
                <div className="mt-4 text-xs text-[#64748B]">
                  14-min spoken encounter · Formatted in 3.2 seconds
                </div>
              </div>

              <dl className="lg:col-span-8 grid grid-cols-1 gap-5 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                <div>
                  <dt className="text-xs font-semibold text-[#0F172A]">Subjective</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#334155]">
                    3-day progressive sinus pressure, cough, fever to 101°F. Documented
                    Penicillin allergy (hives, throat tightness).
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#0F172A]">Objective</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#334155]">
                    SpO2 98% RA, lungs clear to auscultation bilaterally, mild right
                    tympanic erythema noted.
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#0F172A]">Assessment</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#334155]">
                    Acute bacterial rhinosinusitis; Penicillin anaphylaxis history
                    confirmed during encounter.
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#0F172A]">Plan</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#334155]">
                    Initiate Doxycycline 100mg PO BID x 7 days. Return precautions
                    reviewed; telehealth check-in scheduled in 72 hours.
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
