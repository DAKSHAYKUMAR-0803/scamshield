import { useState } from "react";
import { formatReportSummary } from "../lib/analyzer";
import { useTilt3d } from "../lib/useTilt3d";
import { AnalysisResult } from "../types/scamshield";

interface ResultsSectionProps {
  result: AnalysisResult | null;
}

function getMeterBarColor(pct: number): string {
  if (pct >= 65) return "bg-risk-high";
  if (pct >= 30) return "bg-risk-medium";
  return "bg-risk-low";
}

export function ResultsSection({ result }: ResultsSectionProps) {
  const [copied, setCopied] = useState(false);
  const leftCardTilt = useTilt3d();
  const rightCardTilt = useTilt3d();

  if (!result) {
    return null;
  }

  const circumference = 314.16;
  const dashOffset = (circumference - (result.score / 100) * circumference).toFixed(2);

  const tierConfig =
    result.tier === "high"
      ? {
          label: "High Risk",
          icon: "gpp_bad",
          badgeClasses: "bg-risk-high-container text-on-risk-high-container border-risk-high",
          scoreTextClass: "text-risk-high",
          strokeColor: "#F87171",
        }
      : result.tier === "medium"
      ? {
          label: "Medium Risk",
          icon: "warning",
          badgeClasses: "bg-risk-medium-container text-on-risk-medium-container border-risk-medium",
          scoreTextClass: "text-risk-medium",
          strokeColor: "#FBBF24",
        }
      : {
          label: "Low Risk",
          icon: "verified_user",
          badgeClasses: "bg-risk-low-container text-on-risk-low-container border-risk-low",
          scoreTextClass: "text-risk-low",
          strokeColor: "#34D399",
        };

  async function handleCopySummary() {
    if (!result) return;
    const text = formatReportSummary(result);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section
      id="results-section"
      aria-live="polite"
      className="scene-3d flex flex-col gap-gutter-lg animate-panel-reveal"
    >
      {/* Top Row: 3D Circular Risk Score & Glowing Highlighted Message */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* 3D Circular Risk Score Card */}
        <article
          onMouseMove={leftCardTilt.onMouseMove}
          onMouseLeave={leftCardTilt.onMouseLeave}
          style={leftCardTilt.style}
          className="layered-deck-3d glass-panel-3d lg:col-span-5 rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
        >
          <div className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-accent-cyan">
                {result.engine === "gemini-ai" ? "AI RISK TELEMETRY" : "RISK TELEMETRY"}
              </span>
              <h3 className="font-headline text-headline-md text-dark-on-surface">
                Scam Risk Score
              </h3>
            </div>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border shrink-0 whitespace-nowrap ${tierConfig.badgeClasses}`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {tierConfig.icon}
              </span>
              <span className="font-body text-label-sm">{tierConfig.label}</span>
            </span>
          </div>

          {/* 3D Circular Gauge + Threat Breakdown */}
          <div className="flex items-center gap-gutter-lg py-gutter-xs">
            <div className="well-glass relative w-32 h-32 shrink-0 rounded-full p-gutter-xs flex items-center justify-center border border-dark-outline-variant">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#1D1F27" strokeWidth="10" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke={tierConfig.strokeColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{
                    transition:
                      "stroke-dashoffset 400ms cubic-bezier(0.2, 0, 0, 1), stroke 200ms ease",
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`font-headline text-display-lg-mobile md:text-display-lg ${tierConfig.scoreTextClass} tabular-nums leading-none`}
                >
                  {result.score}
                </span>
                <span className="font-body text-label-sm text-dark-on-surface-variant tabular-nums">
                  / 100
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-sm text-dark-on-surface-variant">
                    Urgency
                  </span>
                  <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                    {result.urgencyPct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ease-surface-enter ${getMeterBarColor(
                      result.urgencyPct
                    )}`}
                    style={{ width: `${result.urgencyPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-sm text-dark-on-surface-variant">
                    Link Risk
                  </span>
                  <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                    {result.linkPct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ease-surface-enter ${getMeterBarColor(
                      result.linkPct
                    )}`}
                    style={{ width: `${result.linkPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-sm text-dark-on-surface-variant">
                    Data Request
                  </span>
                  <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                    {result.dataPct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ease-surface-enter ${getMeterBarColor(
                      result.dataPct
                    )}`}
                    style={{ width: `${result.dataPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <p className="font-body text-body-md text-dark-on-surface text-pretty">
            {result.summary}
          </p>
        </article>

        {/* Glowing Highlighted Message Card */}
        <article
          onMouseMove={rightCardTilt.onMouseMove}
          onMouseLeave={rightCardTilt.onMouseLeave}
          style={rightCardTilt.style}
          className="layered-deck-3d glass-panel-3d lg:col-span-7 rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-accent-cyan text-title-lg" aria-hidden="true">
                find_in_page
              </span>
              <h3 className="font-body text-title-lg text-dark-on-surface">
                Highlighted Suspicious Phrases
              </h3>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-body text-label-sm text-dark-on-surface-variant px-gutter-sm py-gutter-xs rounded-full bg-dark-surface-container-high whitespace-nowrap">
                {result.matchCount === 1 ? "1 flag found" : `${result.matchCount} flags found`}
              </span>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-accent-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {copied ? "check" : "content_copy"}
                </span>
                <span className="font-body text-label-sm">{copied ? "Copied!" : "Copy Summary"}</span>
              </button>
            </div>
          </header>

          <div className="well-glass flex-1 rounded-lg border border-dark-outline-variant p-gutter-md flex items-start">
            <p className="font-body text-body-lg text-dark-on-surface leading-relaxed text-pretty whitespace-pre-wrap">
              {result.segments.map((segment, index) => {
                if (segment.severity === "high") {
                  return (
                    <mark
                      key={index}
                      className="glow-mark-high px-gutter-xs py-0.5 rounded-sm bg-risk-high-container text-on-risk-high-container border border-risk-high font-medium"
                    >
                      {segment.text}
                    </mark>
                  );
                }
                if (segment.severity === "medium") {
                  return (
                    <mark
                      key={index}
                      className="glow-mark-med px-gutter-xs py-0.5 rounded-sm bg-risk-medium-container text-on-risk-medium-container border border-risk-medium font-medium"
                    >
                      {segment.text}
                    </mark>
                  );
                }
                return <span key={index}>{segment.text}</span>;
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md text-label-sm text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="w-3 h-3 rounded-sm bg-risk-high-container border border-risk-high inline-block" />
              <span>High-risk trigger</span>
            </span>
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="w-3 h-3 rounded-sm bg-risk-medium-container border border-risk-medium inline-block" />
              <span>Suspicious cue</span>
            </span>
          </div>
        </article>
      </div>

      {/* Bottom Row: Warning Sign Explanations & Recommended Safety Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        {/* Warning Signs Breakdown */}
        <article className="layered-deck-3d glass-panel-3d rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-risk-medium text-title-lg" aria-hidden="true">
                report
              </span>
              <h3 className="font-body text-title-lg text-dark-on-surface">
                Why This Was Flagged
              </h3>
            </div>
            <span
              role="status"
              className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs rounded-full bg-dark-secondary-container text-dark-on-secondary-container tabular-nums"
            >
              <span className="font-body text-label-sm">{result.warnings.length}</span>
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {result.warnings.length === 0 ? (
              <li className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-gutter-md flex items-start gap-gutter-sm">
                <div className="icon-3d-medallion w-9 h-9 rounded-md flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-risk-low text-title-lg" aria-hidden="true">
                    check_circle
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-title-md text-dark-on-surface">
                    No suspicious patterns detected
                  </span>
                  <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    We did not find urgency pressure, unverified web links, or requests for sensitive information.
                  </p>
                </div>
              </li>
            ) : (
              result.warnings.map((rule) => (
                <li
                  key={rule.id}
                  className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-gutter-md flex items-start gap-gutter-sm"
                >
                  <div className="icon-3d-medallion w-9 h-9 rounded-md flex items-center justify-center shrink-0">
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        rule.severity === "high" ? "text-risk-high" : "text-risk-medium"
                      }`}
                      aria-hidden="true"
                    >
                      {rule.icon}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-title-md text-dark-on-surface">
                      {rule.title}
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                      {rule.explanation}
                    </p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </article>

        {/* Recommended Safety Actions */}
        <article
          id="safety-actions-card"
          className="layered-deck-3d glass-panel-3d rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-risk-low text-title-lg" aria-hidden="true">
              verified_user
            </span>
            <h3 className="font-body text-title-lg text-dark-on-surface">
              Recommended Safety Actions
            </h3>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {result.recommendedActions.map((act) => (
              <li
                key={act.title}
                className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-gutter-md flex items-start gap-gutter-sm"
              >
                <div className="icon-3d-medallion w-9 h-9 rounded-md flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-accent-cyan text-title-lg" aria-hidden="true">
                    {act.icon}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-title-md text-dark-on-surface">
                    {act.title}
                  </span>
                  <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    {act.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
