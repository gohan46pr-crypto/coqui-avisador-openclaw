#!/usr/bin/env node
// El Coquí Avisador — fetches Puerto Rico earthquakes (USGS) and weather
// alerts (NWS), dedupes against a state file, and writes a Spanish brief
// (brief.md + brief.json) that the OpenClaw agent delivers to the user.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const statePath = join(here, "..", "state.json");
const outDir = process.argv[2] || join(here, "..");
const days = Number(process.env.COQUI_DAYS || 7);
const minMag = Number(process.env.COQUI_MIN_MAG || 2.5);

const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
const usgsUrl =
  "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson" +
  `&starttime=${since}&minlatitude=17.7&maxlatitude=18.7` +
  `&minlongitude=-67.6&maxlongitude=-65.0&minmagnitude=${minMag}` +
  "&orderby=time&limit=20";
const nwsUrl = "https://api.weather.gov/alerts/active?area=PR";

async function getJson(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "coqui-avisador (OpenClaw skill demo)" },
  });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

const fmt = (t) =>
  new Intl.DateTimeFormat("es-PR", {
    timeZone: "America/Puerto_Rico",
    weekday: "short", day: "numeric", month: "short",
    hour: "numeric", minute: "2-digit",
  }).format(new Date(t));

const [quakes, alerts] = await Promise.all([getJson(usgsUrl), getJson(nwsUrl)]);

const state = existsSync(statePath)
  ? JSON.parse(readFileSync(statePath, "utf8"))
  : { seenQuakes: [], seenAlerts: [] };

const quakeRows = quakes.features.map((f) => ({
  id: f.id,
  mag: f.properties.mag,
  place: f.properties.place,
  time: f.properties.time,
  url: f.properties.url,
  isNew: !state.seenQuakes.includes(f.id),
}));
const alertRows = alerts.features.map((f) => ({
  id: f.id,
  event: f.properties.event,
  headline: f.properties.headline,
  severity: f.properties.severity,
  ends: f.properties.ends,
  isNew: !state.seenAlerts.includes(f.id),
}));

const newQuakes = quakeRows.filter((q) => q.isNew);
const newAlerts = alertRows.filter((a) => a.isNew);
const strongest = quakeRows.reduce((a, q) => (!a || q.mag > a.mag ? q : a), null);

const lines = [
  `# 🐸 El Coquí Avisador — resumen de Puerto Rico`,
  ``,
  `Generado: ${fmt(Date.now())} (AST) · Ventana: últimos ${days} días · Magnitud mínima: ${minMag}`,
  ``,
  `## 🌎 Sismos (${quakeRows.length}, ${newQuakes.length} nuevos)`,
  ...(quakeRows.length
    ? quakeRows.map(
        (q) =>
          `- ${q.isNew ? "🆕 " : ""}**M${q.mag.toFixed(1)}** — ${q.place} · ${fmt(q.time)} · [USGS](${q.url})`
      )
    : ["- Sin sismos sobre la magnitud mínima. 🎉"]),
  ``,
  `## ⛈️ Alertas del tiempo NWS (${alertRows.length}, ${newAlerts.length} nuevas)`,
  ...(alertRows.length
    ? alertRows.map(
        (a) =>
          `- ${a.isNew ? "🆕 " : ""}**${a.event}** (${a.severity}) — ${a.headline || ""}${a.ends ? ` · hasta ${fmt(a.ends)}` : ""}`
      )
    : ["- Sin alertas activas para Puerto Rico. ☀️"]),
  ``,
  strongest
    ? `**El más fuerte de la ventana:** M${strongest.mag.toFixed(1)} — ${strongest.place}.`
    : ``,
];

writeFileSync(join(outDir, "brief.md"), lines.join("\n") + "\n");
writeFileSync(
  join(outDir, "brief.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), quakes: quakeRows, alerts: alertRows }, null, 2)
);
writeFileSync(
  statePath,
  JSON.stringify(
    {
      seenQuakes: [...new Set([...state.seenQuakes, ...quakeRows.map((q) => q.id)])].slice(-200),
      seenAlerts: [...new Set([...state.seenAlerts, ...alertRows.map((a) => a.id)])].slice(-200),
      lastRun: new Date().toISOString(),
    },
    null, 2
  )
);

console.log(
  `coqui-avisador: ${quakeRows.length} sismos (${newQuakes.length} nuevos), ` +
    `${alertRows.length} alertas (${newAlerts.length} nuevas) -> brief.md`
);
