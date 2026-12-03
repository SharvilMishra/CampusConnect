---
name: "CampusConnect Design System"
description: "A calm, trustworthy editorial utility design system for CampusConnect, a Smart Campus Lost & Found platform."
---

## Overview

CampusConnect is a calm, credible, and welcoming campus utility platform designed for students, faculty, and staff. The visual language pairs a deep navy primary with clear sky blue accents on a cool off-white canvas (`#F7F9FB`), using crisp white cards (`#FFFFFF`), subtle 1px borders, and restrained shadows. Editorial typography pairs **Plus Jakarta Sans** headings with **Tinos** (a Times Roman–compatible serif) at 12px for running text, while **Spline Sans Mono** anchors report IDs.

The system avoids decorative gradients, glassmorphism, neon hues, and heavy drop shadows in favor of clarity, high contrast, and effortless task completion.

## Colors

The palette uses a deep navy primary (`#022448`) for authority and trust, paired with a clear sky blue secondary (`#006398`) for interactive accents, Found-item highlights, and active states. Semantic status colors (`error` for Lost items and form validation, `success` for Resolved status and Strong Matches, `warning` for Possible Matches) are reserved strictly for meaning and never used decoratively.

```yaml
colors:
  primary: "#022448"
  on-primary: "#FFFFFF"
  primary-container: "#1E3A5F"
  on-primary-container: "#EBF1FF"
  secondary: "#006398"
  on-secondary: "#FFFFFF"
  secondary-container: "#E7F2FF"
  on-secondary-container: "#003351"
  tertiary: "#7B5823"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#FFEEDC"
  on-tertiary-container: "#452B00"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#690005"
  background: "#F7F9FB"
  on-background: "#191C1E"
  surface: "#F7F9FB"
  surface-dim: "#D8DADC"
  surface-bright: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F2F4F6"
  surface-container: "#ECEEF0"
  surface-container-high: "#E6E8EA"
  surface-container-highest: "#E0E3E5"
  on-surface: "#191C1E"
  surface-variant: "#E0E2EB"
  on-surface-variant: "#43474E"
  outline: "#74777F"
  outline-variant: "#C4C6CF"
  inverse-surface: "#2D3133"
  inverse-on-surface: "#EFF1F3"
  inverse-primary: "#ADC8F5"
```

## Typography

**Plus Jakarta Sans** provides a friendly, geometric voice for page titles, hero headlines, and card titles. **Tinos** (Google Fonts' Times Roman equivalent) handles all running body text at 12px (`body-lg`, `body-md`, `body-sm`), while **Instrument Sans** handles compact UI labels and **Spline Sans Mono** renders report reference IDs (`RPT-1042`) and match point totals with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Tinos"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  body-md:
    fontFamily: "Tinos"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Tinos"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

CampusConnect uses a **Fixed-Max-Width Grid** (`1280px` container) on desktop with a 12-column structure and 24px gutters, collapsing gracefully to a 2-column tablet grid (`768px`) and a single-column fluid layout on mobile (`390px`) with 16px page margins. A strict 4px/8px spacing scale governs all padding, gaps, and section rhythm.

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

Hierarchy relies on **tonal surface stepping** and **low-contrast 1px outlines** (`outline-variant` `#C4C6CF` at 60%–100% opacity) rather than heavy shadows. Primary content sits on `surface-container-lowest` (`#FFFFFF`) cards against the `surface` (`#F7F9FB`) page ground. Interactive cards use a subtle `shadow-sm` lift on hover; modals and dropdowns use a crisp `shadow-md` with a clean border.

## Shapes

Corners are structured and approachable—never sharp-brutalist and never oversized pill blobs. Cards use `12px` (`md`), inputs and buttons use `8px` (`DEFAULT`), and status/type badges use `9999px` (`full`) or `6px` (`sm`) to stay compact and scannable.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated, using `transform`, `opacity`, and `color` only. Never animate layout properties or use `transition-all` on elements with explicit dimensions. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Helpful, calm, and factual. Clear campus-utility language without hype or buzzwords.
- **Capitalisation:** Sentence case for headings, labels, form fields, and buttons; uppercase only for compact 1-word status/type pills (`LOST`, `FOUND`, `ACTIVE`, `RESOLVED`).
- **Terminology:** Always use **Report** (not "Ticket" or "Post"), **Possible Match** (never "AI Match" or "Confirmed Match"), and **Mark as Resolved** (not "Delete" or "Archive").
- **Button labels:** Action-oriented verb phrases (`Report Lost Item`, `Check Possible Matches`, `Mark as Resolved`, `Submit Report`).
- **Dates & numbers:** Format dates consistently as `Dec 2, 2026` or `Nov 29, 2026`; apply `tabular-nums` to all scores, counts, and report IDs.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`

## Do's and Don'ts

- **Do** pair every status or type color with a clear text label and/or Material Symbol icon.
- **Do** clearly state that rule-based match scores are suggestions for verification, never AI predictions or proof of ownership.
- **Don't** use gradients, glassmorphism (`backdrop-blur`), neon colors, or decorative `border-l-4` stripes.
- **Don't** expose private contact details publicly by default.
