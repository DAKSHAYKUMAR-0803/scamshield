---
name: "ScamShield Design System"
description: "A calm, high-contrast dark navy and electric blue cybersecurity design system built for clarity, trust, and rapid threat comprehension."
---

## Overview

ScamShield is a consumer-friendly cybersecurity web application designed to help students, parents, elderly people, and everyday smartphone users detect and understand suspicious SMS and WhatsApp messages. The visual personality is **calm, trustworthy, and decisive**—combining the authority of a modern security product with the approachability of a consumer utility.

The interface uses a **Modern Dark** aesthetic grounded in deep midnight navy surfaces, crisp electric blue actions, and disciplined semantic risk indicators (green for low risk, amber for medium risk, red for high risk). Every layout choice prioritizes readability, generous breathing room, and clear visual hierarchy so users of any technical background can paste a message and immediately understand the verdict.

## Colors

The palette pairs deep navy surfaces with vibrant blue interactive accents and strict semantic risk tokens. Surface tiers step outward from `#0C0E16` (deepest canvas) to `#1D1F27` (elevated analyzer cards) and `#282A32` (interactive hover states), avoiding pure `#000000` to prevent text halation.

- **Primary & Blue Accents:** Electric blue (`#2563EB` container, `#B4C5FF` dark primary) anchors the brand mark, primary "Analyze Message" action, and focus rings.
- **Risk Indicators (Semantic Only):** Green (`risk-low`), amber (`risk-medium`), and red (`risk-high`) are reserved exclusively for risk scores, highlighted suspicious phrases, and warning/safety badges—never used decoratively.

```yaml
colors:
  risk-low: "#34D399"
  on-risk-low: "#022C22"
  risk-low-container: "#064E3B"
  on-risk-low-container: "#A7F3D0"
  risk-medium: "#FBBF24"
  on-risk-medium: "#451A03"
  risk-medium-container: "#451A03"
  on-risk-medium-container: "#FDE68A"
  risk-high: "#F87171"
  on-risk-high: "#450A0A"
  risk-high-container: "#450A0A"
  on-risk-high-container: "#FECACA"
  accent-cyan: "#22D3EE"
  accent-purple: "#A855F7"
  light:
    primary: "#004AC6"
    on-primary: "#FFFFFF"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#495C95"
    on-secondary: "#FFFFFF"
    secondary-container: "#ACBFFF"
    on-secondary-container: "#394C84"
    tertiary: "#943700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#BC4800"
    on-tertiary-container: "#FFEDE6"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#191B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F3FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E7E7F3"
    surface-container-highest: "#E1E2ED"
    on-surface: "#191B23"
    surface-variant: "#DFE1F4"
    on-surface-variant: "#434655"
    outline: "#737686"
    outline-variant: "#C3C6D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B4C5FF"
  dark:
    primary: "#B4C5FF"
    on-primary: "#002A78"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#B4C5FF"
    on-secondary: "#182D63"
    secondary-container: "#33467E"
    on-secondary-container: "#A4B6F5"
    tertiary: "#FFB596"
    on-tertiary: "#581E00"
    tertiary-container: "#BC4800"
    on-tertiary-container: "#FFEDE6"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E1E2ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#191B23"
    surface-container: "#1D1F27"
    surface-container-high: "#282A32"
    surface-container-highest: "#32343D"
    on-surface: "#E1E2ED"
    surface-variant: "#434655"
    on-surface-variant: "#C3C6D7"
    outline: "#8D90A0"
    outline-variant: "#434655"
    inverse-surface: "#E1E2ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#0053DB"
```

## Typography

ScamShield uses a crisp geometric-sans and neo-grotesque pairing for effortless legibility across desktop monitors and mobile screens. **Wix Madefor Display** gives headlines and risk scores confident structure, **Instrument Sans** keeps explanations and message previews comfortable to read for all age groups, and **Spline Sans Mono** highlights URLs, phone numbers, and numeric risk scores with tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Centered Max-Width Grid** (`max-w-5xl` / `1024px`) on desktop that collapses gracefully to a **Single-Column Fluid Stack** on mobile (`390px`), keeping the message analyzer as the unmistakable visual centerpiece. A strict 4px/8px spacing rhythm ensures consistent alignment between inputs, sample chips, and analysis result cards.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is conveyed primarily through **tonal surface layering** paired with subtle low-contrast hairline borders (`outline-variant` at low opacity) and soft ambient shadows. Primary interactive cards (`surface-container`) sit cleanly above the deep navy canvas (`surface`), while nested message previews and warning breakdown items use `surface-container-low` or `surface-container-high` to separate content without heavy box-shadow clutter.

## Shapes

Rounded corners soften the cybersecurity aesthetic so the tool feels approachable and modern rather than intimidating. Primary cards and the message textarea use `lg` (`16px`), buttons and sample message chips use `md` (`12px`) or `full` (`9999px`) for pill badges, and inline highlighted phrase spans use `sm` (`6px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and reassuring. Button hovers and chip selections respond within `120ms`, while the analysis results panel enters with a smooth `250ms` deceleration curve (`cubic-bezier(0.2, 0, 0, 1)`) and the risk score meter animates smoothly to its target percentage. All animations respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, calm, and protective—never alarmist or overly technical. Explain *why* a message is risky in plain language a student or grandparent can act on immediately.
- **Capitalisation:** Sentence case for headings, explanations, and safety actions; concise title case for the brand name ("ScamShield") and risk level badges ("Low Risk", "Medium Risk", "High Risk").
- **Button and action labels:** Verb-first and outcome-focused ("Analyze Message", "Clear", "Try a sample message").
- **Numbers:** Use `tabular-nums` for the `0–100` risk score so digits never jitter during animated score updates.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
