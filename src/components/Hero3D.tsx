import { useRef, useState } from "react";

interface Hero3DProps {
  localOnly: boolean;
  onScanClick: () => void;
  onOpenSettings: () => void;
}

export function Hero3D({ localOnly, onScanClick, onOpenSettings }: Hero3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x, y });
  }

  function handleMouseLeave() {
    setOffset({ x: 0, y: 0 });
  }

  const parallaxStyle = (depth: number) => ({
    transform: `translate3d(${(offset.x * depth).toFixed(1)}px, ${(offset.y * depth).toFixed(1)}px, 0)`,
    transition: "transform 160ms ease-out",
  });

  return (
    <section className="scene-3d grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center pt-gutter-sm">
      <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-gutter-md">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container border border-dark-outline-variant text-accent-cyan">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            security
          </span>
          <span className="font-body text-label-sm">AI-Assisted Scam Detection</span>
        </span>

        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-dark-on-surface text-balance">
          Detect. Understand. Stay Safe.
        </h1>

        <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
          Paste any suspicious SMS, WhatsApp, or email message. ScamShield exposes hidden urgency,
          deceptive links, and sensitive data traps in seconds.
        </p>

        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-gutter-sm pt-gutter-xs">
          <button
            type="button"
            onClick={onScanClick}
            className="btn-holo-primary inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md text-dark-on-primary-container font-body text-label-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shield
            </span>
            <span>Scan a Message</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface hover:border-accent-cyan transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            <span
              className="material-symbols-outlined text-accent-purple text-title-md"
              aria-hidden="true"
            >
              {localOnly ? "lock" : "neurology"}
            </span>
            <span className="font-body text-label-sm">
              {localOnly ? "Private in-browser check" : "AI Deep Scan enabled"}
            </span>
          </button>
        </div>
      </div>

      {/* Large Floating Holographic 3D Shield Stage + Neon Particles + Floating Risk Indicator */}
      <div
        id="hero-3d-stage"
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="lg:col-span-5 relative flex items-center justify-center py-gutter-lg min-h-[340px]"
      >
        <span
          className="particle-dot hidden sm:block absolute top-4 left-8 w-2 h-2 rounded-full bg-accent-cyan"
          style={parallaxStyle(18)}
          aria-hidden="true"
        />
        <span
          className="particle-dot hidden sm:block absolute top-16 right-4 w-1.5 h-1.5 rounded-full bg-dark-primary"
          style={{ ...parallaxStyle(24), animationDelay: "1.2s" }}
          aria-hidden="true"
        />
        <span
          className="particle-dot hidden sm:block absolute bottom-12 left-4 w-1.5 h-1.5 rounded-full bg-accent-purple"
          style={{ ...parallaxStyle(14), animationDelay: "2.1s" }}
          aria-hidden="true"
        />
        <span
          className="particle-dot hidden sm:block absolute bottom-6 right-12 w-2 h-2 rounded-full bg-accent-cyan"
          style={{ ...parallaxStyle(20), animationDelay: "0.7s" }}
          aria-hidden="true"
        />

        <div
          className="holo-ring pointer-events-none absolute w-80 h-80 sm:w-96 sm:h-96 rounded-full border border-accent-cyan/30"
          aria-hidden="true"
        />

        <div className="holo-float layered-deck-3d glass-panel-3d relative w-72 h-72 sm:w-80 sm:h-80 rounded-xl p-gutter-xs overflow-hidden">
          {!imgFailed ? (
            <img
              src="/src/assets/images/scamshield_holographic_3d_1796868167303.jpg"
              alt="Large holographic 3D ScamShield cybersecurity emblem"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            <div className="w-full h-full rounded-lg bg-gradient-to-br from-dark-surface-container-lowest via-dark-surface-container to-dark-surface-container-high flex flex-col items-center justify-center gap-gutter-sm">
              <svg width="96" height="96" viewBox="0 0 32 32" fill="none" aria-hidden="true">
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
              <span className="font-headline text-title-lg text-accent-cyan">ScamShield 3D</span>
            </div>
          )}
        </div>

        <div
          className="hidden sm:flex glass-float-card absolute -top-2 -left-2 md:-left-8 rounded-lg px-gutter-md py-gutter-sm items-center gap-gutter-sm"
          style={parallaxStyle(28)}
        >
          <div className="icon-3d-medallion w-9 h-9 rounded-md flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-risk-high text-title-lg" aria-hidden="true">
              gpp_bad
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-body text-label-sm text-dark-on-surface whitespace-nowrap">
              Phishing Link Blocked
            </span>
            <span className="font-mono text-mono-md text-accent-cyan tabular-nums whitespace-nowrap">
              96/100 Risk
            </span>
          </div>
        </div>

        <div
          className="hidden sm:flex glass-float-card absolute -bottom-2 -right-2 md:-right-6 rounded-lg px-gutter-md py-gutter-sm items-center gap-gutter-sm"
          style={parallaxStyle(22)}
        >
          <div className="icon-3d-medallion w-9 h-9 rounded-md flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-risk-low text-title-lg" aria-hidden="true">
              verified_user
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-body text-label-sm text-dark-on-surface whitespace-nowrap">
              Urgency Tactic Flagged
            </span>
            <span className="font-body text-label-sm text-dark-on-surface-variant whitespace-nowrap">
              Safe guidance ready
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
