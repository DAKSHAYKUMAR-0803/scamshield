import { useEffect, useRef, useState } from "react";
import { AnalyzerConsole } from "./components/AnalyzerConsole";
import { Footer } from "./components/Footer";
import { Hero3D } from "./components/Hero3D";
import { Navbar } from "./components/Navbar";
import { ResultsSection } from "./components/ResultsSection";
import { SecuritySettingsView } from "./components/SecuritySettingsView";
import {
  analyzeMessageLocally,
  buildSegmentsFromPhrases,
  getRecommendedActions,
  loadSettings,
  SAMPLES,
  saveSettings,
} from "./lib/analyzer";
import {
  AnalysisResult,
  AppView,
  MessageChannel,
  RiskTier,
  SampleMessage,
  SecuritySettings,
} from "./types/scamshield";

export default function App() {
  const [activeView, setActiveView] = useState<AppView>("analyzer");
  const [settings, setSettings] = useState<SecuritySettings>(() => loadSettings());
  const [message, setMessage] = useState<string>(SAMPLES[0].text);
  const [channel, setChannel] = useState<MessageChannel>("SMS");
  const [result, setResult] = useState<AnalysisResult | null>(() =>
    analyzeMessageLocally(SAMPLES[0].text, "SMS", loadSettings())
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function handleUpdateSettings(next: SecuritySettings) {
    setSettings(next);
    saveSettings(next);
    if (next.localOnly && message.trim()) {
      setErrorMessage(null);
      setResult(analyzeMessageLocally(message, channel, next));
    }
  }

  function handleNavigate(view: AppView, sectionId?: string) {
    setActiveView(view);
    window.setTimeout(() => {
      if (sectionId === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }
    }, 40);
  }

  function handleScanClick() {
    setActiveView("analyzer");
    window.setTimeout(() => {
      document.getElementById("analyzer-section")?.scrollIntoView({ behavior: "smooth" });
      textareaRef.current?.focus();
    }, 40);
  }

  async function runAnalysis(
    targetMessage: string,
    targetChannel: MessageChannel,
    targetSettings: SecuritySettings,
    forceLocal = false
  ) {
    const trimmed = targetMessage.trim();
    if (!trimmed) {
      textareaRef.current?.focus();
      return;
    }

    setErrorMessage(null);

    if (forceLocal || targetSettings.localOnly) {
      setResult(analyzeMessageLocally(trimmed, targetChannel, targetSettings));
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          channel: targetChannel,
          sensitivity: targetSettings.sensitivity,
          guardrails: {
            linkReputation: targetSettings.linkReputation,
            urgencyGuard: targetSettings.urgencyGuard,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to complete AI analysis.");
      }

      const rawLevel = String(data.riskLevel || "LOW").toUpperCase();
      const tier: RiskTier =
        rawLevel === "HIGH" ? "high" : rawLevel === "MEDIUM" ? "medium" : "low";
      const { segments, matchCount } = buildSegmentsFromPhrases(
        trimmed,
        Array.isArray(data.flaggedPhrases) ? data.flaggedPhrases : []
      );

      setResult({
        score: Math.max(0, Math.min(100, Number(data.riskScore ?? 0))),
        tier,
        summary: String(data.summary || ""),
        urgencyPct: Math.max(0, Math.min(100, Number(data.urgencyPct ?? 0))),
        linkPct: Math.max(0, Math.min(100, Number(data.linkPct ?? 0))),
        dataPct: Math.max(0, Math.min(100, Number(data.dataPct ?? 0))),
        segments,
        matchCount,
        warnings: Array.isArray(data.warnings) ? data.warnings : [],
        recommendedActions:
          Array.isArray(data.recommendedActions) && data.recommendedActions.length > 0
            ? data.recommendedActions
            : getRecommendedActions(tier),
        engine: "gemini-ai",
        channel: targetChannel,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to reach the AI analysis endpoint."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleChannelChange(nextChannel: MessageChannel) {
    setChannel(nextChannel);
    if (message.trim() && settings.localOnly) {
      setResult(analyzeMessageLocally(message, nextChannel, settings));
    }
  }

  function handleSelectSample(sample: SampleMessage) {
    setMessage(sample.text);
    setChannel(sample.channel);
    void runAnalysis(sample.text, sample.channel, settings, settings.localOnly);
  }

  function handleToggleLocalOnly(localOnly: boolean) {
    const next = { ...settings, localOnly };
    handleUpdateSettings(next);
    if (!localOnly && message.trim()) {
      void runAnalysis(message, channel, next, false);
    }
  }

  function handleClear() {
    setMessage("");
    setResult(null);
    setErrorMessage(null);
    textareaRef.current?.focus();
  }

  useEffect(() => {
    if (activeView === "analyzer" && !result && message === SAMPLES[0].text) {
      setResult(analyzeMessageLocally(message, channel, settings));
    }
  }, [activeView, channel, message, result, settings]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeView={activeView}
        sensitivity={settings.sensitivity}
        onNavigate={handleNavigate}
      />

      {/* Mobile quick view switcher */}
      <div className="md:hidden max-w-5xl w-full mx-auto px-gutter-md pt-gutter-sm flex items-center gap-gutter-xs">
        <button
          type="button"
          onClick={() => handleNavigate("analyzer", "top")}
          className={`flex-1 py-gutter-xs rounded-md font-body text-label-sm border transition-colors ${
            activeView === "analyzer"
              ? "bg-dark-primary-container text-dark-on-primary-container border-dark-primary-container"
              : "bg-dark-surface-container text-dark-on-surface-variant border-dark-outline-variant"
          }`}
        >
          Message Analyzer
        </button>
        <button
          type="button"
          onClick={() => handleNavigate("settings", "top")}
          className={`flex-1 py-gutter-xs rounded-md font-body text-label-sm border transition-colors ${
            activeView === "settings"
              ? "bg-dark-primary-container text-dark-on-primary-container border-dark-primary-container"
              : "bg-dark-surface-container text-dark-on-surface-variant border-dark-outline-variant"
          }`}
        >
          Settings &amp; API
        </button>
      </div>

      <main
        id="top"
        className="flex-1 w-full max-w-5xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-section flex flex-col gap-gutter-xl"
      >
        {activeView === "analyzer" ? (
          <>
            <Hero3D
              localOnly={settings.localOnly}
              onScanClick={handleScanClick}
              onOpenSettings={() => handleNavigate("settings", "top")}
            />

            <AnalyzerConsole
              message={message}
              channel={channel}
              localOnly={settings.localOnly}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              textareaRef={textareaRef}
              onMessageChange={setMessage}
              onChannelChange={handleChannelChange}
              onSelectSample={handleSelectSample}
              onToggleLocalOnly={handleToggleLocalOnly}
              onClear={handleClear}
              onAnalyze={(forceLocal) =>
                void runAnalysis(message, channel, settings, forceLocal)
              }
            />

            <ResultsSection result={result} />
          </>
        ) : (
          <SecuritySettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onBackToAnalyzer={() => handleNavigate("analyzer", "top")}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
