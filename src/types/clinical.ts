export interface TriageMessage {
  role: "patient" | "assistant";
  text: string;
  timestamp: string;
}

export interface ClinicalErrorFlag {
  severity: "Critical" | "Review";
  title: string;
  detail: string;
}

export interface ClinicalRecommendation {
  category: string;
  suggestion: string;
  rationale: string;
}

export interface SoapNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface TriageResponse {
  reply: string;
  triageLevel: "Routine" | "Urgent" | "Emergent";
  suggestedSlots: string[];
  bookedAppointment: string;
  sentiment: {
    tone: string;
    confidenceLabel: string;
    clinicianGuidance: string;
  };
  errorFlags: ClinicalErrorFlag[];
  recommendations: ClinicalRecommendation[];
  soapNote: SoapNote;
}

export interface DiarizedLine {
  speaker: "Clinician" | "Patient";
  timestamp: string;
  text: string;
}

export interface TranscriptAnalysisResponse {
  diarizedLines: DiarizedLine[];
  errorFlags: ClinicalErrorFlag[];
  recommendations: ClinicalRecommendation[];
  sentiment: {
    tone: string;
    trajectory: string;
    clinicianGuidance: string;
  };
  soapNote: SoapNote;
}

export interface ClinicianSession {
  name: string;
  email: string;
  specialty: string;
}
