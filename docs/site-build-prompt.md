# Build prompt — ARUN EDITS portfolio ("The Timeline")

Paste everything below the line into Claude Code (or any coding agent), opened in an empty folder or a new branch.

---

## 0. Role and how to work

You are a senior creative developer and art director. Your sites win Awwwards Site of the Day. Build **the best video editor portfolio on the web** for **Arun**, a film and OTT editor, graphic designer and digital marketer from Tamil Nadu, India.

**Skills to use (load them before writing any code):**
1. `ui-ux-pro-max`: run `--design-system` for the base system, `--domain gsap` for every motion pattern, `--domain ux` for accessibility and navigation, and `--stack html-tailwind` for implementation. **Override its palette and fonts with Section 3 below.** Its default (pink, Inter, Brutalism) is wrong for this brand. Keep its rules on pinning limits, reduced motion, contrast and touch targets.
2. `design-taste-frontend`: follow its anti-generic rules, the one-section-per-screen rule, the finishing pass and its browser checker.
3. Run the checklists from both skills before you deliver.

**Process:**
1. Read this whole brief first.
2. Reply with a **one-page plan**: the scene list, the scroll direction of each scene, the font and colour tokens, and the risks. Then wait for approval.
3. Build one scene at a time. After each scene, take screenshots at 375, 768, 1440 and 1920 px wide and check them before moving on.
4. Never invent facts about Arun. Anything marked `[[PLACEHOLDER]]` stays visibly marked in the build so he can fill it in.

---

## 1. Concept: "The Timeline"

The whole site **is an editing timeline**. Each section is a clip, scrolling moves the **playhead**, and a running **timecode** shows where you are. Sections join with real edits (hard cuts, dips to black, J-cuts and match cuts), not generic fades.

The second layer is **space**. Arun's brand is an astronaut drifting through his career, ending on the Moon. Space is the setting; editing is the language. When the two meet, the editing language wins.

**The one sentence a jury should remember:**
"The site scrolls like a film playing on an editor's timeline, and the scrolling *is* the edit."

**Tone:** calm, confident, cinematic and exact. Every move must look on purpose and nothing should be decoration for its own sake. Think A24 title cards, Criterion menus, a DaVinci Resolve UI at 2 a.m., and NASA mission documents.

---

## 2. Content (use exactly this; do not invent more)

### Identity
- Name: **Arun** (full name for the footer: Arunkumar)
- Roles: Video Editor · Graphic Designer · Digital Marketing Executive
- Email: **arunkumar.edits@gmail.com**
- Instagram / LinkedIn / phone / location: `[[PLACEHOLDER]]`
- Featured YouTube edit: https://youtu.be/MxyMBRS0SOQ
- Main statement (hero): **"I Edit Stories. I Design Impact."**
- Secondary line: **"Film, OTT & Digital Visuals"**

### About (manifesto)
> From on-set cuts to theatrical trailers & high-CTR screens.
> No filler, no guesswork — 6+ years inside film production houses and digital studios turning raw footage and creative briefs into OTT-compliant masters, scroll-stopping thumbnails, and cohesive campaign visuals built to perform.

Stats: **6+ Years** · **50+ Delivered Releases** · Film & OTT · YouTube · Graphic Design
Tools: Premiere Pro · DaVinci Resolve · After Effects · Photoshop `[[confirm]]`

### Experience (chronological; this is the "Flight Time" log)
| Years | Role | Company |
|---|---|---|
| 2017 → 2022 | Video Editor & Assistant Cinematographer | Effects Lab Studio |
| 2023 → 2025 | Video Editor & Digital Marketing Executive | DIVO |
| 2025 → 2026 | Film Editor & Spot Editor | KadhaiShorts |

One-line description per role: `[[PLACEHOLDER]]`

### Worked with (studios & OTT)
Studios: AGS Entertainment · Lyca Productions · Raaj Kamal Films International · Divo Movies · Indo Overseas Films · Passion Studios · Sathya Jyothi Films · Thirupathi Brothers
OTT platforms: Prime Video · aha · MX Player
Logo files are in `images/` in the existing repo. Reuse them as monochrome SVG or PNG.

### Work: three reels
1. **Trailers & Reels**
   - The Chaser — Promo Cut (Prime Video)
   - IOF — Tamil (cut series, 5 cuts)
   - YouTube edits & promos (5 videos) and Instagram Reels (4)
   - Real titles and links for the rest: `[[PLACEHOLDER]]`
2. **Thumbnails & Posters**: filters YouTube / OTT Posters / Banners
   - The Verdict — Amazon Prime OTT poster and mastering
   - Further images: `[[PLACEHOLDER]]` (reuse the existing `images/` folder)
3. **OTT & Commercial**
   - **01 · OTT Delivery** (Prime Video · aha · MX Player): OTT movie mastering. Full technical mastering, colour-space conformance, multi-track audio packaging verified against strict streaming QC specs. Tags: 4K/HD Masters · Colour Conformance · Audio & Sub QC
   - **02 · Commercial Visuals** (Amazon · Meesho): e-commerce product photoshoots. Clean studio product photography, colour-accurate retouching, conversion-focused A+ catalogue creatives. Tags: Studio Lighting · Colour Retouching · A+ Listing Assets

### Field Notes (director's commentary; Arun must approve each line)
01 The story is already in the footage. My job is to find it.
02 The cut you don't notice is the best cut.
03 A trailer is a promise. Don't over-promise, don't under-sell.
04 The thumbnail is the first frame.
05 QC is respect. The last 1% is what the viewer never forgives.
06 Short doesn't mean easy. Every second has to earn its place.
07 Tools change. Taste doesn't.

### Contact
"Rec · Roll camera" → **Let's Create.** → email (copy button and mailto) → socials.

---

## 3. Visual system (overrides the skill defaults)

### Colour: "Night Edit Bay"
| Token | Value | Use |
|---|---|---|
| `--ink` | `#050507` | page background (never pure black) |
| `--ink-2` | `#0C0D12` | panels, timeline bar |
| `--film` | `#ECE7DD` | main text (warm film white, never pure white) |
| `--film-dim` | `#8A877F` | secondary text (check contrast is ≥ 4.5:1 on `--ink`) |
| `--signal` | `#FF5A1F` | the one accent: astronaut-suit orange, playhead, CTA |
| `--rec` | `#E5322D` | the REC dot only |
| `--ice` | `#9CC9FF` | timeline audio waveform, small highlights (≤ 5% of screen) |
| `--line` | `rgba(236,231,221,.12)` | hairlines, grid |

Rules: one accent only (orange). No gradients on text and no glassmorphism, because Arun rejected frosted glass. Add a 3% film grain over everything (an animated SVG noise filter, paused under reduced motion).

### Type: three families, chosen for the concept
- **Display: Archivo (variable, `wdth` 62–125, `wght` 100–900)**, from Google Fonts.
  It's used very large (12–22vw). The **width axis is the signature**: headlines start condensed (`wdth 62`) and widen to `wdth 125` as they enter, like a 1.33x anamorphic lens being "de-squeezed" by the scroll. Use all caps with tight tracking (−0.04em) and `line-height` 0.82.
- **Accent: Instrument Serif Italic**, for at most one or two words per screen ("Stories.", "Impact.", "Create."). It gives a human, editorial contrast against the technical type.
- **Mono / UI: JetBrains Mono 400/500**, for the timecode, log labels, track names, tags and buttons. Use uppercase with tracking 0.18–0.28em at 11–13px. This is the "software" voice.
- Body: Archivo `wdth 100`, weight 400, 17–19px, `line-height` 1.55, at most 62ch wide.
- Fluid scale with `clamp()`: 12 / 14 / 17 / 22 / 32 / 56 / 96 / 18vw.
- Self-host the font files (woff2, subset to Latin) with `font-display: swap` and preload the display font.

### Grid & layout
- 12 columns with 24px gutters, and a visible 1px `--line` grid that appears faintly during transitions (like the "safe area" guides in an editing app).
- Asymmetric, editorial composition: big type bleeds off the edges, and small mono labels sit in the corners like slate info.
- **Letterbox bars:** 2.39:1 bars slide in during the hero and the work reels, then retract.
- Corner HUD, fixed: top-left `ARUN EDITS`, top-right `● REC 00:00:00:00` (live timecode), bottom-right `SCENE 03 / 07`.

---

## 4. Signature systems (build these first)

### 4.1 The timeline bar (navigation, progress and concept)
A bar fixed to the bottom of the screen, 64px tall on desktop and 28px on phones:
```
V1 ▕ OPEN ▏▕ ABOUT ▏▕ FLIGHT TIME ▏▕   WORK   ▏▕ NOTES ▏▕ CREDITS ▏
A1 ▁▂▃▅▃▂▁▂▃▂▁▁▂▃▅▇▅▃▂▁▂▃▂▁▂▃▅▃▂▁▁▂▃▂▁▂▃▅▃▂▁▂▃▂▁▂▃▅▃▂▁▂▃▂▁▂▃▅
              ▲ playhead (orange, 2px) = scroll progress
```
- Each clip's width is proportional to that scene's scroll length. Labels are in mono.
- **Clicking a clip** scrolls smoothly to that scene, so this is the main navigation. Make it keyboard-reachable (`role="navigation"`, a focus ring on every clip) with `aria-current` on the active clip.
- The A1 waveform is a static SVG that "plays": the part left of the playhead is lit in `--ice`.
- The timecode `HH:MM:SS:FF` (24fps) is calculated from scroll position, with a jog-wheel feel: frames tick fast when you scroll fast.
- Hover a clip to see a thumbnail preview of that scene (like scrubbing in Premiere).
- On phones it shrinks to the playhead strip and the timecode. Tapping it opens a full-screen scene list.

### 4.2 Directional scroll (the scroll moves in different directions)
Native vertical scroll with **Lenis** smoothing (`lerp 0.1`) and **GSAP ScrollTrigger** + **SplitText** + **Flip** (all free since GSAP 3.13). Scenes change direction on purpose:
| Scene | Direction | Why |
|---|---|---|
| Opening | vertical (pinned) | the title sequence |
| About | vertical | reading |
| Flight Time | **horizontal** (pinned; vertical scroll moves the track sideways) | a career *is* a timeline |
| Worked With | **two rows moving in opposite directions** (scroll-linked) | rolling credits |
| Work reels | **horizontal film strip**, then **zoom into the selected clip** (Flip) | flipping through dailies |
| Field Notes | vertical, with **diagonal** frame drift (±4°) | the margins of a script |
| Credits | **upward roll** (classic end credits) | the ending |

Rules from ui-ux-pro-max: pin at most 3 scenes. Use `scrub: 1`, call `ScrollTrigger.refresh()` after fonts and images load, and test on a mid-range Android phone. **On phones every horizontal scene becomes vertical with swipeable cards (touch targets ≥ 44px).** Never take over the user's scroll: the scrollbar, keyboard (Space, PgDn, arrow keys) and back button must keep working.

### 4.3 Cuts between scenes (the transition library)
Build a small `cut(type, from, to)` helper. Each scene boundary uses one of these:
- **Hard cut:** a 1-frame white flash at 4% opacity plus an instant swap (no easing). Use it twice at most, at the high-energy moments.
- **Dip to black:** 300ms down, 400ms up (`expo.inOut`).
- **Match cut:** a shape in scene A Flips into the same shape in scene B, for example the "O" of STORIES becomes the circular Moon.
- **J-cut:** when sound is on, the next scene's audio fades in 0.8s before its picture.
- **Whip pan:** horizontal motion blur (a CSS `filter: blur` on a single axis using an SVG feGaussianBlur stdDeviation="20 0"), used for the horizontal scenes.

### 4.4 Cursor
A 10px orange dot that follows the mouse with an easing delay (lerp 0.18). Over a video it becomes a 72px ring labelled `PLAY`, over a horizontal strip `DRAG ⇆`, and over a link `OPEN`. Hide it on touch devices and keep the system cursor available under `prefers-reduced-motion`.

### 4.5 Sound (optional, off by default)
A mono `SOUND OFF / ON` toggle in the HUD. It plays a low room tone (−30 LUFS loop, under 300KB, Opus), a soft tick for each timecode second on fast scrolls, and a projector whir during the Work strip. All of it goes through the Web Audio API and only starts after the user clicks. Remember the choice in `localStorage`.

---

## 5. Scenes in detail

### SCENE 00: Slate intro (loader, ≤ 1.6s, shown once per session)
A black screen with a film slate drawn in mono:
`PROD: ARUN EDITS   ROLL: 01   SCENE: 00   TAKE: 1   DATE: [today]`
A clapper bar closes with a click (sound if on). A 3-2-1 countdown leader circle sweeps, then a hard cut to Scene 01. The countdown speed follows real asset loading. Skip it with any key or tap, and skip it entirely under reduced motion.

### SCENE 01: Opening, "I Edit Stories. I Design Impact." (pinned, 250vh)
- Starts black. Letterbox bars are in place.
- Line 1, **I EDIT**, sets in from `wdth 62` to `wdth 125`. Then **Stories.** in Instrument Serif Italic writes in, with its letters revealed through a mask that follows the scroll.
- Line 2, **I DESIGN IMPACT.**, cuts in from the right (hard cut).
- Behind the text, a slow Earth-rise: the blue-white rim of the planet with a thin sunrise flare, built as a **pre-rendered video loop** (WebM/AV1 plus an MP4 fallback, ≤ 2.5MB, poster frame first). The astronaut (from the existing `astronaut/` module, or a Veo/Flow clip of the orange-suit astronaut giving a peace sign) floats right of centre, far behind the type.
- The **statement mask move**: the black screen closes in so the words become windows. You see space *through* the letters. Then the camera pushes into the counter of the "O" and through it into Scene 02. This is a **match cut** (the circle in the O becomes the circle of the About portrait).
- HUD: `LOG 01/04 · ORBITAL`, and `Hi, I'm Arun` in mono, top-left.

### SCENE 02: About, "Source Monitor / Program Monitor"
- A two-monitor layout like an editing app. **Left: SOURCE** shows raw, flat LOG-looking footage of Arun (`[[PLACEHOLDER: portrait video or photo]]`). **Right: PROGRAM** shows the same frame, graded.
- A **grade slider** between them (draggable, and keyboard-accessible with arrow keys) wipes LOG → graded. This shows his colour skill in one gesture.
- Under the monitors is the manifesto, revealed **line by line** (SplitText lines rise out of a mask, staggered 80ms, at most 8 lines).
- The stats are mono counters that count up: `6+ YEARS`, `50+ RELEASES`. The tool chips Premiere · DaVinci · After Effects look like timeline clip labels.

### SCENE 03: Flight Time / Experience (pinned; horizontal; 300vh)
- Vertical scroll moves a **horizontal track**. Each job is a **clip on V1**, with its width proportional to its years (2017–2022 is the widest).
- Clip contents: years in large Archivo (`2017 → 2022`), the role in Instrument Serif, the company in mono and the one-line description.
- **Keyframe diamonds** mark the year boundaries. When the playhead crosses one, the year flips like a split-flap display.
- The astronaut's **cameo** happens here: he drifts far behind the track, slowly tumbling, with his tether trailing (the existing module, `data-astronaut-cameo`).
- End: a **whip pan** into Scene 04.

### SCENE 04: Worked With (rolling credits)
- Two rows of **huge outlined studio names** moving in opposite directions, driven by scroll. The name crossing the centre line **fills solid orange**.
- Underneath is a calm row of monochrome logos. Hover a logo to make it full opacity with a soft glow.
- A large stat sits in the middle: **50+** (Archivo 22vw, `wdth` changing with the scroll) with `DELIVERED RELEASES` in mono.

### SCENE 05: Work, "Dailies" (horizontal film strip, then Flip zoom)
- A full-screen **35mm film strip** with sprocket holes, edge codes and frame numbers, scrolling sideways (vertical scroll drives it; drag also works).
- The three reels are chapters on the strip: **TRAILERS & REELS** → **THUMBNAILS & POSTERS** → **OTT & COMMERCIAL**, with a mono chapter card between each.
- **Hover a frame** to play a muted 3–5s preview loop (`preload="none"`, loaded only when near the screen). **Click** it and the frame **Flips** to full-screen 2.39:1 with letterbox bars, then the YouTube or Instagram embed loads (lite-youtube style: poster first, iframe only on click). Close it with Esc, ✕ or the back button (use `history.pushState` so each project has a deep link like `#work/the-chaser`).
- **Thumbnails & Posters** becomes a **contact sheet**: a 4-column grid of frames. Filter chips (YouTube / OTT Posters / Banners) reorder it with GSAP Flip. The "selected take" gets a red grease-pencil circle drawn in with an SVG stroke animation.
- **OTT & Commercial**: two large chapter cards built like **QC reports**, with mono spec tables (`4K / HD MASTERS ✓ · COLOUR CONFORMANCE ✓ · AUDIO & SUB QC ✓`) and the platform logos.

### SCENE 06: Field Notes ("Director's Commentary")
- A `COMMENTARY: ON / OFF` toggle sits at the top of the Work scene and here.
- The seven notes appear as **handwritten-looking margin notes on script pages**: off-white paper cards at slight angles (±4°) that drift diagonally as you scroll. Use Instrument Serif Italic with a mono number (`NOTE 03`).
- With commentary ON, small numbered markers also appear on the Work frames from Scene 05, linking to the notes.

### SCENE 07: Credits + Contact (upward roll, then the Moon)
- **"Rec · Roll camera"** in mono with a blinking red dot → **LET'S CREATE.** (Archivo plus Instrument Serif on "Create.") → the email in large text with a **copy button** ("COPIED ✓" feedback, `aria-live`) and a mailto link → socials.
- Then the **end credits roll upward**: `EDITED BY Arun · COLOUR Arun · DESIGN Arun · STUDIOS [list] · PLATFORMS [list] · TOOLS [list] · SPECIAL THANKS [[PLACEHOLDER]]`.
- **Post-credits scene:** the camera settles on the Moon. The astronaut (from the existing `astronaut/` module) has landed and sits in his orange chair facing us. On a small screen in front of him, Arun's showreel plays. He looks up at the sky. A final mono line reads `END OF ROLL 01 · © 2026 ARUNKUMAR`.

---

## 6. The astronaut

- Reuse the existing self-contained module in `astronaut/`. Add it with 3 lines: the CSS link, `<div data-astronaut="moon"></div>` after the footer, and the script tag. Mark Scene 03 with `data-astronaut-cameo`.
- Its z-index is 4–5, so it always sits **behind** the content (`main { position: relative; z-index: 10 }`).
- **There must be only one astronaut** on the whole site. Don't add an astronaut photo to the About scene.
- **Do not** add Earth at the bottom of the page, a rear view, a clapperboard prop, a laptop or tray table, or frosted-glass panels. Arun rejected all of these.

---

## 7. Motion rules (from ui-ux-pro-max, `--domain gsap`)
- Easing tokens: `--ease-out: cubic-bezier(.16,1,.3,1)` for reveals, `expo.inOut` for cuts and Flips, `none` for scrubbed motion.
- Durations: micro 150–250ms, reveals 600–900ms, cuts 300–700ms. Exits run about 30% faster than entrances.
- Animate only `transform`, `opacity`, `clip-path` and the font-variation `wdth`. Never animate width, height or top.
- Stagger at most 8 items at 60–90ms.
- **`prefers-reduced-motion`:** no pinning, no Lenis, no letterbox, no grain movement, no slate. Every scene shows its final state, and the timeline bar still works as navigation.
- Pause every video and canvas when it's off-screen (IntersectionObserver) or the tab is hidden.

---

## 8. Stack & performance
- **Vite + vanilla JS (ES modules) + Tailwind**, or plain CSS with the tokens above. No React is needed. GSAP (ScrollTrigger, SplitText, Flip, Observer) and Lenis.
- Images: AVIF/WebP with `srcset`, `width`/`height` set, lazy below the fold. Video: AV1/WebM + H.264 MP4, a poster frame first, `muted playsinline loop`.
- Budgets: LCP < 2.0s on 4G, CLS < 0.05, INP < 150ms, and JS ≤ 120KB gzipped before media. Lighthouse ≥ 90 for Performance, Accessibility, Best Practices and SEO.
- SEO: real text in the HTML (no text baked into canvases), `<h1>` = "Arun — Video Editor & Graphic Designer", meta and Open Graph image (a 1200×630 slate frame), JSON-LD `Person`.
- It must work without JS: the content is readable top to bottom in a single column.

---

## 9. Accessibility (CRITICAL; these are scored as Usability)
- Contrast ≥ 4.5:1 for all text, including the mono labels over video.
- All keyboard paths work: skip link, timeline clips, grade slider, filter chips, video modal (focus trap, Esc to close, focus returns to where it was).
- Visible `:focus-visible` rings (2px `--signal`, 3px offset).
- Videos: captions where there's dialogue, and pause controls on anything that auto-plays for more than 5s.
- Decorative layers (grain, astronaut, stars, letterbox) are `aria-hidden` and `pointer-events: none`.
- Touch targets ≥ 44×44px. Nothing works only on hover; every hover effect has a tap equivalent.

---

## 10. Do NOT
- No emoji as icons (use Lucide/SVG). No stock "creative" blobs, no gradient meshes, no glassmorphism, no purple-blue AI gradients.
- No generic fade-up on every element. Each scene has **one** hero motion and the rest stays still.
- No scroll-jacking that breaks the scrollbar, keyboard or the back button.
- No invented projects, clients, numbers or quotes.
- Don't change files inside `astronaut/`. It's owned separately.

---

## 11. Definition of done
- [ ] All 8 scenes (00–07) built, with the timeline bar and timecode working.
- [ ] Directional scroll works on desktop. Phones get a vertical fallback with swipeable cards.
- [ ] Screenshots at 375 / 768 / 1440 / 1920 checked for every scene.
- [ ] The reduced-motion version is complete and attractive (not broken).
- [ ] Lighthouse ≥ 90 ×4, with the score report attached.
- [ ] The ui-ux-pro-max pre-delivery checklist and the design-taste-frontend finishing pass both pass.
- [ ] A list of every `[[PLACEHOLDER]]` left, for Arun to fill in.
- [ ] A one-paragraph Awwwards submission description: concept, tech and credits.
