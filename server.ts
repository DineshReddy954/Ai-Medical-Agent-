import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = "gemini-4-hydrogen";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return {
      status: 503,
      message:
        "AI service key is missing. Please configure GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Rate limit reached on the AI service. Please wait a moment and try again.",
    };
  }
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message:
        "AI service authorization failed. Please verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  return {
    status: 500,
    message: raw || "Unable to complete clinical AI request.",
  };
}

interface TriageMessage {
  role: "patient" | "assistant";
  text: string;
}

const triageResponseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        "Empathetic, clear medical voice assistant response to the patient. Include clarifying symptom questions or confirm an appointment booking when a slot is selected. Keep concise (2-4 sentences) so it sounds natural spoken aloud.",
    },
    triageLevel: {
      type: Type.STRING,
      description: "One of: Routine, Urgent, Emergent",
    },
    suggestedSlots: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Up to 3 realistic upcoming clinic appointment slots formatted like 'Today · 2:30 PM — Dr. S. Jenkins' when appropriate.",
    },
    bookedAppointment: {
      type: Type.STRING,
      description:
        "Empty string if not yet booked, or confirmed booking summary if the user selected or requested a specific slot.",
    },
    sentiment: {
      type: Type.OBJECT,
      properties: {
        tone: {
          type: Type.STRING,
          description: "Primary patient emotional state, e.g., Anxious, Concerned, Reassured, Calm, Distressed",
        },
        confidenceLabel: {
          type: Type.STRING,
          description: "Confidence level: High, Moderate, or Low",
        },
        clinicianGuidance: {
          type: Type.STRING,
          description: "1 concise sentence advising the clinician on empathetic communication.",
        },
      },
      required: ["tone", "confidenceLabel", "clinicianGuidance"],
    },
    errorFlags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          severity: {
            type: Type.STRING,
            description: "Critical or Review",
          },
          title: {
            type: Type.STRING,
            description: "Short clinical discrepancy or safety alert title",
          },
          detail: {
            type: Type.STRING,
            description: "Brief explanation of the detected conflict, missing dose, allergy, or red flag.",
          },
        },
        required: ["severity", "title", "detail"],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: "e.g. Differential, Diagnostic Workup, Medication Check, Follow-up",
          },
          suggestion: {
            type: Type.STRING,
            description: "Concrete clinical recommendation",
          },
          rationale: {
            type: Type.STRING,
            description: "Brief clinical reasoning grounded in the dialogue",
          },
        },
        required: ["category", "suggestion", "rationale"],
      },
    },
    soapNote: {
      type: Type.OBJECT,
      properties: {
        subjective: { type: Type.STRING },
        objective: { type: Type.STRING },
        assessment: { type: Type.STRING },
        plan: { type: Type.STRING },
      },
      required: ["subjective", "objective", "assessment", "plan"],
    },
  },
  required: [
    "reply",
    "triageLevel",
    "suggestedSlots",
    "bookedAppointment",
    "sentiment",
    "errorFlags",
    "recommendations",
    "soapNote",
  ],
};

const transcriptAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    diarizedLines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          speaker: {
            type: Type.STRING,
            description: "Clinician or Patient",
          },
          timestamp: {
            type: Type.STRING,
            description: "MM:SS format timestamp",
          },
          text: {
            type: Type.STRING,
          },
        },
        required: ["speaker", "timestamp", "text"],
      },
    },
    errorFlags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          severity: {
            type: Type.STRING,
            description: "Critical or Review",
          },
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
        },
        required: ["severity", "title", "detail"],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          rationale: { type: Type.STRING },
        },
        required: ["category", "suggestion", "rationale"],
      },
    },
    sentiment: {
      type: Type.OBJECT,
      properties: {
        tone: { type: Type.STRING },
        trajectory: { type: Type.STRING },
        clinicianGuidance: { type: Type.STRING },
      },
      required: ["tone", "trajectory", "clinicianGuidance"],
    },
    soapNote: {
      type: Type.OBJECT,
      properties: {
        subjective: { type: Type.STRING },
        objective: { type: Type.STRING },
        assessment: { type: Type.STRING },
        plan: { type: Type.STRING },
      },
      required: ["subjective", "objective", "assessment", "plan"],
    },
  },
  required: [
    "diarizedLines",
    "errorFlags",
    "recommendations",
    "sentiment",
    "soapNote",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/clinical/triage", async (req, res) => {
    try {
      const body = req.body as {
        messages?: TriageMessage[];
        patientContext?: string;
        selectedSlot?: string;
      };

      const messages = Array.isArray(body?.messages) ? body.messages : [];
      if (messages.length === 0 && !body?.selectedSlot) {
        res.status(400).json({ error: "Please enter a symptom or message to begin triage." });
        return;
      }

      const ai = getAiClient();
      const conversationText = messages
        .map((m) => `${m.role === "patient" ? "Patient" : "Voice Agent"}: ${m.text}`)
        .join("\n");

      const prompt = [
        body?.patientContext ? `Patient chart context: ${body.patientContext}` : "",
        body?.selectedSlot ? `Patient selected appointment slot: ${body.selectedSlot}` : "",
        "Conversation transcript:",
        conversationText || "(Patient initiated booking)",
      ]
        .filter(Boolean)
        .join("\n\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            "You are Vesper Clinical's 24/7 AI Medical Voice Agent assisting patients with symptom triage, appointment scheduling, and ambient clinical documentation for physicians. Be warm, empathetic, clinically rigorous, and concise in 'reply' (2-4 clear sentences suitable for voice playback). Always screen for red flags; if emergent symptoms are present (e.g., crushing chest pain radiating to arm/jaw, severe dyspnea, neurological deficits), set triageLevel to 'Emergent' and advise immediate emergency evaluation. Flag any allergies, dosage inconsistencies, or contraindications in errorFlags. Populate recommendations and soapNote strictly based on stated clinical facts without fabricating vitals.",
          responseMimeType: "application/json",
          responseSchema: triageResponseSchema,
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/clinical/analyze-transcript", async (req, res) => {
    try {
      const body = req.body as { transcript?: string };
      const transcript = (body?.transcript || "").trim();

      if (transcript.length < 15) {
        res.status(400).json({
          error: "Please enter or dictate a longer clinical conversation to analyze.",
        });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this doctor-patient clinical encounter transcript:\n\n${transcript}`,
        config: {
          systemInstruction:
            "You are Vesper Clinical's Ambient Clinical Intelligence Engine. Convert raw encounter text into clean speaker-diarized lines (Clinician / Patient with MM:SS timestamps), detect clinical errors/inconsistencies (such as allergy conflicts, medication dosing errors, contradictory history, or missed red-flag workups), provide context-aware clinical recommendations, assess patient sentiment & tone with empathetic communication advice, and synthesize a structured SOAP note (Subjective, Objective, Assessment, Plan).",
          responseMimeType: "application/json",
          responseSchema: transcriptAnalysisSchema,
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/clinic/onboarding", (req, res) => {
    const body = req.body as {
      fullName?: string;
      workEmail?: string;
      organization?: string;
      ehrSystem?: string;
      clinicianCount?: string;
    };

    const fullName = (body?.fullName || "").trim();
    const workEmail = (body?.workEmail || "").trim();
    const organization = (body?.organization || "").trim();

    if (!fullName || !organization || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      res.status(400).json({
        error: "Please provide your name, clinic organization, and a valid work email address.",
      });
      return;
    }

    res.json({
      confirmed: true,
      requestId: `VC-${Date.now().toString().slice(-6)}`,
      fullName,
      workEmail,
      organization,
      ehrSystem: body?.ehrSystem || "Epic",
      clinicianCount: body?.clinicianCount || "10–50 clinicians",
      message: `Sandbox provisioning scheduled for ${organization}. Onboarding details sent to ${workEmail}.`,
    });
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*all", (_req, res) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Production build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vesper Clinical server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
