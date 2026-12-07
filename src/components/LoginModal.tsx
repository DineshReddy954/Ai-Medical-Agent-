import { FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";
import { ClinicianSession } from "../types/clinical";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (session: ClinicianSession) => void;
}

export function LoginModal({ isOpen, onClose, onLogin }: LoginModalProps) {
  const [name, setName] = useState("Dr. S. Jenkins");
  const [email, setEmail] = useState("s.jenkins@harborhealth.org");
  const [specialty, setSpecialty] = useState("Internal Medicine");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter your clinician name and a valid clinical email address.");
      return;
    }
    onLogin({
      name: name.trim(),
      email: email.trim(),
      specialty,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2
              id="login-modal-title"
              className="font-display text-lg font-bold text-[#0F172A]"
            >
              Clinician Portal Login
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Sign in to personalize the AI Medical Assistant Workbench.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F4F7] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-name"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Clinician Name
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Clinical Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="login-specialty"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Department / Specialty
            </label>
            <select
              id="login-specialty"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A]"
            >
              <option value="Internal Medicine">Internal Medicine</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Urgent Care">Urgent Care</option>
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F1F4F7] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F4C81] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66] transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
