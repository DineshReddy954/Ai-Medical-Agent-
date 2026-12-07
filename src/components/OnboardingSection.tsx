import { FormEvent, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

interface OnboardingResult {
  requestId: string;
  organization: string;
  workEmail: string;
  message: string;
}

export function OnboardingSection() {
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [ehrSystem, setEhrSystem] = useState("Epic");
  const [clinicianCount, setClinicianCount] = useState("10–50 clinicians");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<OnboardingResult | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !organization.trim()) {
      setError("Please enter your name and clinic organization.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      setError("Please enter a valid work email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/clinic/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          workEmail: workEmail.trim(),
          organization: organization.trim(),
          ehrSystem,
          clinicianCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit clinic deployment request.");
      }
      setSubmitted(data as OnboardingResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="get-started" className="bg-[#F8FAFB] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#0F4C81]">
              Clinic Deployment
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
              Launch Voice Triage &amp; Ambient Scribing in Your Clinic
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#334155]">
              Request a HIPAA-ready sandbox tailored to your specialty, phone tree, and
              EHR workflow. Implementation engineers configure your pilot in under 5
              business days.
            </p>
            <dl className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-6 text-sm">
              <div>
                <dt className="font-semibold text-[#0F172A]">24/7 Inbound Patient Triage</dt>
                <dd className="text-[#64748B]">
                  Answers calls in under 1 second and books directly into open provider slots.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0F172A]">Real-Time Safety Auditing</dt>
                <dd className="text-[#64748B]">
                  Cross-checks spoken orders against active allergies and medication lists.
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-7">
            {submitted ? (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2.5 text-[#065F46]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="font-display text-lg font-semibold text-[#0F172A]">
                    Clinic Sandbox Request Confirmed
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#334155]">
                  {submitted.message}
                </p>
                <div className="flex flex-wrap items-center gap-4 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                  <span className="font-mono tabular-nums">
                    Reference: {submitted.requestId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Organization: {submitted.organization}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    setFullName("");
                    setWorkEmail("");
                    setOrganization("");
                  }}
                  className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFB] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F4F7] transition-colors cursor-pointer"
                >
                  Submit Another Clinic Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="clinic-full-name"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Full Name
                    </label>
                    <input
                      id="clinic-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Elena Vance"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="clinic-work-email"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Work Email
                    </label>
                    <input
                      id="clinic-work-email"
                      type="email"
                      required
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder="elena.vance@harborhealth.org"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="clinic-org"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Clinic or Health System
                  </label>
                  <input
                    id="clinic-org"
                    type="text"
                    required
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Harbor Health Outpatient Group"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="clinic-ehr"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Primary EHR System
                    </label>
                    <select
                      id="clinic-ehr"
                      value={ehrSystem}
                      onChange={(e) => setEhrSystem(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A]"
                    >
                      <option value="Epic">Epic</option>
                      <option value="Athenahealth">Athenahealth</option>
                      <option value="eClinicalWorks">eClinicalWorks</option>
                      <option value="Oracle Health (Cerner)">Oracle Health (Cerner)</option>
                      <option value="Other / Custom FHIR">Other / Custom FHIR</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="clinic-size"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Clinician Team Size
                    </label>
                    <select
                      id="clinic-size"
                      value={clinicianCount}
                      onChange={(e) => setClinicianCount(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A]"
                    >
                      <option value="1–9 clinicians">1–9 clinicians</option>
                      <option value="10–50 clinicians">10–50 clinicians</option>
                      <option value="51–250 clinicians">51–250 clinicians</option>
                      <option value="250+ enterprise network">250+ enterprise network</option>
                    </select>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
                  >
                    {error}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F4C81] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B3B66] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    Request Clinic Sandbox
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
