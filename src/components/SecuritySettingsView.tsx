import { useState } from "react";
import { DEFAULT_SETTINGS } from "../lib/analyzer";
import { SecuritySettings, SensitivityMode } from "../types/scamshield";

interface SecuritySettingsViewProps {
  settings: SecuritySettings;
  onUpdateSettings: (next: SecuritySettings) => void;
  onBackToAnalyzer: () => void;
}

interface SwitchRowProps {
  icon: string;
  iconColorClass: string;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function SwitchRow({
  icon,
  iconColorClass,
  title,
  description,
  checked,
  onToggle,
}: SwitchRowProps) {
  return (
    <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
      <div className="flex items-start gap-gutter-md">
        <div className="icon-3d-medallion w-9 h-9 rounded-md flex items-center justify-center shrink-0">
          <span className={`material-symbols-outlined ${iconColorClass} text-title-lg`} aria-hidden="true">
            {icon}
          </span>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-body text-title-md text-dark-on-surface">{title}</span>
          <p className="font-body text-body-md text-dark-on-surface-variant">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className={`relative w-12 h-7 rounded-full transition-colors duration-state-change shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${
          checked ? "bg-dark-primary-container" : "bg-dark-surface-container-highest"
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-dark-on-primary-container transition-transform duration-state-change ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export function SecuritySettingsView({
  settings,
  onUpdateSettings,
  onBackToAnalyzer,
}: SecuritySettingsViewProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [resetFeedback, setResetFeedback] = useState(false);
  const [webhookDraft, setWebhookDraft] = useState(settings.webhookUrl);
  const [apiTestLoading, setApiTestLoading] = useState(false);
  const [apiTestResponse, setApiTestResponse] = useState<string>(
    `{
  "risk_score": 96,
  "risk_level": "HIGH",
  "flags": ["urgency", "suspicious_link", "sensitive_request"]
}`
  );
  const [apiTestStatus, setApiTestStatus] = useState<string>("200 OK");

  const maskedKey = `sk_scamshield_live_••••••••${settings.apiKey.slice(-4)}`;

  function handleSensitivityChange(mode: SensitivityMode) {
    onUpdateSettings({ ...settings, sensitivity: mode });
  }

  async function handleCopyKey() {
    try {
      await navigator.clipboard.writeText(settings.apiKey);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 1600);
  }

  function handleRotateKey() {
    const suffix = Math.random().toString(16).slice(2, 6).padEnd(4, "a");
    const nextKey = `sk_scamshield_live_94c2e10b7d3a${suffix}`;
    onUpdateSettings({ ...settings, apiKey: nextKey });
  }

  function handleSaveSettings() {
    onUpdateSettings({
      ...settings,
      webhookUrl: webhookDraft.trim() || DEFAULT_SETTINGS.webhookUrl,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  }

  function handleResetAll() {
    const suffix = Math.random().toString(16).slice(2, 6).padEnd(4, "f");
    const resetSettings: SecuritySettings = {
      ...DEFAULT_SETTINGS,
      apiKey: `sk_scamshield_live_94c2e10b7d3a${suffix}`,
    };
    setWebhookDraft(resetSettings.webhookUrl);
    onUpdateSettings(resetSettings);
    setResetFeedback(true);
    window.setTimeout(() => setResetFeedback(false), 2000);
  }

  async function handleTestApi() {
    setApiTestLoading(true);
    try {
      const response = await fetch("/v1/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({
          channel: "sms",
          message: "URGENT: Verify PIN at http://secure-bank-verify.info within 2 hours",
          sensitivity: settings.sensitivity,
        }),
      });
      const data = await response.json();
      setApiTestStatus(`${response.status} ${response.ok ? "OK" : "ERROR"}`);
      setApiTestResponse(JSON.stringify(data, null, 2));
    } catch (err) {
      setApiTestStatus("NETWORK ERROR");
      setApiTestResponse(
        JSON.stringify(
          { error: err instanceof Error ? err.message : "Unable to reach /v1/analyze" },
          null,
          2
        )
      );
    } finally {
      setApiTestLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl animate-panel-reveal">
      {/* Page Title & Protection Identity Block */}
      <section className="scene-3d flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-sm text-accent-cyan">
              SECURITY SETTINGS &amp; DEVELOPER API
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-dark-on-surface text-balance">
              Protection &amp; API Controls
            </h1>
            <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
              Configure how ScamShield scores suspicious messages and connect your own SMS or WhatsApp
              gateway via our REST API.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToAnalyzer}
            className="btn-glass-secondary inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md text-dark-on-surface border border-dark-outline-variant font-body text-label-lg whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Analyzer</span>
          </button>
        </div>

        {/* Identity & Sensitivity Profile Card */}
        <article className="layered-deck-3d glass-panel-3d rounded-xl p-gutter-md md:p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="icon-3d-medallion w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-accent-cyan text-headline-md" aria-hidden="true">
                shield_person
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h2 className="font-body text-title-lg text-dark-on-surface">
                  ScamShield Workspace
                </h2>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-risk-low-container text-on-risk-low-container border border-risk-low">
                  <span className="font-body text-label-sm">Active</span>
                </span>
              </div>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                {settings.localOnly
                  ? "On-device heuristic engine • Zero message retention"
                  : "AI-assisted deep analysis enabled • Real-time scoring"}
              </p>
            </div>
          </div>

          {/* Sensitivity Mode Switcher */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-sm text-dark-on-surface-variant">
              Detection Sensitivity
            </span>
            <div
              className="inline-flex items-center p-gutter-xs rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant gap-gutter-xs"
              role="group"
              aria-label="Detection sensitivity"
            >
              <button
                type="button"
                onClick={() => handleSensitivityChange("Balanced")}
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                  settings.sensitivity === "Balanced"
                    ? "bg-dark-primary-container text-dark-on-primary-container"
                    : "text-dark-on-surface-variant hover:text-dark-on-surface"
                }`}
              >
                Balanced
              </button>
              <button
                type="button"
                onClick={() => handleSensitivityChange("Strict")}
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                  settings.sensitivity === "Strict"
                    ? "bg-dark-primary-container text-dark-on-primary-container"
                    : "text-dark-on-surface-variant hover:text-dark-on-surface"
                }`}
              >
                Strict (Elderly-Safe)
              </button>
            </div>
          </div>
        </article>
      </section>

      {/* Detection & Privacy Toggles */}
      <section aria-labelledby="detection-rules-heading" className="scene-3d">
        <article className="layered-deck-3d glass-panel-3d rounded-xl p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-accent-cyan text-title-lg" aria-hidden="true">
              tune
            </span>
            <h2 id="detection-rules-heading" className="font-headline text-headline-md text-dark-on-surface">
              Detection &amp; Privacy Guardrails
            </h2>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            <SwitchRow
              icon="link"
              iconColorClass="text-accent-cyan"
              title="Real-Time Link Reputation Check"
              description="Flags shortened URLs, lookalike banking domains, and unverified redirects."
              checked={settings.linkReputation}
              onToggle={() =>
                onUpdateSettings({
                  ...settings,
                  linkReputation: !settings.linkReputation,
                })
              }
            />

            <SwitchRow
              icon="schedule"
              iconColorClass="text-risk-medium"
              title="Urgency & Impersonation Guard"
              description="Detects artificial countdowns, family emergency excuses, and fake authority cues."
              checked={settings.urgencyGuard}
              onToggle={() =>
                onUpdateSettings({
                  ...settings,
                  urgencyGuard: !settings.urgencyGuard,
                })
              }
            />

            <SwitchRow
              icon="lock"
              iconColorClass="text-risk-low"
              title="Local-Only Message Processing"
              description="Analyzes pasted SMS and WhatsApp text directly in your browser without cloud logging."
              checked={settings.localOnly}
              onToggle={() =>
                onUpdateSettings({
                  ...settings,
                  localOnly: !settings.localOnly,
                })
              }
            />
          </div>
        </article>
      </section>

      {/* Developer API & Webhook Integration */}
      <section aria-labelledby="api-heading" className="scene-3d grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* API Key & Webhook Form */}
        <article className="layered-deck-3d glass-panel-3d lg:col-span-6 rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-accent-cyan text-title-lg" aria-hidden="true">
                  key
                </span>
                <h2 id="api-heading" className="font-headline text-headline-md text-dark-on-surface">
                  Developer API Key
                </h2>
              </div>
              <span className="font-body text-label-sm text-accent-cyan px-gutter-sm py-gutter-xs rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant whitespace-nowrap">
                REST API
              </span>
            </header>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-dark-on-surface-variant">Secret Key</span>
              <div className="well-glass rounded-md border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
                <code className="font-mono text-mono-md text-dark-on-surface truncate">
                  {isRevealed ? settings.apiKey : maskedKey}
                </code>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsRevealed((prev) => !prev)}
                    className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-accent-cyan font-body text-label-sm transition-colors whitespace-nowrap"
                  >
                    {isRevealed ? "Hide" : "Reveal"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-accent-cyan font-body text-label-sm transition-colors whitespace-nowrap"
                  >
                    {copiedKey ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="webhook-input" className="font-body text-label-sm text-dark-on-surface-variant">
                Alert Webhook Endpoint
              </label>
              <input
                id="webhook-input"
                type="url"
                value={webhookDraft}
                onChange={(e) => setWebhookDraft(e.target.value)}
                className="well-glass bg-dark-surface-container-lowest w-full rounded-md border border-dark-outline-variant p-gutter-md font-mono text-mono-md text-dark-on-surface focus:border-accent-cyan focus:ring-2 focus:ring-accent-cyan focus:outline-none"
              />
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
            <button
              type="button"
              onClick={handleRotateKey}
              className="btn-glass-secondary inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md text-dark-on-surface border border-dark-outline-variant font-body text-label-lg whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                autorenew
              </span>
              <span>Rotate Key</span>
            </button>
            <button
              type="button"
              onClick={handleSaveSettings}
              className="btn-holo-primary inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-md text-dark-on-primary-container font-body text-label-lg whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {savedFeedback ? "check" : "save"}
              </span>
              <span>{savedFeedback ? "Saved!" : "Save Settings"}</span>
            </button>
          </footer>
        </article>

        {/* Live API Request & JSON Response Preview */}
        <article className="layered-deck-3d glass-panel-3d lg:col-span-6 rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-accent-purple text-title-lg" aria-hidden="true">
                terminal
              </span>
              <h3 className="font-body text-title-lg text-dark-on-surface">
                Quick Integration Snippet
              </h3>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span
                className={`font-mono text-mono-md ${
                  apiTestStatus.startsWith("200") ? "text-risk-low" : "text-risk-medium"
                }`}
              >
                {apiTestStatus}
              </span>
              <button
                type="button"
                disabled={apiTestLoading}
                onClick={handleTestApi}
                className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-accent-cyan font-body text-label-sm transition-colors whitespace-nowrap shrink-0"
              >
                {apiTestLoading ? "Testing..." : "Test Live"}
              </button>
            </div>
          </header>

          <div className="well-glass flex-1 rounded-md border border-dark-outline-variant p-gutter-md overflow-x-auto">
            <pre className="font-mono text-mono-md text-dark-on-surface leading-relaxed">
              <code>{`POST /v1/analyze
Authorization: Bearer ${settings.apiKey.slice(0, 22)}...

{
  "channel": "sms",
  "message": "URGENT: Verify PIN at http://..."
}

// Response
${apiTestResponse}`}</code>
            </pre>
          </div>
        </article>
      </section>

      {/* Danger Zone (Isolated at Bottom per Settings Archetype) */}
      <section aria-labelledby="danger-heading">
        <article className="glass-panel-3d rounded-xl p-gutter-lg border border-risk-high/40 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md">
            <div className="icon-3d-medallion w-10 h-10 rounded-md flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-risk-high text-title-lg" aria-hidden="true">
                warning
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 id="danger-heading" className="font-body text-title-lg text-risk-high">
                Reset Security Preferences
              </h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Restore default detection thresholds and revoke active API tokens.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAll}
            className="px-gutter-lg py-gutter-sm rounded-md bg-risk-high-container text-on-risk-high-container border border-risk-high font-body text-label-lg hover:opacity-90 shrink-0 whitespace-nowrap transition-opacity duration-state-change"
          >
            {resetFeedback ? "Preferences Reset" : "Revoke & Reset"}
          </button>
        </article>
      </section>
    </div>
  );
}
