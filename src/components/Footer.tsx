export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-display text-base font-bold text-[#0F172A]">
            Vesper Clinical
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Voice-first clinical support and ambient documentation · Clinical decision
            support outputs require licensed clinician review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#334155]">
          <a href="#voice-demo" className="hover:text-[#0F172A] transition-colors">
            Voice Demo
          </a>
          <a href="#capabilities" className="hover:text-[#0F172A] transition-colors">
            Capabilities
          </a>
          <a href="#clinical-proof" className="hover:text-[#0F172A] transition-colors">
            Clinical Proof
          </a>
          <a href="#get-started" className="hover:text-[#0F172A] transition-colors">
            Deployment
          </a>
          <a
            href="mailto:clinical@vesperhealth.example"
            className="text-[#0F4C81] hover:underline underline-offset-4"
          >
            clinical@vesperhealth.example
          </a>
        </div>
      </div>
    </footer>
  );
}
