---
name: Arun Portfolio
description: Minimal monochrome darkroom portfolio for video editing, graphic design, and digital marketing.
colors:
  primary-accent: "#6cb8ff"
  canvas-bg: "#09090b"
  surface: "#111114"
  surface-hover: "#18181d"
  ink: "#f4f4f5"
  muted: "#b4b4be"
  dim: "#a4a4af"
  line: "rgba(255, 255, 255, 0.11)"
  line-strong: "rgba(255, 255, 255, 0.24)"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "3.052rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  contact-display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(2.25rem, 6vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.953rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  subhead:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.563rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Jost, system-ui, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Jost, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  body:
    fontFamily: "Jost, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0.005em"
  description:
    fontFamily: "Jost, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  mono-meta:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "0.08em"
    fontFeature: "tabular-nums"
rounded:
  control: "4px"
  media: "4px"
  pill: "999px"
spacing:
  s-16: "16px"
  s-24: "24px"
  s-32: "32px"
  s-48: "48px"
  s-64: "64px"
  s-96: "96px"
  s-128: "128px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas-bg}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.ink}"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    size: "44px"
  filter-chip:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  filter-chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas-bg}"
    rounded: "{rounded.control}"
  media-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.media}"
  play-pill:
    backgroundColor: "rgba(9, 9, 11, 0.88)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "56px"
---

# Design System: Arun Portfolio

## Overview
**Creative North Star: "The Darkroom Screening Room"**

This portfolio behaves like a quiet, calibrated screening suite where the frame recedes and the work—trailers, reels, OTT posters, and YouTube thumbnails—supplies the color and energy. The system is built on a pure neutral dark canvas (`#09090b`) overlaid with a zero-dependency WebGL scroll-driven monochrome grain reveal (`#bgShader`, transitioning neutrally across `#09090b`, `#1e1e20`, and `#2e2e31` with static spatial film-plate grain).

It avoids decorative card-grid clutter, loud multi-color gradients, colored spotlights, redundant counters, and technical jargon. Typography, generous negative space, crisp hairline dividers, and high-contrast monochrome surfaces carry the entire hierarchy while a single cool-ice accent (`#6cb8ff`) marks key states and focal words.

**Key Characteristics:**
- Zero-dependency static HTML/CSS/JS architecture compatible with both `http(s)://` and `file://`.
- Monochrome neutral darkroom palette with one restrained accent (`#6cb8ff`).
- Spatial film-plate grain rising smoothly on scroll with zero blue cast or hard edges.
- Self-hosted `Playfair Display`, `Jost` (open-source geometric counterpart to Awwwards' tagged `Playfair + Gotham` pairing), and `JetBrains Mono` typography on a disciplined `1.25` (Major Third) scale.
- Strict `8px` modular spacing rhythm organized into three distinct page acts.

## Colors
A calm monochrome zinc hierarchy calibrated for WCAG AA (`>= 4.5:1`) readability over both flat dark surfaces and the live WebGL grain canvas.

### Primary
- **Ice Focus** (`#6cb8ff` / `--accent`): Reserved strictly for the single hero emphasis word (`stories`), active navigation underlines, active cut indicator bars, text selection (`rgba(108, 184, 255, 0.28)`), keyboard `:focus-visible` outlines, and email hover links.

### Neutral
- **Obsidian Canvas** (`#09090b` / `--bg`): Primary page ground, HTML `color-scheme: dark` surface, and WebGL shader base color.
- **Screening Surface** (`#111114` / `--surface`): Opaque dark fill for cards, video stage chrome, poster fallback frames, client logo tiles, and the lightbox dialog.
- **Elevated Slate** (`#18181d` / `--surface-hover`): Hover background shift for ghost buttons, icon links, and interactive client tiles.
- **Chalk Ink** (`#f4f4f5` / `--ink`): Primary headings, button fills, active filter chips, and high-contrast titles.
- **Silver Muted** (`#b4b4be` / `--muted`): Secondary copy, descriptions, nav defaults, and inactive titles—always set at weight `400` or higher so strokes remain crisp on dark backgrounds.
- **Quiet Metadata** (`#a4a4af` / `--dim`): Uppercase monospace labels, years, indices, and footer metadata.
- **Hairline** (`rgba(255, 255, 255, 0.11)` / `--line`): Section dividers, row borders, and resting card outlines.
- **Strong Hairline** (`rgba(255, 255, 255, 0.24)` / `--line-strong`): Interactive borders on buttons, hovered cards, lightbox frames, and service divider tops.

### Named Rules
**The Monochrome Backdrop Rule.** Background light and grain must remain purely neutral greyscale (`R ≈ G ≈ B` on `#09090b` → `#1e1e20` → `#2e2e31`). Never tint the ambient shader blue or add colored spotlight beams; color belongs solely to `#6cb8ff` interactive states and the portfolio artwork itself.

**The Single Accent Rule.** Use `#6cb8ff` sparingly as a pointer, never as a fill wash. Keep large buttons, cards, and headings in neutral chalk (`#f4f4f5`) or darkroom obsidian (`#09090b`).

## Typography
**Display Font:** `Playfair Display` (variable `400–900`, self-hosted in `fonts/playfair-display-latin*.woff2` with `Georgia, serif` fallback). High-contrast editorial serif reserved for the brand masthead, hero headline, section titles, `Instagram Reels` title, and closing contact callout — finished with a subtle inline SVG `feTurbulence` print-grain texture (`--word-grain`) clipped to the glyph fills.
**Body Font:** `Jost` (variable `100 900`, self-hosted in `fonts/Jost-Variable.woff2` with TTF fallback). Geometric warmth (closest open-source match to Awwwards' *Playfair + Gotham* pairing) with clean optical balance for navigation, buttons, body copy, and descriptions.
**Label / Metadata Font:** `JetBrains Mono` (weights `400–500`, self-hosted in `fonts/jetbrains-mono-latin*.woff2`). Used strictly for tabular metadata: video indices (`01`–`05`), experience date ranges (`2026 – 2017`), platform tags, and footer links.

### Hierarchy
- **Display (Hero)** (`Playfair Display` `700`, `2.441rem` mobile / `3.052rem` desktop, `line-height: 1.1` / `1.08`, `letter-spacing: -0.02em`, `max-width: 18ch`, `text-wrap: balance`): Hero statement only, with subtle print-grain texture over a vertical metallic gradient (`#ffffff` → `#c6c6d0`) and solid `#6cb8ff` on the accent word.
- **Contact Display** (`Playfair Display` `700`, `clamp(2.25rem, 6vw, 4.25rem)`, `line-height: 1.06`, `letter-spacing: -0.02em`): Closing `"Let's work together."` callout with `--word-grain` texture.
- **Headline (Section Titles)** (`Playfair Display` `700`, `1.563rem` mobile / `1.953rem` desktop, `line-height: 1.15`, `letter-spacing: -0.015em`): Primary section headings (`Selected Video Work`, `Thumbnails & Posters`, `About & Experience`) with `--word-grain` texture.
- **Subhead (Subsection Titles)** (`Playfair Display` `700`, `1.25rem` mobile / `1.563rem` desktop, `line-height: 1.25`, `letter-spacing: -0.01em`): Nested showcase titles such as `Instagram Reels` with `--word-grain` texture.
- **Title (Card & Row Headings)** (`Jost` `600`, `1.25rem`, `line-height: 1.3`, `letter-spacing: -0.01em`): Video stage title, service titles, experience roles, and lightbox title.
- **Hero Lead** (`Jost` `400`, `1rem` mobile / `1.125rem` desktop, `line-height: 1.55`, `max-width: 50ch`, `text-wrap: pretty`): Opening value statement under `h1`.
- **Body** (`Jost` `400`, `1rem`, `line-height: 1.55`, `letter-spacing: 0.005em`): Nav links, buttons, cut list titles, and default copy.
- **Description** (`Jost` `400`, `0.875rem`, `line-height: 1.5`, `color: --muted`): Video stage descriptions, reel summaries, service copy, and experience scopes.
- **Metadata** (`JetBrains Mono` `400–500`, `0.75rem`, `line-height: 1.35`, `letter-spacing: 0.08em`, `uppercase`, `tabular-nums`, `color: --dim`): Indices, dates, client labels, and `BACK TO TOP ↑`.

### Named Rules
**The Crisp Dark-Stroke Rule.** Never render secondary or muted copy lighter than `font-weight: 400` on `#09090b`. Establish hierarchy through color (`--ink` → `--muted` → `--dim`), scale, and spacing instead of thin strokes.

**The No-Eyebrow Rule.** Section headings stand directly on their own without tiny uppercase kicker labels above them.

## Layout
A single centered container (`--max-w: 1120px`, horizontal fluid padding `clamp(20px, 4vw, 40px)`) driven by a strict `8px` spacing scale (`16px`, `24px`, `32px`, `48px`, `64px`, `96px`, `128px`) and mobile-first breakpoints (`640px`, `768px`, `1024px`).

### Act Rhythm
- **Act 1 — Showcase (`Hero`, `#work`, `#artwork`):** Tight internal rhythm (`32px`–`48px` padding) connecting headline directly to video cuts, vertical reels, and artwork grid; ends with a generous `128px` desktop bottom pause (`64px` mobile).
- **Act 2 — Credentials (`#about`):** `64px` top pause leading into two-column bio + experience timeline (`minmax(0, 1fr) minmax(0, 1.2fr)`) and a studio/OTT logo grid (`3` cols mobile, `4` tablet, `6` desktop); ends with a `128px` desktop bottom pause (`64px` mobile).
- **Act 3 — Closing (`#contact`, `.site-footer`):** `96px` top/bottom desktop spacing framing the display contact callout above a compact hairline-divided footer (`16px` mobile / `24px` desktop).

### Responsive Grids
- **Video stage (`#work`):** `1` column mobile (with horizontal swipe pill switcher for `#cutList`) → `minmax(0, 1.25fr) minmax(0, 1fr)` at `>= 768px`.
- **Instagram Reels (`.reels-grid`):** `2×2` grid on mobile → `4` equal columns at `>= 768px`, each frame strictly `aspect-ratio: 9 / 16`.
- **Artwork gallery (`#artwork`):** Horizontal swipe strip on mobile (expands to `2`-col grid on `Show all`) → `2` cols at `>= 640px` → `4` cols at `>= 1024px`.
- **Services (`.services-grid`):** `1` column mobile → `2` columns at `>= 768px`.

## Elevation & Depth
Flat tonal layering anchored by hairline rules (`1px solid var(--line)`). Depth comes from subtle surface shifts (`#09090b` → `#111114` → `#18181d`) and the fixed WebGL grain scroll reveal rather than nested shadows.

**Shadow Vocabulary:**
- **Floating Play Control** (`0 8px 24px rgba(0, 0, 0, 0.45)`): Applied to `.play-pill` and `.reel-play` so circular play icons separate cleanly over bright thumbnails and posters.
- **Lightbox Panel** (`0 24px 64px rgba(0, 0, 0, 0.68)`): Applied to `.lightbox-panel` above its `rgba(0, 0, 0, 0.88)` scrim.
- **Sticky Header Glass** (`backdrop-filter: blur(10px)` over `rgba(9, 9, 11, 0.86)`): Used functionally on `.site-header` so scrolling content softens beneath navigation links.

## Shapes
- **Architectural Sharp Corners (`4px` radius):** Applied uniformly to buttons, icon buttons, filter chips, video stage container, reel preview frames, artwork cards, client logo tiles, and the lightbox dialog.
- **Circular Media Controls (`999px` pill):** Reserved exclusively for play icon overlays (`.play-pill` at `56×56px`, `.reel-play` at `44×44px`).
- **Rule-Separated Lists (`0px` radius):** Experience rows, desktop cut lists, and service columns sit directly on the canvas divided by hairline borders rather than enclosed boxes.

## Components
- **Primary Button (`.btn-primary`):** High-contrast chalk fill (`#f4f4f5`) with obsidian text (`#09090b`), `4px` radius, `min-height: 44px`, `0 14px` padding; lightens to `#ffffff` on hover. Used for the single primary hero CTA (`Watch selected cuts`).
- **Ghost & Icon Buttons (`.btn-ghost`, `.btn-icon`):** Transparent fill, `1px solid var(--line-strong)` border, `4px` radius, `44px` minimum height (`.btn-icon` square `44×44px` used for the Hero mail icon); shifts to `--surface-hover` with `--ink` border on hover.
- **Navigation (`.site-header`):** Sticky `56px` min-height bar with `Arun` brand wordmark on the left and 4 links (`Work`, `Artwork`, `About`, `Contact`, each `min-height: 44px`) on the right. Active section displays a `1px` `--accent` bottom underline via `IntersectionObserver`.
- **Video Stage & Cut List (`.stage-box`, `#cutList`):** `16:9` preview stage with lazy click-to-play YouTube embed (only clicking `#stageOverlay` starts playback; clicking `#cutList` loads metadata/thumbnail without redirecting). Active desktop row shows a `2px` `--accent` left border and `--surface` fill; mobile renders horizontal snap-scrolling pills with full-border highlight.
- **Instagram Reels Cards (`.reel-link`):** Vertical `9:16` `.reel-media` container showing a static poster image (`object-fit: cover`, `loading="lazy"`) and centered `.reel-play` icon. On desktop hover (`matchMedia('(hover: hover)')`) or keyboard `focusin` (respecting `prefers-reduced-motion`), lazily injects and plays the animated preview (`data-preview-gif` or `<video data-src>`), dimming `.reel-play` to `opacity: 0.22`; pauses/resets on leave or blur. Title (`<strong>`) and short description (`<p>`) sit directly below—no arrows, ratios, or `REEL 01` badges.
- **Artwork Filter & Gallery (`.filter-btn`, `.art-card`, `#lightbox`):** Single-row filter pills (`All`, `YouTube`, `OTT Posters`) without item counts; active chip inverts to `--ink` fill with `--bg` text. Cards reveal full artwork inside an accessible focus-trapped lightbox dialog (`Escape`, `ArrowLeft`, `ArrowRight`).
- **Experience Rows & Client Grid (`.exp-row`, `.client-item`):** Hairline-divided timeline rows pairing a `115px` tabular year range column (most recent year first, e.g. `2026 – 2025`) with role, company, and scope; client logos sit inside `56px` tall `--surface` tiles.
- **Contact & Footer (`.contact-section`, `.site-footer`):** Large display `"Let's work together."` callout paired with an underlined `mailto:` link. Footer pairs copyright/location metadata with `36×36px` bordered Instagram and LinkedIn icon links and a monospace `BACK TO TOP ↑` link.
- **Scroll Gradient Reveal Canvas (`#bgShader`):** Fixed `z-index: 0` WebGL canvas rendering a pure monochrome grainy wave that rises and recedes smoothly per section via exponential damping (`prefers-reduced-motion` renders statically at `elapsed = 0`).

## Do's and Don'ts
### Do:
- **Do** keep all text contrast at `>= 4.5:1` (`--ink`, `--muted`, `--dim`) over `#09090b`, `#111114`, and the live WebGL grain wave.
- **Do** use `min-height: 44px` on primary interactive controls and preserve crisp `2px solid #6cb8ff` `:focus-visible` outlines.
- **Do** use `tabular-nums` on every numeric index, date range, and counter-free metadata label.
- **Do** respect `prefers-reduced-motion: reduce` by freezing WebGL scroll velocity and disabling hover image/play-button scale transforms while preserving color/opacity feedback.
- **Do** keep assets self-hosted and zero-dependency so the site works identically on `http(s)://` and `file://`.

### Don't:
- **Don't** add exact asset counts (`(12)`, `Showing X of Y`, `05 Cuts · 04 Reels`) to headers, filters, buttons, or lightbox bars.
- **Don't** put `FPS` specs, technical protocol notes (`file://`), or eyebrow labels above section headings.
- **Don't** add blue/colored background gradients, spotlights, or glowing borders behind cards; keep `#bgShader` strictly neutral monochrome.
- **Don't** auto-load or autoplay heavy reel preview GIFs/videos on initial load or touch/mobile devices.
- **Don't** ship thin (`font-weight: 300` or lighter) secondary text on dark surfaces or default light-mode browser scrollbars (`color-scheme: dark` must remain set).
