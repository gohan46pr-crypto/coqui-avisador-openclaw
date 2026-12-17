---
title: "🐸 El Coquí Avisador: an OpenClaw skill that watches Puerto Rico's quakes and weather so I don't have to"
published: false
tags: openclawchallenge, ai, javascript, puertorico
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

## What it does

Living in Puerto Rico means two reflexes: after every tremor, open the USGS
map; every time the sky darkens, check NWS alerts. **El Coquí Avisador** is
an OpenClaw skill that folds both free public feeds into one short Spanish
brief delivered in the chat I already have open — and, crucially, it only
flags what's **new** since the last run, so a daily automation never repeats
itself.

On its first real run (Dec 16, 2026) it found 6 quakes in 7 days — including
an M3.4 north of Levittown that same afternoon — and 2 active NWS rip-current
statements. The second run reported "0 nuevos", exactly as designed.

## How it works

- **Skill** (`skills/coqui-avisador/SKILL.md`): tells the OpenClaw agent when
  to run it (daily automation, or when I ask "¿tembló?"), how to lead with
  🆕 items, and to stay to one line when nothing changed. Verified
  `✓ ready` in OpenClaw 2026.12.13 via `openclaw skills list`.
- **Script** (`scripts/fetch.mjs`, zero dependencies): queries the USGS
  earthquake catalog (Puerto Rico bounding box, M≥2.5, 7-day window) and
  `api.weather.gov` active alerts for PR — both free, no API keys. It
  dedupes against a `state.json` in the skill folder and writes `brief.md`
  (Spanish, AST times) plus `brief.json` for other automations.
- **Automation**: a 07:00 AST daily OpenClaw cron turn runs the skill and
  delivers the brief to my chat channel (`automations.md` in the repo).
- **Demo page**: a single-file HTML twin of the brief for anyone who wants
  to see it without installing OpenClaw first. It grew beyond a twin: an
  interactive Leaflet/OpenStreetMap map with magnitude-scaled quake
  markers (click a quake, the map flies to it), tap-to-call Puerto Rico
  emergency numbers (9-1-1, NMEAD, LUMA, AAA, Cruz Roja…), and an
  interactive 10-day emergency-backpack checklist with saved progress —
  because an alert is only useful if you know where it happened, who to
  call, and whether you're ready.

OpenClaw manages the state (dedup file), the schedule (automation), and the
delivery (chat channel); the skill supplies the domain workflow. That's the
meaningful-use line I aimed for: not a chatbot wrapper, but a recurring job
the agent owns.

## Demo

<!-- TODO before publishing: embed short demo video (required) showing
     1) openclaw skills list with coqui-avisador ready,
     2) script run + brief.md,
     3) demo page. Screenshot: assets/demo-screenshot.png -->

![El Coquí Avisador demo](assets/demo-screenshot.png)

## Track

**All I Want for Clawmas** — it eliminates a recurring daily headache
(manual quake/weather checking) and gives back a few minutes and a lot of
calm every morning. Practical usefulness, time saved, and ease of adoption
(zero keys, zero dependencies) are exactly its judging emphasis.

## Setup

```bash
cp -r skills/coqui-avisador ~/.openclaw/workspace/skills/
openclaw skills list   # 🐸 coqui-avisador ✓ ready
node skills/coqui-avisador/scripts/fetch.mjs skills/coqui-avisador
```

Repo: <!-- TODO: public repo URL (GitHub) before publishing -->
The agent turn uses whatever model provider you already run with OpenClaw;
the data feeds are free and keyless.

## Agent Session

Built in one evening session with my AI assistant (Muse Spark) driving:
it read the challenge rules, installed OpenClaw locally, authored the
skill + script + demo, verified the skill `✓ ready`, and ran the workflow
live against USGS/NWS — first run found the M3.4 north of Levittown that
same afternoon, second run correctly reported "0 nuevos" (dedup proof).
I directed the feature set (interactive map, emergency numbers,
backpack checklist) and reviewed/tested the demo before submission.
Honest limit: the LLM agent turn itself wasn't run in the build sandbox
(no model API key there); the skill workflow, state, and automation
definition are real and tested, and the agent turn uses whatever model
provider you already run with OpenClaw.

## Disclosure

Built with AI assistance (Muse Spark) at my direction; the skill, script,
and demo were tested live against USGS/NWS on Dec 16, 2026. No paid
services, no credentials, no private data. Informational only — official
guidance always links back to USGS/NWS.

<!-- Not entering the North Pole Security / OpenShell award:
     DGX Spark eligibility excludes Puerto Rico residents. -->
