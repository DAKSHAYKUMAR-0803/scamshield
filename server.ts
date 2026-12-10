import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

interface AnalyzeRequestBody {
  message?: string;
  channel?: "SMS" | "WhatsApp" | "Email" | "sms" | "whatsapp" | "email";
  sensitivity?: "Balanced" | "Strict";
  guardrails?: {
    linkReputation?: boolean;
    urgencyGuard?: boolean;
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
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

async function handleAnalyzeWithGemini(body: AnalyzeRequestBody) {
  const message = (body.message ?? "").trim();
  if (!message) {
    return { status: 400, payload: { error: "Message text is required for analysis." } };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      payload: {
        error:
          "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or enable Local-Only Message Processing.",
      },
    };
  }

  const channel = body.channel ?? "SMS";
  const sensitivity = body.sensitivity ?? "Balanced";
  const linkReputation = body.guardrails?.linkReputation ?? true;
  const urgencyGuard = body.guardrails?.urgencyGuard ?? true;

  const systemInstruction = [
    "You are ScamShield, a consumer digital safety analyst evaluating suspicious SMS, WhatsApp, and email messages.",
    `Analyze the message for channel "${channel}" using sensitivity "${sensitivity}".`,
    sensitivity === "Strict"
      ? "Apply Strict (Elderly-Safe) scoring: treat ambiguous payment requests, unexpected links, unknown senders, and mild urgency cues with heightened caution."
      : "Apply Balanced scoring: distinguish legitimate routine notifications from clear phishing, impersonation, urgency traps, and credential/payment scams.",
    `Guardrails enabled: linkReputation=${String(linkReputation)}, urgencyGuard=${String(urgencyGuard)}.`,
    "Return exact verbatim substrings from the user's message in flaggedPhrases so they can be highlighted inline.",
    "Choose Material Symbols icon names from: schedule, password, link_off, person_alert, warning, gpp_bad, verified_user, call, block, search, person_check, shield, verified, phone_in_talk, check_circle.",
  ].join(" ");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Analyze this ${channel} message for scam indicators:\n\n"""\n${message}\n"""`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: {
              type: Type.INTEGER,
              description: "Overall scam risk score from 0 to 100.",
            },
            riskLevel: {
              type: Type.STRING,
              description: "One of HIGH, MEDIUM, or LOW.",
            },
            summary: {
              type: Type.STRING,
              description: "Clear 1-2 sentence plain-language assessment of the message.",
            },
            urgencyPct: {
              type: Type.INTEGER,
              description: "Urgency manipulation score from 0 to 100.",
            },
            linkPct: {
              type: Type.INTEGER,
              description: "Suspicious or deceptive link risk from 0 to 100.",
            },
            dataPct: {
              type: Type.INTEGER,
              description: "Sensitive info or money request risk from 0 to 100.",
            },
            flaggedPhrases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phrase: {
                    type: Type.STRING,
                    description: "Exact verbatim substring from the message.",
                  },
                  severity: {
                    type: Type.STRING,
                    description: "Either high or medium.",
                  },
                },
                required: ["phrase", "severity"],
              },
            },
            warnings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  severity: { type: Type.STRING, description: "Either high or medium." },
                  icon: { type: Type.STRING },
                },
                required: ["id", "title", "explanation", "severity", "icon"],
              },
            },
            recommendedActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  icon: { type: Type.STRING },
                },
                required: ["title", "description", "icon"],
              },
            },
          },
          required: [
            "riskScore",
            "riskLevel",
            "summary",
            "urgencyPct",
            "linkPct",
            "dataPct",
            "flaggedPhrases",
            "warnings",
            "recommendedActions",
          ],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      return {
        status: 502,
        payload: { error: "AI model returned an empty analysis response." },
      };
    }

    const parsed = JSON.parse(rawText);
    return {
      status: 200,
      payload: {
        ...parsed,
        engine: "gemini-ai",
      },
    };
  } catch (err) {
    const messageText = err instanceof Error ? err.message : "Failed to analyze message with AI.";
    return {
      status: 502,
      payload: {
        error: `AI analysis failed: ${messageText}`,
      },
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: Boolean(getGeminiClient()),
    });
  });

  app.post("/api/analyze", async (req, res) => {
    const result = await handleAnalyzeWithGemini(req.body ?? {});
    res.status(result.status).json(result.payload);
  });

  // REST API v1 route matching the Developer API snippet in Security Settings
  app.post("/v1/analyze", async (req, res) => {
    const authHeader = req.headers.authorization ?? "";
    if (!authHeader.startsWith("Bearer sk_scamshield_")) {
      res.status(401).json({
        error: "Unauthorized. Provide a valid Bearer sk_scamshield_* API key.",
      });
      return;
    }
    const result = await handleAnalyzeWithGemini(req.body ?? {});
    if (result.status !== 200) {
      res.status(result.status).json(result.payload);
      return;
    }
    const data = result.payload as {
      riskScore?: number;
      riskLevel?: string;
      warnings?: Array<{ id?: string }>;
      summary?: string;
    };
    res.status(200).json({
      risk_score: data.riskScore ?? 0,
      risk_level: data.riskLevel ?? "LOW",
      flags: (data.warnings ?? []).map((w) => w.id ?? "indicator"),
      summary: data.summary ?? "",
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ScamShield server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
