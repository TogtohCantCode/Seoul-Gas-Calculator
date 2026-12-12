---
name: Seoul Gas Calculator
description: This cycle's city gas bill, projected from real daily weather.
colors:
  broadcast-navy: "#0d2340"
  navy-raised: "#163259"
  on-navy: "#ffffff"
  on-navy-muted: "#b9c8dc"
  signal-yellow: "#ffd166"
  page-white: "#ffffff"
  slate-step: "#f1f5f9"
  hairline: "#e2e8f0"
  hairline-strong: "#cbd5e1"
  slate-ink: "#0f172a"
  slate-muted: "#475569"
  link-blue: "#1d4ed8"
  saving-green: "#15803d"
  caution-amber: "#8a5300"
  alarm-red: "#b3261e"
  iso-deep-cold: "#686ee0"
  iso-cold: "#4076d4"
  iso-freezing: "#3a80c8"
  iso-chill: "#9fd3e6"
  iso-mild: "#e9e4c6"
  iso-warm: "#f3b562"
  iso-hot: "#da6a32"
  iso-very-hot: "#ba3824"
typography:
  bill:
    fontFamily: "Wanted Sans Variable, Pretendard, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(3rem, 6vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontFeature: "tnum"
  section:
    fontFamily: "Wanted Sans Variable, Pretendard, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Wanted Sans Variable, Pretendard, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Wanted Sans Variable, Pretendard, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, Segoe UI, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: "4px"
  md: "6px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "24px"
  s6: "32px"
components:
  broadcast:
    backgroundColor: "{colors.broadcast-navy}"
    textColor: "{colors.on-navy}"
  input-on-navy:
    backgroundColor: "{colors.navy-raised}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.md}"
    height: "36px"
  button:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "32px"
  text-action:
    textColor: "{colors.link-blue}"
  input:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "34px"
  segmented:
    backgroundColor: "{colors.hairline}"
    rounded: "{rounded.md}"
    padding: "3px"
---

# Design System: Seoul Gas Calculator

## Overview
**Creative North Star: "The Broadcast"**

The page is a weather report about your gas bill. A full-width navy header, like the graphics plate of a TV forecast, carries everything you came to check: the projected bill set very large, what you've spent, the daily cost, your budget, and the weather band, a strip of days coloured by temperature with the bill accumulating above it. Below the header the page goes quiet: plain text in two columns, sections divided by rules, no boxes.

All of the visual weight sits in one place on purpose. The header answers "is a bill shock coming?" at a glance; everything below it is reference material read only when needed. Settings live in a drawer under the header, opened from the profile line.

**Key Characteristics:**
- One navy plate holds the answer; the rest of the page is plain text.
- No cards. Sections are a heading over a 2px ink rule; rows are separated by hairlines.
- The isotherm scale is reserved for outdoor temperature.
- Korean and English carry equal weight; Korean wraps between words.
- Numbers are tabular everywhere; no monospace.

## Colors
A committed navy plate over a white page, with the isotherm scale doing the data work.

### Primary
- **Broadcast Navy** (#0d2340): the header plate; the selected sweep bar; checkboxes and range sliders. **Navy Raised** (#163259) for inputs and skeletons on the plate.
- **On Navy** (#ffffff) and **On Navy Muted** (#b9c8dc, 9.4:1 on navy): text on the plate.
- **Signal Yellow** (#ffd166): focus ring and the selected-day outline on the plate; the "close to budget" state.

### Neutral
- **Page White** (#ffffff), **Slate Step** (#f1f5f9, the settings drawer), **Hairline** (#e2e8f0, row dividers), **Hairline Strong** (#cbd5e1, input borders), **Slate Ink** (#0f172a, text and section rules), **Slate Muted** (#475569, secondary text, 7.6:1).

### Actions and state
- **Link Blue** (#1d4ed8): text actions ("Set 20.5°C", "Download CSV") and focus on white.
- **Saving Green** (#15803d), **Caution Amber** (#8a5300), **Alarm Red** (#b3261e). On the plate, budget states use lighter tints (#86efac, #ffd166, #fca5a5) and always carry text.

### Data: the isotherm scale
Interpolated between stops, −12°C to 26°C: Deep Cold (#686ee0), Cold (#4076d4), Freezing (#3a80c8, 0°), Chill (#9fd3e6), Mild (#e9e4c6), Warm (#f3b562), Hot (#da6a32), Very Hot (#ba3824). The coldest stops are lifted so they stand off the navy plate.

### Named Rules
**The One Plate Rule.** Navy appears as the header plate and as small marks of state (selected bar, checks, sliders). No other navy fields.
**The Isotherm Rule.** The temperature scale colours outdoor temperature and nothing else.

## Typography
**UI Font:** Wanted Sans Variable (SIL Open Font License 1.1, by Wanted Lab), self-hosted in `static/fonts/wanted-sans/` as the split variable build: 92 WOFF2 chunks behind `unicode-range`, so a page downloads only the characters it shows (about 100 KB in English, 215 KB in Korean). Weights 400–1000, `font-display: swap`, tabular figures supported. Falls back to Pretendard, Apple SD Gothic Neo, Malgun Gothic and the system sans. One family for everything; its squared, sturdy figures carry the bill.

### Hierarchy
- **Bill** (700, 3–4.5rem, line-height 1, −0.035em): the projected bill only.
- **Section** (600, 1.125rem): section headings over a 2px ink rule.
- **Body** (400, 0.875rem, 1.5): text, tips, table rows. Inputs are 16px on touch screens.
- **Label** (400–600, 0.75–0.8125rem, never under 12px): field labels, legend, table headers.

## Layout
Content max width 1280px with 32px side padding (16px under 860px). The header plate is full-bleed. Below it, two equal columns with a 56px gutter and 40px between sections (one column under 860px). The settings drawer is three columns on desktop, two under 1100px, one under 860px. Touch screens (`pointer: coarse`) get 44px targets.

## Elevation & Depth
Flat. Depth comes from the navy plate against the white page, not from shadows. The only shadow is the pressed segment in a segmented control (`0 1px 2px rgba(15,23,42,0.12)`), which marks state.

## Shapes
Small radii: 6px for inputs, buttons and the segmented track, 4px for segments, 3px for band cells and sweep bars. Rules, not boxes, organise the page.

## Components
- **Broadcast plate (signature):** top line (brand, data source dot, copy actions, EN/KR); the cycle line; the bill; spent, per-day and gas figures; budget input with a dot-and-text state; the profile line with "Edit home and boiler"; the weather band (cells coloured by temperature, forecast hatched, seasonal averages faded, cost line solid to today then dashed, today outlined in white, the selected day in yellow); the day detail line; the legend.
- **Settings drawer:** Home, Boiler and Meter-and-tariff groups, each headed by a hairline; a Done button returns focus to the profile line.
- **Section:** heading over a 2px ink rule, with an optional right-aligned figure or text action.
- **Tip row:** title, saving in green on the right, note below, blue text action to apply it.
- **Sweep bars:** bill at each setting; current bar navy; tap to apply.
- **Advice row:** coloured dot and label in a fixed left column, advice text on the right.
- **Daily log:** ruled table with a sticky header and an isotherm swatch per day.
- **States:** pulsing skeletons on the plate during the first load; the bill dims while updating; an inline error with "Try again"; empty states explain themselves.

## Do's and Don'ts
### Do:
- **Do** keep the bill and the band on the navy plate at every width.
- **Do** separate sections with a heading over a 2px ink rule, and rows with 1px hairlines.
- **Do** use blue text actions for "apply" and "download"; keep buttons for the drawer.
- **Do** colour temperatures only with the isotherm scale, with a halo on in-cell numbers.
- **Do** keep the font self-hosted with its OFL.txt beside it; never load it from a third-party CDN.
### Don't:
- **Don't** put content in cards or boxes below the plate.
- **Don't** add a second navy field or use navy decoratively.
- **Don't** use gradient text, one-sided accent borders, eyebrow labels or monospace numbers.
