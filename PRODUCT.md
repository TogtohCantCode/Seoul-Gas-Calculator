# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Residents of Seoul, Gyeonggi and Incheon who pay a residential city-gas bill: Korean households and foreign residents (students, expats) in equal measure. Both languages (Korean, English) are first-class.

They open it often and briefly during a billing cycle, mostly in winter, on a phone at home or on a laptop/desktop, to answer one question: how big will this cycle's gas bill be, and is it on track?

## Product Purpose

Projects the full billing-cycle gas bill from the user's home profile, boiler settings and real daily weather since the cycle started, plus the live forecast for the days left. Success: a user knows within seconds whether a bill shock is coming, and what a specific boiler change would save in won.

## Positioning

The gas company bill arrives after the money is spent. This tracks the current cycle day by day from real weather (Open-Meteo history + 14-day forecast) and prices each setting change (target temperature, ondol water temperature, schedule, interval heating) in won before the bill exists.

## Operating Context

- Checked mid-cycle, repeatedly; the boiler controller is often nearby.
- Korean residential tariffs: unit rate (₩/MJ), base charge, calorific value, correction factor, 10% VAT. Users may copy these from their own bill.
- Korean heating vocabulary: ondol (floor heating water temperature), indoor thermostat mode, interval/away (예약) mode.

## Capabilities and Constraints

- Flask backend: `POST /api/estimate` (projection, daily ledger, 7-day forecast plan, savings tips with one-click apply, per-schedule-block costs, meter calibration), `POST /api/sweep` (bill at a range of settings).
- Inputs: region, cycle start, cycle length, housing type, area (pyeong), household size, orientation, stove type, top/corner, older building, boiler mode, temperatures, heating hours, 24h schedule (4 blocks), interval pattern, tariff overrides, meter reading.
- Client features: budget tracking with daily allowance, CSV export of the daily log, share link, copy summary, EN/KO switch, saved state in the browser.
- Estimates come from a hand-calibrated heating model, not measured data; they must read as estimates.
- No dependencies beyond Flask; static files served from `static/`.

## Brand Commitments

Name: Seoul Gas Calculator (서울 도시가스 계산기). No other binding identity assets.

## Evidence on Hand

No testimonials, user counts or savings statistics exist. Never fabricate them. Tariff defaults are hard-coded in `app.py` and should be checked against a current bill.

## Product Principles

1. The projected bill and whether it is on track come first; everything else supports that answer.
2. Every number is honest about being an estimate, and about where its data came from (live weather vs. fallback averages).
3. Advice is priced in won and applicable in one click.
4. Korean and English users get the same product, not a translation afterthought.
