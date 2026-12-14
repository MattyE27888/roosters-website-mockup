// Pulls the Roosters' fixtures, scores and ladders from PlayHQ and writes js/playhq-data.js,
// which the website reads in place of the sample season.
//
// Run it with Node 18 or later:
//   PLAYHQ_API_KEY=xxxx node tools/playhq-sync.mjs
//
// The key comes from PlayHQ (ask through the club's PlayHQ admin). Keep it out of the website
// files: this script runs on the computer or server that builds the site, so the key is never
// sent to people's browsers. Run it on a schedule (say every 15 minutes on game days).
//
// Settings are in tools/playhq.config.json. Endpoints are from PlayHQ's External API docs
// (docs.playhq.com/tech, read 14 Dec 2026).

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..");
const cfg = JSON.parse(await readFile(process.env.PLAYHQ_CONFIG || join(here, "playhq.config.json"), "utf8"));
const KEY = process.env.PLAYHQ_API_KEY;
const BASE = process.env.PLAYHQ_BASE_URL || "https://api.playhq.com";
if (!KEY) { console.error("Set PLAYHQ_API_KEY first."); process.exit(1); }
if (!cfg.organisationIds.length) { console.error("Add the league's PlayHQ organisation IDs to tools/playhq.config.json."); process.exit(1); }

async function get(path) {
  const r = await fetch(BASE + path, { headers: { "x-api-key": KEY, "x-phq-tenant": cfg.tenant, Accept: "application/json" } });
  if (!r.ok) throw new Error(`${r.status} from ${path}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}
// List endpoints return { data, metadata: { hasMore, nextCursor } }.
async function getAll(path) {
  const out = [];
  let cursor = "";
  for (let i = 0; i < 50; i++) {
    const j = await get(path + (cursor ? `${path.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(cursor)}` : ""));
    out.push(...(j.data || []));
    if (!j.metadata?.hasMore) break;
    cursor = j.metadata.nextCursor;
  }
  return out;
}

const club = new RegExp(cfg.clubMatch, "i");
const strip = new RegExp(cfg.teamNameStrip, "i");
const shortName = name => club.test(name) ? "Singleton" : name.replace(strip, "").trim();
const gradeKey = (gradeName, teamName) =>
  Object.keys(cfg.grades).find(k => new RegExp(cfg.grades[k], "i").test(`${gradeName} ${teamName}`));
const roundNo = rd => { const m = /(\d+)/.exec(rd?.name || ""); return m ? +m[1] : null; };
const part = (c, type) => (c.scoreSubTotal || []).find(s => s.type === type)?.count ?? null;
const time12 = t => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
};

async function main() {
const year = cfg.season || String(new Date().getFullYear());
const games = [], ladders = {}, teams = [];

for (const org of cfg.organisationIds) {
  const seasons = (await getAll(`/v1/organisations/${org}/seasons`)).filter(s => String(s.name).includes(year));
  for (const season of seasons) {
    const ours = (await getAll(`/v1/seasons/${season.id}/teams`))
      .filter(t => club.test(t.club?.name || "") || club.test(t.name || ""));
    for (const team of ours) {
      const key = gradeKey(team.grade?.name || "", team.name || "");
      if (!key) { console.warn(`Skipped ${team.name} (${team.grade?.name}): no grade in playhq.config.json matches it.`); continue; }
      teams.push({ key, id: team.id, name: team.name, grade: team.grade?.name });

      for (const g of await getAll(`/v1/teams/${team.id}/fixture`)) {
        const us = (g.competitors || []).find(c => c.id === team.id) || (g.competitors || []).find(c => club.test(c.name));
        const them = (g.competitors || []).find(c => c !== us);
        const final = /FINAL|COMPLETED/i.test(g.status || "") && us?.scoreTotal != null;
        games.push({
          grade: key, round: roundNo(g.round), roundName: g.round?.name || "", final: !!g.round?.isFinalRound,
          date: g.schedule?.date || "", time: time12(g.schedule?.time), status: g.status || "",
          home: !!us?.isHomeTeam, opp: them ? shortName(them.name) : "Bye", venue: g.venue?.name || "",
          suburb: g.venue?.address?.suburb || "", url: g.url || "",
          score: final ? { us: `${part(us, "GOALS_TOTAL")}.${part(us, "BEHINDS_TOTAL")}`, them: `${part(them, "GOALS_TOTAL")}.${part(them, "BEHINDS_TOTAL")}`,
                           ut: us.scoreTotal, tt: them.scoreTotal } : null
        });
      }

      if (team.grade?.id && !ladders[key]) {
        const l = await get(`/v1/grades/${team.grade.id}/ladder`);
        const pool = (l.data?.ladders || []).find(p => (p.standings || []).some(s => club.test(s.name || s.team?.name || ""))) || l.data?.ladders?.[0];
        if (pool) ladders[key] = pool.standings.map(s => {
          const name = s.name || s.team?.name || "";
          return [shortName(name), s.played, s.won, s.lost, s.drawn, Math.round(s.pointsFor), Math.round(s.pointsAgainst),
                  s.competitionPoints, s.percentage, s.ranking];
        }).sort((a, b) => a[9] - b[9]);
      }
    }
  }
}

games.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const out = { updated: new Date().toISOString(), season: year, teams, games, ladders };
await writeFile(process.env.PLAYHQ_OUT || join(site, "js", "playhq-data.js"),
  `/* Written by tools/playhq-sync.mjs from PlayHQ. Don't edit by hand: it's replaced on every run. */\nwindow.PLAYHQ = ${JSON.stringify(out, null, 1)};\n`);
console.log(`Wrote js/playhq-data.js: ${teams.length} teams, ${games.length} games, ${Object.keys(ladders).length} ladders.`);
}

main().catch(e => { console.error("PlayHQ sync failed: " + e.message); process.exit(1); });
