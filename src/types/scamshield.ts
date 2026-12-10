export type MessageChannel = "SMS" | "WhatsApp" | "Email";
export type SensitivityMode = "Balanced" | "Strict";
export type RiskTier = "high" | "medium" | "low";
export type AppView = "analyzer" | "settings";

export interface SecuritySettings {
  sensitivity: SensitivityMode;
  linkReputation: boolean;
  urgencyGuard: boolean;
  localOnly: boolean;
  apiKey: string;
  webhookUrl: string;
}

export interface SampleMessage {
  id: "bank" | "delivery" | "family" | "safe";
  label: string;
  icon: string;
  iconColorClass: string;
  channel: MessageChannel;
  text: string;
}

export interface HighlightedSegment {
  text: string;
  severity: "none" | "medium" | "high";
}

export interface WarningItem {
  id: string;
  title: string;
  explanation: string;
  severity: "high" | "medium";
  icon: string;
}

export interface SafetyActionItem {
  title: string;
  description: string;
  icon: string;
}

export interface AnalysisResult {
  score: number;
  tier: RiskTier;
  summary: string;
  urgencyPct: number;
  linkPct: number;
  dataPct: number;
  segments: HighlightedSegment[];
  matchCount: number;
  warnings: WarningItem[];
  recommendedActions: SafetyActionItem[];
  engine: "local-heuristic" | "gemini-ai";
  channel: MessageChannel;
}
