# Giralda · Miami Gooners

The site takes its colors, square lettering and depth from the interactive Giralda Plaza scene. The club wordmark stays a piece of original art. Use live text everywhere else so the design can accommodate new matches, products and dates.

## Foundations

[The theme](../../src/theme.ts) supplies Material UI colors and exports each color as a CSS custom property. [Global styles](../../styles/globals.css) share those properties with Tailwind. [Giralda styles](../../styles/giralda.css) define the page width, controls, type and scarf trim.

| Role | Token | Where to use it |
| --- | --- | --- |
| Arsenal red | `--mg-red` | Primary actions with cream lettering. Use `--mg-hover` on hover and `--mg-base` along the bottom edge. |
| Black | `--mg-black` | The fixed navigation bar. |
| Warm white | `--mg-cream` | Main copy, photo borders, the venue section. Pair with ink on light surfaces. |
| Cannon gold | `--mg-gold` | Kickoff times, prices, active choices and keyboard focus. |
| Midnight indigo | `--mg-ink` | Page background, text on cream or gold. |
| Twilight | `--mg-panel`, `--mg-raised` | Drawers, filters, modal surfaces and rollover states. |
| Lavender | `--mg-muted`, `--mg-edge`, `--mg-rule` | Secondary text, interactive borders and quiet dividers, respectively. |

Use the labeled W, D and L indicators for results so the meaning survives without color. Reserve sunset pink and orange for the illustrations.

## Type and layout

[The font definitions](../../src/font.ts) load through Next.js. Jersey 10 is a single-weight display face. Keep headings uppercase at weight 400 and use a minimum of 28px. Use Space Grotesk for sentences, opponent names and long text. Use JetBrains Mono for controls, scores, prices and short labels.

Use `.mg-wrap` for the 1152px content area, with 16px gutters on phones. Use a 4px spacing unit, 2px control outlines, square corners and a solid lower edge on raised actions. Keep interactive targets at least 44px tall and leave room for the gold focus ring.

## Patterns

- **Home** — Keep the orbiting plaza exclusive to the home page. Use the red and white scarf to separate the street from the venue information. The map loads on request.
- **Matches** — Use ruled rows for fixtures, keep Miami time visible, and include the H or A indicator. Show six rows per group initially. Keep the complete schedule and results available through the expansion controls.
- **Opponent titles** — [OpponentTitle](../../src/OpponentTitle.tsx) uses the [club palette](../../src/constants/teamColors.ts) for fixture, result and gallery titles. The scarf uses the primary color and two stripes in the secondary color. Use the secondary color for lettering when it reaches 4.5:1 contrast, otherwise use white or black.
- **Photos and shop** — Reuse [SectionBanner](../../src/SectionBanner.tsx) for the waterfront, stars and fans. The supporter rows are zero-based, with row 1 in yellow and row 2 holding a scarf. Use static poses and preserve full-color photography.
- **Purchase and reading flows** — Keep the product, cart or policy in the foreground. Use the pixel face for short titles, monospace for choices, and body type for explanatory copy. Keep unavailable sizes visibly crossed out.
- **Motion** — Respect reduced motion. The existing hero has its own pause control. Use short color and press feedback for ordinary controls.
