# Hiretide design system

Why the app looks the way it does, and the rules for keeping it consistent as you add features. Interviewers sometimes ask "how did you decide on the UI?", and this is your answer.

## The idea: a rising tide

A job hunt rises in stages: applied, online test, interview, offer. Each application adds to the tide that lifts you towards **hired**. That's the name, **Hiretide**, and the tagline: *Every application lifts the tide.*

Inside the app the stages are drawn as a **line with stops**:

- Each stage is a **stop** on the line.
- **Offer is the destination.** It's the only place the bold marigold colour appears, the same marigold as the sun in the logo.
- **Wishlist** is drawn as a dashed line, because you haven't set off yet.
- **Rejected branches off the line** instead of sitting on it, because a rejection isn't a step towards an offer.

The rising line appears in the logo, on the dashboard, and in the login screen's animation. Everything else is deliberately quiet so that's what people remember.

## Logo

![Brand sheet](client/public/brand/brand-sheet.png)

The symbol is **two waves**, the tide. The top wave rises to a **marigold sun** on the horizon: the offer you're heading towards. The lower, lighter wave gives the sense of water and depth. The wordmark is Bricolage Grotesque at weight 720, slightly tightened.

All logo files are in `client/public/brand/`:

| File | Use it for |
|---|---|
| `hiretide-logo.svg` / `.png` | Main logo on light backgrounds (README, resume, slides) |
| `hiretide-logo-on-dark.svg` / `.png` | Dark backgrounds |
| `hiretide-logo-mono.svg` | One-colour printing |
| `hiretide-mark.svg`, `hiretide-mark-on-dark.svg` | Symbol alone (avatars, small spaces) |
| `hiretide-app-icon.svg`, `icon-512.png`, `icon-192.png`, `apple-touch-icon.png`, `favicon-32.png` | Browser tab, phone home screen, social profile picture |
| `brand-sheet.png` | One-page overview |

The letters are converted to outlines (shapes), so the logo looks identical on any computer, even without the font installed.

**Rules:** leave clear space around the logo at least the height of the marigold sun. Don't recolour the sun, stretch the logo, or put it on a busy photo.

**Changing the logo:** edit `brand-src/make_brand.py` and run `python brand-src/make_brand.py`. It regenerates every file above **and** `client/src/components/brandArt.js`, which the app's `<Logo />` component reads, so the app and the files never drift apart.

## Colour

All colours are CSS variables in `client/src/styles.css`, defined twice: once for light mode and once for dark mode (`:root[data-theme='dark']`).

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--ink` | `#141830` | `#EEF0FA` | Text, headings |
| `--paper` | `#F4F6FA` | `#0F1226` | Page background |
| `--surface` | `#FFFFFF` | `#171B36` | Panels, cards, inputs |
| `--muted` | `#52597A` | `#A7ADCF` | Secondary text |
| `--route` | `#3846D1` | `#8792FF` | The line, primary buttons, links, focus rings |
| `--marigold` | `#F0A202` | `#F5B42A` | **Offer only**, plus the follow-up count |
| `--teal` | `#0A7262` | `#3CC7AD` | Skills you have, high match |
| `--coral` | `#BF2F37` | `#FF6B70` | Rejected, missing skills, due dates, errors |

Each stage also has its own colour (`--st-applied`, `--st-interview`, …), used for dots, lane tints and card edges, plus a **darker text version** (`--st-text-applied` …) for labels, because bright yellows and light blues aren't readable as small text on white. Components set `--st` and `--st-text`, and the shared styles read them, so one rule styles all six stages.

### Readability
Every text colour is checked against the background it sits on with `brand-src/contrast.py`, using the WCAG AA standard: **4.5:1 for normal text, 3:1 for large text**. All pairs pass in both themes. Body text is 16px at weight 450, and nothing is smaller than 13px.

**Rule:** never type a hex colour in a component. Use a variable, so dark mode keeps working.

## Type

- **Bricolage Grotesque**: headings, big numbers, company names. It has slightly quirky shapes that give the app its character.
- **Instrument Sans**: everything else (UI text, forms, tables). Calm and very readable.

Both are bundled with the app through `@fontsource` packages, so they load even without internet access to Google Fonts.

The type scale is in `--fs-xs` (13px) … `--fs-3xl` (48px), each step about 1.25× the last. Copy is sentence case everywhere: no all-caps labels.

## Layout

```
┌──────────┬─────────────────────────────────────┐
│ Logo     │  Page title                 [Action] │
│ Jump to  │  One-line summary                    │
│          │                                      │
│ Nav      │  Content (left-aligned, max 1080px;  │
│          │  the board goes up to 1440px)        │
│          │                                      │
│ Theme    │                                      │
│ You      │                                      │
└──────────┴─────────────────────────────────────┘
```
On phones the sidebar becomes a slim top bar plus a bottom tab bar, and the dashboard route turns vertical.

**Radius hierarchy:** 16px for panels and lanes, 10px for cards, buttons and inputs, 6px for small tags. Bigger containers get rounder corners.

## Motion

Motion is used only where it explains something:
- The **login animation** plays once: a ticket travels from Applied to Offer, then stops.
- The **dashboard line draws itself** once when the page loads.
- **Responses to your actions:** the match dial fills, toasts slide in, the palette opens, lanes highlight while you drag over them.

Everything is switched off when the operating system's "reduce motion" setting is on (see the end of `styles.css`).

## Accessibility checklist
- Every interactive element shows a visible focus ring (`:focus-visible`).
- The board works without a mouse: Tab to a card, then use ← → to move it and Enter to open it.
- Toasts are announced to screen readers (`aria-live`).
- The palette uses dialog / listbox / option roles and supports the arrow keys.
- Colour is never the only signal: stages always show their name, and missing skills have a dashed border as well as a colour.
- Text colours meet WCAG AA contrast in both themes.
