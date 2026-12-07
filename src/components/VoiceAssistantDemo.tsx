import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  Copy,
  FileText,
  HeartHandshake,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Stethoscope,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ClinicianSession,
  TranscriptAnalysisResponse,
  TriageMessage,
  TriageResponse,
} from "../types/clinical";

interface VoiceAssistantDemoProps {
  session: ClinicianSession | null;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const TRIAGE_PRESETS = [
  {
    label: "Sinus fever & penicillin allergy",
    context: "Chart: 38F, documented anaphylaxis to Penicillin, taking Lisinopril 10mg daily.",
    prompt:
      "I have had a high fever of 101.8 for three days, facial pressure, and yellow nasal discharge. Urgent care mentioned starting Amoxicillin, so I wanted to check and book a visit today.",
  },
  {
    label: "Chest tightness on exertion",
    context: "Chart: 58M, hypertension, hyperlipidemia, no known drug allergies.",
    prompt:
      "Since this morning I feel a tight pressure in the center of my chest whenever I walk up stairs, and I feel slightly short of breath.",
  },
  {
    label: "Pediatric ear pain & fever",
    context: "Chart: 6yo child, weight 21kg, up to date on immunizations.",
    prompt:
      "My six-year-old woke up crying at 2 AM pulling his right ear with a fever of 101. Can we get him seen by a pediatrician today?",
  },
];

const SCRIBE_PRESETS = [
  {
    label: "Outpatient Respiratory & Allergy Conflict",
    transcript: `Clinician: Good morning Claire, what brings you into the clinic today?
Patient: Hi Dr. Jenkins. I've had a cough and sinus pain since Tuesday, and my fever hit 101 last night. Honestly I'm a little worried because I have a big trip on Friday.
Clinician: I understand wanting to clear this up quickly. Let's check your lungs and ears. Your chest sounds clear, tympanic membranes are mildly erythematous on the right. Let's start you on Amoxicillin 500 milligrams three times daily for seven days.
Patient: Wait, is Amoxicillin okay? Last time I took Penicillin I broke out in hives and my throat felt tight.
Clinician: Oh, thank you for catching that—let's hold off on Amoxicillin completely and switch to Doxycycline 100 milligrams twice daily instead, and check your pulse ox at 98 percent on room air.`,
  },
  {
    label: "Cardiology Follow-up & Dose Discrepancy",
    transcript: `Clinician: Welcome back. How have your blood pressure readings been at home?
Patient: Pretty steady around 128 over 78, Dr. Tanaka. Though I've felt a bit dizzy standing up fast since the pharmacy refilled my Metoprolol.
Clinician: Let me review the bottle. It says Metoprolol succinate 250 milligrams daily, whereas your discharge summary lists 25 milligrams once daily. Let's stop the 250 milligram bottle immediately, prescribe 25 milligrams daily, and order an orthostatic blood pressure check and basic metabolic panel today.`,
  },
];

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function triageBadgeClasses(level: string): string {
  if (level === "Emergent") {
    return "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]";
  }
  if (level === "Urgent") {
    return "border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]";
  }
  return "border-[#CBD5E1] bg-[#F1F4F7] text-[#0F172A]";
}

export function VoiceAssistantDemo({ session }: VoiceAssistantDemoProps) {
  const [activeMode, setActiveMode] = useState<"triage" | "scribe">("triage");

  // Mode 1: Patient Voice Triage state
  const [messages, setMessages] = useState<TriageMessage[]>([
    {
      role: "assistant",
      text: "Hello, I am the Vesper Clinical voice assistant. Tell me what symptoms you are experiencing or if you would like to schedule an appointment.",
      timestamp: nowTime(),
    },
  ]);
  const [patientContext, setPatientContext] = useState<string>(
    "Chart: Adult outpatient intake, routine triage enabled."
  );
  const [inputText, setInputText] = useState("");
  const [triageData, setTriageData] = useState<TriageResponse | null>(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState<string | null>(null);
  const [voicePlayback, setVoicePlayback] = useState(false);

  // Mode 2: Ambient Clinical Scribe state
  const [transcriptInput, setTranscriptInput] = useState(SCRIBE_PRESETS[0].transcript);
  const [scribeData, setScribeData] = useState<TranscriptAnalysisResponse | null>(null);
  const [scribeLoading, setScribeLoading] = useState(false);
  const [scribeError, setScribeError] = useState<string | null>(null);

  // Shared microphone dictation & clipboard state
  const [isListening, setIsListening] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [copiedSoap, setCopiedSoap] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, triageLoading]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speakText(text: string) {
    if (!voicePlayback || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  function toggleVoicePlayback() {
    const next = !voicePlayback;
    setVoicePlayback(next);
    if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function toggleMicrophone(target: "triage" | "scribe") {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setMicNote(
        "Live browser microphone dictation is unavailable in this browser. You can type or select a clinical scenario below."
      );
      return;
    }

    setMicNote(null);
    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = target === "scribe";
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let captured = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res.isFinal) {
          captured += res[0].transcript + " ";
        }
      }
      const trimmed = captured.trim();
      if (!trimmed) return;

      if (target === "triage") {
        setInputText((prev) => (prev ? `${prev} ${trimmed}` : trimmed));
      } else {
        setTranscriptInput((prev) => (prev ? `${prev}\n${trimmed}` : trimmed));
      }
    };

    recognition.onerror = (ev) => {
      setMicNote(`Microphone notice: ${ev.error}. You can continue typing normally.`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }

  async function submitTriageTurn(
    textToSend: string,
    options?: { contextOverride?: string; selectedSlot?: string }
  ) {
    const cleanText = textToSend.trim();
    if (!cleanText && !options?.selectedSlot) return;

    setTriageError(null);
    const userMsg: TriageMessage = {
      role: "patient",
      text: options?.selectedSlot
        ? `Please book me for ${options.selectedSlot}.`
        : cleanText,
      timestamp: nowTime(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!options?.selectedSlot) {
      setInputText("");
    }
    setTriageLoading(true);

    try {
      const res = await fetch("/api/clinical/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          patientContext: options?.contextOverride ?? patientContext,
          selectedSlot: options?.selectedSlot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to reach clinical triage engine.");
      }

      const typed = data as TriageResponse;
      setTriageData(typed);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: typed.reply,
          timestamp: nowTime(),
        },
      ]);
      speakText(typed.reply);
    } catch (err) {
      setTriageError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setTriageLoading(false);
    }
  }

  function handlePresetClick(preset: (typeof TRIAGE_PRESETS)[number]) {
    setPatientContext(preset.context);
    submitTriageTurn(preset.prompt, { contextOverride: preset.context });
  }

  function resetTriage() {
    setMessages([
      {
        role: "assistant",
        text: "Hello, I am the Vesper Clinical voice assistant. Tell me what symptoms you are experiencing or if you would like to schedule an appointment.",
        timestamp: nowTime(),
      },
    ]);
    setPatientContext("Chart: Adult outpatient intake, routine triage enabled.");
    setTriageData(null);
    setTriageError(null);
    setInputText("");
  }

  async function analyzeTranscript() {
    setScribeError(null);
    setScribeLoading(true);
    try {
      const res = await fetch("/api/clinical/analyze-transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: transcriptInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to analyze clinical transcript.");
      }
      setScribeData(data as TranscriptAnalysisResponse);
    } catch (err) {
      setScribeError(err instanceof Error ? err.message : "Analysis failed.");
    } finally {
      setScribeLoading(false);
    }
  }

  function copySoapNote(soap: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
  }) {
    const formatted = `SUBJECTIVE:\n${soap.subjective}\n\nOBJECTIVE:\n${soap.objective}\n\nASSESSMENT:\n${soap.assessment}\n\nPLAN:\n${soap.plan}`;
    navigator.clipboard?.writeText(formatted).then(() => {
      setCopiedSoap(true);
      setTimeout(() => setCopiedSoap(false), 1800);
    });
  }

  const activeSoap = activeMode === "triage" ? triageData?.soapNote : scribeData?.soapNote;
  const activeErrors = activeMode === "triage" ? triageData?.errorFlags : scribeData?.errorFlags;
  const activeRecs =
    activeMode === "triage" ? triageData?.recommendations : scribeData?.recommendations;

  return (
    <section id="voice-demo" className="border-b border-[#E2E8F0] bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 border-b border-[#E2E8F0] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#0F4C81]">
              Interactive Clinical Workbench
              {session ? ` · Signed in as ${session.name}` : ""}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
              AI Medical Assistant Demo
            </h2>
            <p className="mt-2 text-base text-[#334155]">
              Speak or enter symptoms to run real-time triage and appointment booking,
              or switch to Ambient Clinical Scribe to audit a doctor-patient encounter.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Demo mode"
            className="inline-flex self-start rounded-lg bg-[#F1F4F7] p-1 border border-[#E2E8F0]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === "triage"}
              onClick={() => setActiveMode("triage")}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === "triage"
                  ? "bg-white text-[#0F172A] shadow-sm"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Patient Voice Triage
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === "scribe"}
              onClick={() => setActiveMode("scribe")}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === "scribe"
                  ? "bg-white text-[#0F172A] shadow-sm"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Ambient Clinical Scribe
            </button>
          </div>
        </div>

        {micNote && (
          <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-[#F8FAFB] px-4 py-3 text-sm text-[#334155]">
            {micNote}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Conversation or Transcript Input */}
          <div className="lg:col-span-6 flex flex-col rounded-xl border border-[#E2E8F0] bg-[#F8FAFB]">
            {activeMode === "triage" ? (
              <>
                <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 py-3.5 rounded-t-xl">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F172A]">
                      24/7 Voice Intake &amp; Scheduling
                    </div>
                    <div className="truncate text-xs text-[#64748B]">{patientContext}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={toggleVoicePlayback}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F4F7] transition-colors whitespace-nowrap cursor-pointer"
                      aria-label={voicePlayback ? "Mute voice playback" : "Enable voice playback"}
                    >
                      {voicePlayback ? (
                        <Volume2 className="h-3.5 w-3.5 text-[#0F4C81]" aria-hidden="true" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                      )}
                      {voicePlayback ? "Voice On" : "Voice Off"}
                    </button>
                    <button
                      type="button"
                      onClick={resetTriage}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F4F7] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reset
                    </button>
                  </div>
                </div>

                <div
                  ref={chatScrollRef}
                  className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[420px] min-h-[300px]"
                >
                  {messages.map((msg, idx) => (
                    <div
                      key={`${msg.role}-${idx}`}
                      className={`flex flex-col ${
                        msg.role === "patient" ? "items-end" : "items-start"
                      }`}
                    >
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#64748B]">
                        <span className="font-medium text-[#334155]">
                          {msg.role === "patient" ? "Patient" : "Vesper Agent"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{msg.timestamp}</span>
                      </div>
                      <div
                        className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                          msg.role === "patient"
                            ? "bg-[#0F4C81] text-white"
                            : "border border-[#E2E8F0] bg-white text-[#0F172A]"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {triageLoading && (
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F4C81]" aria-hidden="true" />
                      Evaluating symptoms and updating clinical record...
                    </div>
                  )}

                  {triageData?.bookedAppointment && (
                    <div className="flex items-start gap-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-sm text-[#065F46]">
                      <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <div>
                        <div className="font-semibold">Appointment Confirmed</div>
                        <div className="mt-0.5 text-xs">{triageData.bookedAppointment}</div>
                      </div>
                    </div>
                  )}

                  {triageData &&
                    triageData.suggestedSlots.length > 0 &&
                    !triageData.bookedAppointment && (
                      <div className="space-y-2 pt-1">
                        <div className="text-xs font-medium text-[#64748B]">
                          Available slots — select one to confirm booking:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {triageData.suggestedSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              disabled={triageLoading}
                              onClick={() => submitTriageTurn("", { selectedSlot: slot })}
                              className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:border-[#0F4C81] hover:text-[#0F4C81] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                </div>

                <div className="border-t border-[#E2E8F0] bg-white p-4 rounded-b-xl space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#64748B]">Try scenario:</span>
                    {TRIAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        disabled={triageLoading}
                        onClick={() => handlePresetClick(preset)}
                        className="rounded-md border border-[#E2E8F0] bg-[#F8FAFB] px-2.5 py-1 text-xs font-medium text-[#334155] hover:border-[#0F4C81] hover:text-[#0F172A] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {triageError && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
                    >
                      {triageError}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitTriageTurn(inputText);
                    }}
                    className="flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleMicrophone("triage")}
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        isListening
                          ? "border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]"
                          : "border-[#E2E8F0] bg-[#F8FAFB] text-[#334155] hover:text-[#0F172A]"
                      }`}
                      aria-label={isListening ? "Stop voice dictation" : "Start voice dictation"}
                      title={isListening ? "Stop dictation" : "Dictate via microphone"}
                    >
                      {isListening ? (
                        <MicOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Mic className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={
                        isListening
                          ? "Listening via microphone..."
                          : "Describe symptoms, medications, or ask to book a visit..."
                      }
                      className="h-10 flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
                    />

                    <button
                      type="submit"
                      disabled={triageLoading || !inputText.trim()}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0F4C81] px-4 text-xs font-semibold text-white hover:bg-[#0B3B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      Send
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 py-3.5 rounded-t-xl">
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A]">
                      Encounter Audio Transcript
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Dictate or load a doctor-patient consultation to audit
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMicrophone("scribe")}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isListening
                        ? "border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]"
                        : "border-[#E2E8F0] bg-[#F8FAFB] text-[#0F172A] hover:bg-[#F1F4F7]"
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Stop Mic
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5 text-[#0F4C81]" aria-hidden="true" />
                        Dictate
                      </>
                    )}
                  </button>
                </div>

                <div className="flex-1 p-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#64748B]">Sample encounters:</span>
                    {SCRIBE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setTranscriptInput(preset.transcript)}
                        className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#334155] hover:border-[#0F4C81] hover:text-[#0F172A] transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={transcriptInput}
                    onChange={(e) => setTranscriptInput(e.target.value)}
                    rows={11}
                    aria-label="Doctor-patient encounter transcript"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#64748B]"
                  />

                  {scribeError && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
                    >
                      {scribeError}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-[#64748B] tabular-nums">
                      {transcriptInput.trim().split(/\s+/).filter(Boolean).length} words
                    </span>
                    <button
                      type="button"
                      disabled={scribeLoading || transcriptInput.trim().length < 15}
                      onClick={analyzeTranscript}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0F4C81] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {scribeLoading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          Analyzing Encounter...
                        </>
                      ) : (
                        <>
                          <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                          Analyze Encounter
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Live Clinical Intelligence Output */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {/* Diarized Transcript (Scribe mode) or Triage & Sentiment Strip */}
            {activeMode === "scribe" && scribeData?.diarizedLines && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFB] p-5">
                <div className="text-xs font-semibold tracking-wide text-[#0F4C81]">
                  Real-Time Diarized Transcript
                </div>
                <div className="mt-3 space-y-2.5 max-h-52 overflow-y-auto pr-1">
                  {scribeData.diarizedLines.map((line, idx) => (
                    <div key={`${line.timestamp}-${idx}`} className="flex gap-3 text-sm">
                      <span className="font-mono text-xs text-[#64748B] tabular-nums pt-0.5 shrink-0">
                        {line.timestamp}
                      </span>
                      <div>
                        <span className="font-semibold text-[#0F172A] mr-2">
                          {line.speaker}:
                        </span>
                        <span className="text-[#334155]">{line.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sentiment & Triage Status */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <HeartHandshake className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                  Patient Sentiment &amp; Triage Monitor
                </div>
                {activeMode === "triage" && triageData && (
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${triageBadgeClasses(
                      triageData.triageLevel
                    )}`}
                  >
                    Triage: {triageData.triageLevel}
                  </span>
                )}
              </div>

              {activeMode === "triage" && triageData ? (
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span>
                      Detected Tone:{" "}
                      <strong className="text-[#0F172A]">{triageData.sentiment.tone}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Confidence: {triageData.sentiment.confidenceLabel}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#334155]">
                    {triageData.sentiment.clinicianGuidance}
                  </p>
                </div>
              ) : activeMode === "scribe" && scribeData ? (
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span>
                      Tone: <strong className="text-[#0F172A]">{scribeData.sentiment.tone}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Shift: {scribeData.sentiment.trajectory}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#334155]">
                    {scribeData.sentiment.clinicianGuidance}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#64748B]">
                  Send a symptom message or click Analyze Encounter to monitor patient emotion,
                  triage urgency, and clinician empathy guidance in real time.
                </p>
              )}
            </div>

            {/* Clinical Error Detection & Context-Aware Recommendations */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <AlertTriangle className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                  Clinical Error Detection
                </div>
                {activeErrors && activeErrors.length > 0 ? (
                  <ul className="mt-3 space-y-3">
                    {activeErrors.map((flag, idx) => (
                      <li key={`${flag.title}-${idx}`} className="border-t border-[#F1F4F7] pt-2.5 first:border-t-0 first:pt-0">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span
                            className={
                              flag.severity === "Critical"
                                ? "text-[#991B1B]"
                                : "text-[#92400E]"
                            }
                          >
                            {flag.severity}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                          <span className="text-[#0F172A]">{flag.title}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                          {flag.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
                    {triageData || scribeData
                      ? "No medication conflicts, allergy contradictions, or dosing discrepancies detected."
                      : "Flags contraindications, allergy conflicts, and dosage mismatches automatically."}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <Stethoscope className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                  Context-Aware Recommendations
                </div>
                {activeRecs && activeRecs.length > 0 ? (
                  <ul className="mt-3 space-y-3">
                    {activeRecs.map((rec, idx) => (
                      <li key={`${rec.suggestion}-${idx}`} className="border-t border-[#F1F4F7] pt-2.5 first:border-t-0 first:pt-0">
                        <div className="text-xs font-semibold text-[#0F4C81]">
                          {rec.category}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-[#0F172A]">
                          {rec.suggestion}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                          {rec.rationale}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
                    Surfaces evidence-based differential considerations and next-step workups
                    grounded in the conversation.
                  </p>
                )}
              </div>
            </div>

            {/* Summarized Case Notes (SOAP) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFB] p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <FileText className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                  Summarized Case Notes (SOAP)
                </div>
                {activeSoap && (
                  <button
                    type="button"
                    onClick={() => copySoapNote(activeSoap)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F1F4F7] transition-colors cursor-pointer"
                  >
                    {copiedSoap ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#065F46]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                        Copy SOAP
                      </>
                    )}
                  </button>
                )}
              </div>

              {activeSoap ? (
                <dl className="mt-3.5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-[#0F172A]">Subjective</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#334155]">
                      {activeSoap.subjective}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0F172A]">Objective</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#334155]">
                      {activeSoap.objective}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0F172A]">Assessment</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#334155]">
                      {activeSoap.assessment}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0F172A]">Plan</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#334155]">
                      {activeSoap.plan}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
                  Structured Subjective, Objective, Assessment, and Plan summary builds
                  automatically as the clinical conversation unfolds.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
