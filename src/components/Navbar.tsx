import { AppView, SensitivityMode } from "../types/scamshield";

interface NavbarProps {
  activeView: AppView;
  sensitivity: SensitivityMode;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Navbar({ activeView, sensitivity, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 w-full px-gutter-md md:px-page-margin pt-gutter-md">
      <nav
        aria-label="Primary navigation"
        className="glass-nav max-w-5xl mx-auto rounded-xl px-gutter-md md:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md"
      >
        <button
          type="button"
          onClick={() => onNavigate("analyzer", "top")}
          className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm shrink-0"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M16 3L5 7.5V15.5C5 22.4 9.7 28.7 16 30.5C22.3 28.7 27 22.4 27 15.5V7.5L16 3Z"
              fill="#2563EB"
            />
            <path
              d="M16 6.2L8 9.5V15.4C8 20.8 11.4 25.8 16 27.4C20.6 25.8 24 20.8 24 15.4V9.5L16 6.2Z"
              fill="#0C0E16"
            />
            <path
              d="M13.8 16.5L11.6 14.3L10.2 15.7L13.8 19.3L21.8 11.3L20.4 9.9L13.8 16.5Z"
              fill="#22D3EE"
            />
          </svg>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-dark-on-surface leading-none whitespace-nowrap">
              ScamShield
            </span>
            <span className="font-body text-label-sm text-accent-cyan whitespace-nowrap">
              Detect. Understand. Stay Safe.
            </span>
          </div>
        </button>

        <div className="hidden md:flex items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate("analyzer", "analyzer-section")}
            className={`font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm ${
              activeView === "analyzer"
                ? "text-dark-on-surface"
                : "text-dark-on-surface-variant hover:text-dark-on-surface"
            }`}
          >
            Analyzer
          </button>
          <button
            type="button"
            onClick={() => onNavigate("analyzer", "results-section")}
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm"
          >
            Risk Report
          </button>
          <button
            type="button"
            onClick={() => onNavigate("analyzer", "safety-actions-card")}
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm"
          >
            Safety Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigate("settings", "top")}
            className={`font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm ${
              activeView === "settings"
                ? "text-accent-cyan"
                : "text-dark-on-surface-variant hover:text-dark-on-surface"
            }`}
          >
            Settings &amp; API
          </button>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(activeView === "settings" ? "analyzer" : "settings", "top")}
            className="flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant hover:border-accent-cyan transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan whitespace-nowrap shrink-0"
            title={
              activeView === "settings"
                ? "Back to Message Analyzer"
                : "Open Security Settings & API"
            }
          >
            <span className="w-2 h-2 rounded-full bg-accent-cyan inline-block" aria-hidden="true" />
            <span className="font-body text-label-sm text-dark-on-surface">
              {sensitivity === "Strict" ? "Strict Shield" : "Shield Active"}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
