# 🐸 El Coquí Avisador — OpenClaw skill for Puerto Rico

An [OpenClaw](https://openclaw.ai) skill that watches Puerto Rico's two free
public hazard feeds — **USGS earthquakes** and **NWS weather alerts** — and
delivers one short Spanish brief each morning, flagging only what's new.

Built for the DEV **OpenClaw Challenge: Round 2** (track: *All I Want for
Clawmas* — give yourself the gift of time).

![Demo](assets/demo-screenshot.png)

## Why

Living in Puerto Rico means checking the USGS map after every tremor and the
NWS page every time the sky darkens. El Coquí Avisador folds both into the
chat you already have open: your OpenClaw agent runs the skill on a daily
automation, dedupes against its state file, and only pings you with a 🆕 when
something actually happened.

## What's inside

- `skills/coqui-avisador/SKILL.md` — the OpenClaw skill definition
  (verified `✓ ready` in OpenClaw 2026.12.13, `openclaw skills list`).
- `skills/coqui-avisador/scripts/fetch.mjs` — zero-dependency Node script:
  queries USGS (PR bounding box, M≥2.5, 7 days) + NWS active alerts (PR),
  dedupes via `state.json`, writes `brief.md` + `brief.json` in Spanish/AST.
- `demo/coqui-avisador.html` — single-file visual demo (live fetch with a
  same-day snapshot fallback). Open it in any browser, no install.
- `automations.md` — the daily OpenClaw automation that delivers the brief.

## Architecture

```
OpenClaw daily automation (07:00 AST)
  └─ skill coqui-avisador (SKILL.md)
       └─ scripts/fetch.mjs ── USGS catalog (PR box, M≥2.5, 7d)
                            └─ NWS api.weather.gov (area=PR)
       dedupe vs state.json → brief.md + brief.json → agent delivers in chat
demo/coqui-avisador.html — single-file visual twin (same feeds, map,
emergency numbers, backpack checklist; snapshot fallback offline)
```

## Try it

```bash
node skills/coqui-avisador/scripts/fetch.mjs skills/coqui-avisador
cat skills/coqui-avisador/brief.md
```

Or just open `demo/coqui-avisador.html`.

## Install into OpenClaw

```bash
cp -r skills/coqui-avisador ~/.openclaw/workspace/skills/
openclaw skills list   # 🐸 coqui-avisador ✓ ready
```

Then add the daily automation from `automations.md`. The agent turn needs
whatever model provider you already use with OpenClaw; the data feeds
themselves are free and keyless.

## Honest notes

- Read-only public APIs; informational only, links to USGS/NWS for official
  guidance.
- Built with AI assistance (Muse), disclosed in the DEV submission.

## Demo page features (upgraded Dec 16, 2026)

`demo/coqui-avisador.html` is a single self-contained file (Leaflet 1.9.4
embedded, BSD-2) with:

- Live USGS quakes (M≥2.5, 7 days) + NWS PR alerts, with a real-data
  snapshot fallback when offline.
- **Interactive map** (Leaflet + OpenStreetMap/CARTO dark tiles): one
  magnitude-scaled, color-coded circle per quake; clicking a list item
  flies the map to that quake and opens its popup. Tiles need internet;
  markers/list work offline.
- **Puerto Rico emergency numbers** as tap-to-call cards. Verified
  Dec 16, 2026 against multiple current sources (Departamento de Salud
  PR hurricane-season graphic, PREPS portal preps.pr.gov, NMEAD listings,
  Metro PR): 9-1-1; NMEAD 787-724-0124; Policía 787-343-2020; Bomberos
  787-343-2330; LUMA 1-844-888-5862; AAA 787-620-2482; Cruz Roja PR
  787-758-8150; FEMA 1-800-621-3362; Línea PAS/crisis 9-8-8.
- **Emergency backpack checklist**: 14 items, 10-day self-sufficiency
  goal per NMEAD/Ready.gov Puerto Rico guidance, interactive checkboxes
  with progress bar saved in localStorage.

- Final polish (Dec 16): share/copy summary button, relative times
  ("hace 6 h"), severity-colored alerts, map reset, auto-refresh every
  10 min, keyboard-accessible quake rows, reduced-motion support,
  theme-color/favicon. USGS box widened to 17.7–18.7°N, 67.6–65.0°W
  (Mona Passage, Vieques/Culebra, north trench) in demo, script, skill.
