import {
  AnalysisResult,
  HighlightedSegment,
  MessageChannel,
  RiskTier,
  SafetyActionItem,
  SampleMessage,
  SecuritySettings,
  WarningItem,
} from "../types/scamshield";

export const SETTINGS_STORAGE_KEY = "scamshield_security_settings_v1";

export const DEFAULT_SETTINGS: SecuritySettings = {
  sensitivity: "Balanced",
  linkReputation: true,
  urgencyGuard: true,
  localOnly: true,
  apiKey: "sk_scamshield_live_94c2e10b7d3a8f4a",
  webhookUrl: "https://api.myapp.com/webhooks/scamshield",
};

export function loadSettings(): SecuritySettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SecuritySettings>;
    return {
      sensitivity: parsed.sensitivity === "Strict" ? "Strict" : "Balanced",
      linkReputation: parsed.linkReputation ?? DEFAULT_SETTINGS.linkReputation,
      urgencyGuard: parsed.urgencyGuard ?? DEFAULT_SETTINGS.urgencyGuard,
      localOnly: parsed.localOnly ?? DEFAULT_SETTINGS.localOnly,
      apiKey:
        typeof parsed.apiKey === "string" && parsed.apiKey.startsWith("sk_scamshield_")
          ? parsed.apiKey
          : DEFAULT_SETTINGS.apiKey,
      webhookUrl:
        typeof parsed.webhookUrl === "string" && parsed.webhookUrl.trim()
          ? parsed.webhookUrl
          : DEFAULT_SETTINGS.webhookUrl,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: SecuritySettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export const SAMPLES: SampleMessage[] = [
  {
    id: "bank",
    label: "Bank Account Alert",
    icon: "account_balance",
    iconColorClass: "text-risk-high",
    channel: "SMS",
    text: "URGENT: Your bank account has been suspended due to unusual login activity. Verify your PIN and card details immediately at http://secure-bank-verify.info within 2 hours to avoid permanent closure.",
  },
  {
    id: "delivery",
    label: "Package Delivery Fee",
    icon: "local_shipping",
    iconColorClass: "text-risk-medium",
    channel: "SMS",
    text: "USPS Notice: Your package could not be delivered due to an unpaid $2.99 redelivery fee. Update your address here: https://bit.ly/track-parcel-99",
  },
  {
    id: "family",
    label: "WhatsApp Emergency",
    icon: "chat",
    iconColorClass: "text-risk-high",
    channel: "WhatsApp",
    text: "Hi Mom, my phone broke and I'm texting from a friend's number. I need $450 urgently for a repair bill—can you send it via Zelle right away? Don't call, I can't answer.",
  },
  {
    id: "safe",
    label: "Clinic Reminder",
    icon: "event_available",
    iconColorClass: "text-risk-low",
    channel: "SMS",
    text: "Reminder: You have a dental cleaning with Dr. Patel tomorrow at 10:30 AM at Oakwood Clinic. Reply CONFIRM to keep your appointment or call our front desk at (555) 234-8910.",
  },
];

interface HeuristicRule {
  id: string;
  title: string;
  severity: "high" | "medium";
  points: number;
  icon: string;
  pattern: RegExp;
  explanation: string;
  guardrail?: "urgencyGuard" | "linkReputation";
}

const RULES: HeuristicRule[] = [
  {
    id: "urgency",
    title: "Artificial Urgency & Pressure",
    severity: "high",
    points: 26,
    icon: "schedule",
    pattern:
      /\b(urgent|urgently|immediately|within\s+\d+\s+(hours?|minutes?)|suspended|permanent closure|right away|act now|final notice|locked)\b/gi,
    explanation:
      "Scammers create panic and tight deadlines so you act quickly before checking with someone you trust.",
    guardrail: "urgencyGuard",
  },
  {
    id: "sensitive",
    title: "Request for Sensitive Information or Money",
    severity: "high",
    points: 30,
    icon: "password",
    pattern:
      /\b(pin|password|otp|ssn|social security|card details|bank account|verify your identity|zelle|venmo|gift card|\$\d+(?:\.\d{2})?)\b/gi,
    explanation:
      "Legitimate banks, delivery services, and family members rarely ask for PINs, passwords, or urgent money transfers over text.",
  },
  {
    id: "link",
    title: "Suspicious or Shortened Link",
    severity: "high",
    points: 28,
    icon: "link_off",
    pattern: /(https?:\/\/[^\s]+)/gi,
    explanation:
      "Unfamiliar web addresses or shortened URLs (like bit.ly or lookalike domains) often lead to fake login pages designed to steal credentials.",
    guardrail: "linkReputation",
  },
  {
    id: "impersonation",
    title: "Identity or Excuse Cue",
    severity: "medium",
    points: 18,
    icon: "person_alert",
    pattern:
      /\b(phone broke|friend's number|don't call|can't answer|unusual login|redelivery fee|unpaid)\b/gi,
    explanation:
      "Claiming a broken phone or refusing to answer voice calls is a common tactic used to impersonate relatives or officials.",
    guardrail: "urgencyGuard",
  },
];

interface MatchSpan {
  start: number;
  end: number;
  severity: "high" | "medium";
}

export function buildSegmentsFromSpans(text: string, rawSpans: MatchSpan[]): {
  segments: HighlightedSegment[];
  matchCount: number;
} {
  if (rawSpans.length === 0) {
    return {
      segments: [{ text, severity: "none" }],
      matchCount: 0,
    };
  }

  const sorted = [...rawSpans].sort((a, b) => a.start - b.start);
  const merged: MatchSpan[] = [];

  for (const cur of sorted) {
    if (merged.length === 0) {
      merged.push({ ...cur });
    } else {
      const prev = merged[merged.length - 1];
      if (cur.start <= prev.end) {
        prev.end = Math.max(prev.end, cur.end);
        if (cur.severity === "high") prev.severity = "high";
      } else {
        merged.push({ ...cur });
      }
    }
  }

  const segments: HighlightedSegment[] = [];
  let cursor = 0;

  for (const span of merged) {
    if (span.start > cursor) {
      segments.push({ text: text.slice(cursor, span.start), severity: "none" });
    }
    segments.push({
      text: text.slice(span.start, span.end),
      severity: span.severity,
    });
    cursor = span.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), severity: "none" });
  }

  return { segments, matchCount: merged.length };
}

export function buildSegmentsFromPhrases(
  text: string,
  phrases: Array<{ phrase: string; severity: "high" | "medium" }>
): {
  segments: HighlightedSegment[];
  matchCount: number;
} {
  const spans: MatchSpan[] = [];
  const lowerText = text.toLowerCase();

  for (const item of phrases) {
    const clean = item.phrase.trim();
    if (!clean) continue;
    const needle = clean.toLowerCase();
    let idx = lowerText.indexOf(needle);
    while (idx !== -1) {
      spans.push({
        start: idx,
        end: idx + clean.length,
        severity: item.severity === "high" ? "high" : "medium",
      });
      idx = lowerText.indexOf(needle, idx + clean.length);
    }
  }

  return buildSegmentsFromSpans(text, spans);
}

export function getRecommendedActions(tier: RiskTier): SafetyActionItem[] {
  if (tier === "high") {
    return [
      {
        icon: "link_off",
        title: "Do not tap any links or reply",
        description:
          "Clicking unverified links can open fake login pages or install harmful software.",
      },
      {
        icon: "call",
        title: "Verify through an official channel",
        description:
          "Call the number on the back of your bank card or open the official app directly.",
      },
      {
        icon: "block",
        title: "Block and report the sender",
        description: "Use your phone's 'Report Junk' or block feature, then delete the message.",
      },
    ];
  }
  if (tier === "medium") {
    return [
      {
        icon: "search",
        title: "Check the sender's official website",
        description:
          "Type the company's web address yourself instead of using links inside the text.",
      },
      {
        icon: "person_check",
        title: "Confirm with a quick voice call",
        description: "If someone claims to know you, call their saved contact number to verify.",
      },
      {
        icon: "shield",
        title: "Keep personal info private",
        description: "Never share one-time passcodes, card numbers, or home addresses by text.",
      },
    ];
  }
  return [
    {
      icon: "verified",
      title: "Looks routine, stay mindful",
      description:
        "Confirm the appointment or details match your own calendar before replying.",
    },
    {
      icon: "phone_in_talk",
      title: "Use trusted contact numbers",
      description:
        "If you need to reschedule or pay a bill, use the phone number you already know.",
    },
  ];
}

export function analyzeMessageLocally(
  rawText: string,
  channel: MessageChannel,
  settings: SecuritySettings
): AnalysisResult {
  const text = rawText.trim();
  let totalScore = 0;
  const warnings: WarningItem[] = [];
  const spans: MatchSpan[] = [];
  const triggeredIds: Record<string, boolean> = {};

  for (const rule of RULES) {
    if (rule.guardrail === "linkReputation" && !settings.linkReputation) continue;
    if (rule.guardrail === "urgencyGuard" && !settings.urgencyGuard) continue;

    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let found = false;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      found = true;
      spans.push({
        start: m.index,
        end: m.index + m[0].length,
        severity: rule.severity,
      });
    }
    if (found) {
      totalScore += rule.points;
      warnings.push({
        id: rule.id,
        title: rule.title,
        explanation: rule.explanation,
        severity: rule.severity,
        icon: rule.icon,
      });
      triggeredIds[rule.id] = true;
    }
  }

  // Strict (Elderly-Safe) mode applies heightened sensitivity
  const strictBoost = settings.sensitivity === "Strict" && spans.length > 0 ? 12 : 0;
  const rawScore = spans.length === 0 ? (settings.sensitivity === "Strict" ? 14 : 8) : totalScore + strictBoost;
  const score = spans.length === 0 ? rawScore : Math.min(96, Math.max(12, rawScore));

  let tier: RiskTier = "low";
  if (score >= 65 || (settings.sensitivity === "Strict" && score >= 52)) {
    tier = "high";
  } else if (score >= 30 || (settings.sensitivity === "Strict" && score >= 24)) {
    tier = "medium";
  }

  let summary = "";
  if (tier === "high") {
    summary = `This ${channel} message shows strong signs of a scam. Do not tap any links, send money, or share personal details.`;
  } else if (tier === "medium") {
    summary = `This ${channel} message contains suspicious cues. Verify the sender independently before taking any action.`;
  } else {
    summary = `No common scam indicators were detected in this ${channel} message. Still double-check the sender if unexpected.`;
  }

  const { segments, matchCount } = buildSegmentsFromSpans(text, spans);

  const urgencyPct = triggeredIds.urgency ? 90 : triggeredIds.impersonation ? 45 : 8;
  const linkPct = triggeredIds.link ? 95 : 5;
  const dataPct = triggeredIds.sensitive ? 85 : triggeredIds.impersonation ? 40 : 6;

  return {
    score,
    tier,
    summary,
    urgencyPct,
    linkPct,
    dataPct,
    segments,
    matchCount,
    warnings,
    recommendedActions: getRecommendedActions(tier),
    engine: "local-heuristic",
    channel,
  };
}

export function formatReportSummary(result: AnalysisResult): string {
  const tierLabel =
    result.tier === "high" ? "High Risk" : result.tier === "medium" ? "Medium Risk" : "Low Risk";
  return `ScamShield Report (${result.channel}): ${tierLabel} (${result.score}/100) — ${result.summary}`;
}
