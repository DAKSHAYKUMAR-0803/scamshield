import { SAMPLES } from "../lib/analyzer";
import { useTilt3d } from "../lib/useTilt3d";
import { MessageChannel, SampleMessage } from "../types/scamshield";

interface AnalyzerConsoleProps {
  message: string;
  channel: MessageChannel;
  localOnly: boolean;
  isAnalyzing: boolean;
  errorMessage: string | null;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onMessageChange: (value: string) => void;
  onChannelChange: (channel: MessageChannel) => void;
  onSelectSample: (sample: SampleMessage) => void;
  onToggleLocalOnly: (localOnly: boolean) => void;
  onClear: () => void;
  onAnalyze: (forceLocal?: boolean) => void;
}

const CHANNELS: MessageChannel[] = ["SMS", "WhatsApp", "Email"];

export function AnalyzerConsole({
  message,
  channel,
  localOnly,
  isAnalyzing,
  errorMessage,
  textareaRef,
  onMessageChange,
  onChannelChange,
  onSelectSample,
  onToggleLocalOnly,
  onClear,
  onAnalyze,
}: AnalyzerConsoleProps) {
  const tilt = useTilt3d();
  const charLabel = message.length === 1 ? "1 character" : `${message.length} characters`;

  return (
    <section id="analyzer-section" aria-labelledby="analyzer-heading" className="scene-3d">
      <article
        onMouseMove={tilt.onMouseMove}
        onMouseLeave={tilt.onMouseLeave}
        style={tilt.style}
        className="layered-deck-3d glass-panel-3d rounded-xl p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-accent-cyan text-title-lg" aria-hidden="true">
                radar
              </span>
              <h2 id="analyzer-heading" className="font-headline text-headline-md text-dark-on-surface">
                Message Analysis Console
              </h2>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Paste the full SMS or WhatsApp message below, including any links or phone numbers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div
              className="inline-flex items-center p-gutter-xs rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant gap-gutter-xs"
              role="group"
              aria-label="Message channel"
            >
              {CHANNELS.map((ch) => {
                const active = channel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onChannelChange(ch)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${
                      active
                        ? "bg-dark-primary-container text-dark-on-primary-container"
                        : "text-dark-on-surface-variant hover:text-dark-on-surface"
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-mono-md text-accent-cyan tabular-nums whitespace-nowrap">
              {charLabel}
            </span>
          </div>
        </header>

        {/* Recessed Glass Message Input */}
        <div className="flex flex-col gap-gutter-sm">
          <label htmlFor="message-input" className="sr-only">
            Paste SMS or WhatsApp message
          </label>
          <textarea
            id="message-input"
            ref={textareaRef}
            rows={5}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Paste a suspicious SMS or WhatsApp message here..."
            className="well-glass w-full rounded-lg border border-dark-outline-variant p-gutter-md font-body text-body-lg text-dark-on-surface placeholder:text-dark-outline focus:border-accent-cyan focus:ring-2 focus:ring-accent-cyan focus:outline-none resize-y transition-colors duration-state-change ease-state-change"
          />
        </div>

        {/* Sample Messages Bar */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-body text-label-sm text-dark-on-surface-variant">
            Test with a sample message:
          </span>
          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Sample messages">
            {SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-accent-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span
                  className={`material-symbols-outlined ${sample.iconColorClass} text-title-md`}
                  aria-hidden="true"
                >
                  {sample.icon}
                </span>
                <span className="font-body text-label-lg">{sample.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert (e.g. if AI Deep Scan key is unavailable) */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg bg-risk-high-container/60 border border-risk-high p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-risk-high text-title-lg shrink-0" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-md text-on-risk-high-container text-pretty">
                {errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onToggleLocalOnly(true);
                onAnalyze(true);
              }}
              className="px-gutter-md py-gutter-xs rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface font-body text-label-sm hover:border-accent-cyan whitespace-nowrap shrink-0"
            >
              Run Local Heuristic Instead
            </button>
          </div>
        )}

        {/* Primary & Clear Actions */}
        <footer className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-gutter-md pt-gutter-sm border-t border-dark-outline-variant">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div
              className="inline-flex items-center p-gutter-xs rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant gap-gutter-xs"
              role="group"
              aria-label="Analysis engine"
            >
              <button
                type="button"
                onClick={() => onToggleLocalOnly(true)}
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                  localOnly
                    ? "bg-dark-primary-container text-dark-on-primary-container"
                    : "text-dark-on-surface-variant hover:text-dark-on-surface"
                }`}
              >
                Local Heuristic
              </button>
              <button
                type="button"
                onClick={() => onToggleLocalOnly(false)}
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                  !localOnly
                    ? "bg-dark-primary-container text-dark-on-primary-container"
                    : "text-dark-on-surface-variant hover:text-dark-on-surface"
                }`}
              >
                AI Deep Scan
              </button>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Scans for urgency cues, deceptive URLs, and sensitive data requests.
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onClear}
              className="btn-glass-secondary inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-md text-dark-on-surface border border-dark-outline-variant font-body text-label-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                refresh
              </span>
              <span>Clear</span>
            </button>

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => onAnalyze()}
              className="btn-holo-primary inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md text-dark-on-primary-container font-body text-label-lg whitespace-nowrap shrink-0 disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isAnalyzing ? "hourglass_top" : "shield"}
              </span>
              <span>{isAnalyzing ? "Scanning..." : "Analyze Message"}</span>
            </button>
          </div>
        </footer>
      </article>
    </section>
  );
}
