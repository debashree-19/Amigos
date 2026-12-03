---
name: "RIGOL India Store"
description: "Clean, high-trust technical e-commerce design system pairing deep RIGOL green (#003740), burnt orange (#B95118), and warm yellow (#EAB308) on crisp white surfaces."
---

## Overview

RIGOL India Store is a light-mode technical e-commerce storefront for electronic test and measurement instruments—oscilloscopes, spectrum analyzers, waveform generators, and benchtop power supplies. The layout combines the approachable, structured retail rhythm of a modern online store (utility bar, category-first navigation, promo bento showcase, 6-column product shelves, trust strip, and structured contact hub) with crisp engineering clarity.

## Colors

The palette preserves the brand's core colors verbatim: **RIGOL Green** (`#003740`) for primary trust, headers, and dark footer anchors; **RIGOL Orange** (`#B95118`) for high-priority commercial actions and price/promo callouts; and **RIGOL Yellow** (`#EAB308`) for highlight badges and active accents on crisp `#FFFFFF` white grounds. Supporting surfaces and text tones are drawn directly from the generated tonal spreads.

- **Brand & Primary (`#003740`):** Establishes engineering authority in navigation, primary trust surfaces, and the footer anchor.
- **Orange Action (`#B95118`):** Drives "Shop Now", "Add to Cart", and featured promotional accents.
- **Yellow Highlight (`#EAB308`):** Marks new releases, calibration badges, and promotional tags paired with dark ink (`#251A00`).
- **Tonal Surfaces:** Pure `#FFFFFF` canvas grounds paired with cool neutral-teal container tints (`#EBF2F4`, `#DCE4E6`) for category tiles, trust strips, and the footer contact hub.

```yaml
colors:
  rigol-green: "#003740"
  rigol-orange: "#B95118"
  rigol-yellow: "#EAB308"
  primary: "#003740"
  on-primary: "#FFFFFF"
  primary-container: "#D5F6FF"
  on-primary-container: "#001F25"
  secondary: "#B95118"
  on-secondary: "#FFFFFF"
  secondary-container: "#FFEDE7"
  on-secondary-container: "#351000"
  tertiary: "#EAB308"
  on-tertiary: "#251A00"
  tertiary-container: "#FFEFD3"
  on-tertiary-container: "#251A00"
  surface: "#FFFFFF"
  surface-dim: "#EBF2F4"
  surface-container-low: "#F7FDFF"
  surface-container: "#EBF2F4"
  surface-container-high: "#DCE4E6"
  on-surface: "#151D1F"
  on-surface-variant: "#40484A"
  outline: "#586062"
  outline-variant: "#C0C8CA"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

A technical, high-legibility pairing of **Afacad Flux** for geometric headlines, **Instrument Sans** for clean UI and product metadata, and **Source Code Pro** for model numbers, bandwidth specs, and tabular INR (`₹`) pricing.

```yaml
typography:
  display-lg:
    fontFamily: "Afacad Flux"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Afacad Flux"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first **Fixed-Max-Width Grid** (`1280px` container) with generous side margins, collapsing cleanly to 2-column and single-column stacks on smaller viewports. Built on an 8px spacing rhythm with a 4px half-step for compact badge and spec-pill padding.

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

Flat tonal layering with crisp 1px `outline-variant` borders (`#C0C8CA`) rather than heavy drop shadows. Product cards, promo banners, and the structured contact hub use subtle surface-container shifts (`#FFFFFF` on `#EBF2F4` or `#F7FDFF` on `#FFFFFF`) to separate interactive regions cleanly.

## Shapes

Structured, approachable geometry: `8px` (`DEFAULT`) on product cards and inputs, `12px` (`md`) on promo bento cards and contact panels, `16px` (`lg`) on major container sections, and `9999px` (`full`) on category pills and status badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Crisp, immediate feedback on interactive controls. Hover states on product cards, category tiles, and buttons transition color and elevation within `120ms`. Nothing loops or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Clear, technical, and trustworthy—like an authorized test-equipment distributor speaking to electronics engineers, R&D labs, and university buyers.
- **Capitalisation:** Title Case for navigation items, category names, and section headers; Sentence case for subtitles, trust descriptions, and policy links.
- **Numbers & Currency:** All prices in Indian Rupees (`₹`) using `tabular-nums`, e.g., `₹34,900`, `₹1,18,500`. Specifications (bandwidth, sample rate, channels) use concise technical units (`100 MHz`, `1 GSa/s`, `4 Ch`).
- **Action Labels:** Direct commercial verbs (`Shop Now`, `Add to Cart`, `Browse Categories`, `Request Quote`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
