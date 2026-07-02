
## Vision

Glossa presents language learning as a cinematic, emotionally resonant experience — not a gamified quiz app. The visual language draws from luxury editorial design: deep darkness, warm gold accents, serif typography, and fullscreen landmark photography. Every interaction should feel deliberate and considered.

---

## Color Palette

The palette is strictly limited to five roles:

| Role | Value (OKLCH) | Description |
|---|---|---|
| Background | `oklch(0.07 0.008 265)` | Near-black with a faint cool undertone |
| Foreground | `oklch(0.95 0.010 82)` | Warm parchment white |
| Gold accent | `oklch(0.72 0.12 65)` | The signature luxury color — used for borders, labels, CTAs, and highlights |
| Muted text | `oklch(0.50 0.012 82)` | Secondary copy, captions, placeholders |
| Surface card | `oklch(0.09–0.11 0.008 265)` | Slightly lifted card backgrounds |

Supporting tones (amber `oklch(0.82 0.09 72)` and champagne `oklch(0.88 0.06 80)`) appear in the hero slides to vary per-country warmth.

**Never** use blue, green, or any cool hue as a primary accent. Gold is the only accent color.

---

## Typography

Two font families only:

| Role | Font | Usage |
|---|---|---|
| Body / UI | **Cormorant Garamond** | Labels, body copy, nav links, form fields, captions. Use `font-style: italic` for tags and subtitles. |
| Display / Headings | **Playfair Display** | Page titles, slide headlines, brand name (GLOSSA), button text, section headers |

### Rules
- Heading `font-weight`: 800 (Playfair Display). Body `font-weight`: 400–600 (Cormorant Garamond).
- Labels and tag pills: `letter-spacing: 0.28–0.44em`, `text-transform: uppercase`, italic, ~11–13px.
- Body copy: `font-size: clamp(17px, 1.6vw, 22px)`, `line-height: 1.65`.
- Headlines: `font-size: clamp(36px, 5.2vw, 78px)`, `line-height: 1.06`, `letter-spacing: -0.01em`.
- Never use more than two font families. Never use sans-serif on this site.

---

## Spacing & Layout

- Page padding: `clamp(24px, 6vw, 80px)` horizontal.
- All sections use full-width layouts with content constrained to `max-width: 1200px` centered.
- Auth forms: max-width `440px`, centered vertically and horizontally.
- Flexbox for all component layouts. CSS Grid only if a true 2D panel layout is required (e.g. feature cards).

---

## Components

### Brand Intro (BrandIntro)
A full-screen takeover on first load. Letters of "GLOSSA" drop in one by one with a 3D `rotateX` spin animation. Two gold hairline rules expand symmetrically above and below. An italic tagline fades up. The whole overlay fades out after ~3.8s and reveals the page.

### Navbar
Fixed to the top. Transparent with a gradient fade to transparent below. Logo in Playfair Display 800 weight. Nav links in Cormorant Garamond italic uppercase. Gold-filled "Begin" button links to `/register`. "Sign in" text link links to `/login`.

### Hero Sections (HeroSlideshow)
Three full-viewport-height (`100svh`) sections stacked vertically — one per country (Tajikistan, Russia, United Kingdom). Each section features:
- A fullscreen `next/image` background photograph
- A left-to-center vignette overlay plus a bottom fade-to-black
- A gold dot + uppercase italic tag pill
- A Playfair Display 800 headline in two lines
- Cormorant Garamond body copy (max 500px wide)
- A country label + accent line + slide counter in the bottom-right corner
- A vertical line + "Scroll to explore" cue on the first slide only

Users scroll naturally through the three sections. No autoplay or carousel controls.

### Feature Cards (FeatureCards)
Three equal-width panels in a horizontal row (Flexbox). Each card contains:
- A custom SVG icon (Neuron, Passport, Compass)
- An uppercase italic label
- A Playfair Display headline
- Body + detail text revealed on hover (max-height transition)
- A stat number + stat label at the bottom
- On hover: card grows wider (flex-grow), a gold left-border accent line slides up, the icon and stat number switch to gold

Below the cards: a philosophy manifesto paragraph and a four-step numbered "How It Works" list.

### CTA Section (CTASection)
Deep black background. Four animated moving RGB edge strips (top, bottom, left, right) cover the entire viewport — rainbow gradients that travel along their length in alternating directions at ~4s. Two CTA buttons:
- **"Chart Your Course"** — solid amber-orange fill with an ember shimmer on hover, pulsing fire glow animation, links to `/register`
- **"Continue the Journey"** — gold outline, gold shimmer on hover, links to `/login`
Clicking either button triggers a sun-burst flash effect (radial white-hot core expanding to a solar corona). A footer bar sits below with the GLOSSA wordmark, copyright, and Privacy / Terms / Contact links.

---

## Auth Pages (Register, Login, Verify Email, Logout)

All auth pages share a layout (`app/(auth)/layout.tsx`) with:
- Same near-black background and ambient gold radial glow at the top
- GLOSSA wordmark linking back to `/` with a horizontal gold hairline rule
- Content centered vertically and horizontally
- A dark card shell (`oklch(0.09)` background, `1px oklch(1 0 0 / 8%)` border, `border-radius: 6px`) housing the form

### AuthCard
Reusable card shell. Contains a 32px gold left-aligned rule, a Playfair Display title, an optional Cormorant Garamond subtitle with a link, and a padded card body.

### AuthInput
Styled form input. The label is uppercase italic Cormorant Garamond. On focus: gold border (`oklch(0.72 0.12 65 / 0.65)`) with a soft gold outer glow. On error: red border + red label. Hint text and field errors rendered below the input.

### AuthSubmit
Full-width Playfair Display uppercase button in gold fill. On hover: lifts 2px and glows with a gold drop-shadow.

### AuthAlert
Inline banner for success (gold tint) and error (red tint) messages with a matching border.

### Verify Email
Six individual digit-box inputs laid out in a row. Each digit box:
- 52×64px, centered Playfair Display 700
- Border changes to gold when a digit is entered
- Plays a `digit-pop` scale keyframe on entry
- Supports paste (auto-distributes across boxes) and arrow-key navigation
A 60-second cooldown governs the "Resend code" action.

---

## Animation Inventory

| Name | Usage |
|---|---|
| `letter-drop` | Brand intro — each GLOSSA letter drops in with 3D rotateX |
| `fade-up` | Scroll cue, taglines — slides up from 24px offset |
| `slide-in` | Hero background images — subtle scale-in on mount |
| `rgb-edge-move` | CTA edge strips + button shimmer — background-position sweep |
| `fire-glow` | Primary CTA button on hover — amber pulsing box-shadow |
| `gold-shimmer-glow` | Outline CTA button on hover — gold pulsing box-shadow |
| `sun-burst` | On button click — radial expansion of white-hot → corona |
| `digit-pop` | Verify-email code boxes — brief scale bounce on digit entry |
| `input-glow` | (defined, available) — auth input focus glow if needed |

---

## Photography

Each of the three hero sections uses a fullscreen cinematic photograph:

| Slide | Subject |
|---|---|
| Tajikistan | Ismoil Somoni monument, Dushanbe — golden bronze statue, vivid blue sky, modern plaza |
| Russia | Red Square, Moscow — Saint Basil's Cathedral, vibrant daytime, cobblestones |
| United Kingdom | Tower Bridge, London — aerial, golden-hour light, Thames reflection |

Photos should be vivid, sharp, and photojournalistic in feel — not cinematic dark. The dark mood is created entirely by the gradient overlays layered on top.

---

## Border Radius

Very minimal rounding: `3–6px` for cards and buttons. The design avoids large rounded corners, which would undercut the editorial premium feel.

---

## Do Not

- Use sans-serif fonts anywhere on the marketing site or auth pages
- Add blue, green, teal, or purple as accent colors
- Use gradients on text (exception: hero gradient overlays over photos)
- Use emojis or decorative blobs as filler
- Auto-advance the hero sections — users scroll themselves
- Add shadows on text (exception: subtle `text-shadow` on the brand intro name)
