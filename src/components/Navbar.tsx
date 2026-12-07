import { ClinicianSession } from "../types/clinical";

interface NavbarProps {
  session: ClinicianSession | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export function Navbar({ session, onOpenLogin, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#F8FAFB]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          Vesper Clinical
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#334155]"
        >
          <a
            href="#voice-demo"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Voice Demo
          </a>
          <a
            href="#capabilities"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Capabilities
          </a>
          <a
            href="#clinical-proof"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Clinical Proof
          </a>
          <a
            href="#get-started"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Deployment
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          {session ? (
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F4F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={`Signed in as ${session.email}`}
            >
              {session.name} · Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="rounded-lg bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
