---
name: coqui-avisador
description: "Vigila sismos (USGS) y alertas del tiempo (NWS) de Puerto Rico y entrega un resumen diario en español, marcando solo lo nuevo."
metadata:
  {
    "openclaw":
      {
        "emoji": "🐸",
        "requires": { "bins": ["node"] },
      },
  }
---

# El Coquí Avisador 🐸

Puerto Rico shakes and floods on its own schedule. This skill turns two free
public feeds into one short Spanish brief, so the user stops doom-checking
three apps every morning.

## What it does

1. Runs `scripts/fetch.mjs`, which queries:
   - **USGS** earthquake catalog, Puerto Rico bounding box
     (17.7–18.7°N, 67.6–65.0°W — includes Mona Passage, Vieques/Culebra, north trench), last 7 days, magnitude ≥ 2.5.
   - **NWS** active alerts for area `PR` (api.weather.gov, no key needed).
2. Dedupes against `state.json` in the skill folder — anything already
   reported is listed without the 🆕 marker; only genuinely new events are
   flagged, so a daily automation never repeats itself.
3. Writes `brief.md` (human-readable, Spanish, AST times) and `brief.json`
   (structured, for other skills/automations to consume).

## How the agent should use it

- On a daily automation (see `automations.md` in the project repo), run the
  script, read `brief.md`, and deliver it to the user's chat channel.
  Lead with anything 🆕; if nothing is new, say so in one line — silence
  with a heartbeat, not a wall of repeats.
- If the user asks "¿tembló?" or "¿hay alertas?", run the script first and
  answer from `brief.json`, citing magnitude, place, and AST time.
- Tune with env vars: `COQUI_DAYS` (window, default 7) and `COQUI_MIN_MAG`
  (default 2.5). For aftershock sequences, lower to 2.0 temporarily.

## Safety

Read-only public APIs, no keys, no writes outside the skill folder. The
brief is informational — for official guidance it links USGS/NWS and never
invents evacuation advice.
