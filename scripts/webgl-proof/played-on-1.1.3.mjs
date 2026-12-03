/**
 * 1.2 section 31c step 5 (3 Dec 2026): a real 1.1.3 save opened by 1.2 and played on, with nothing lost.
 * The save is a COPY of Rob's live save (made by career-court-main.mjs, its SHA-1 the live save's); the live
 * save is never opened. The 1.2 server as built (artifacts/api-server/dist, under Electron's Node, as the
 * game runs it) on a throwaway copy of that copy; every career in it (each profile) played on day by day,
 * through the season's end and the rollover, to <until> (default 2027-02-01), its matches simulated as the
 * calendar's Skip does. Only what a player does through the game's own API: no direct writes to the save.
 *
 * Checked: no request fails; every career's date moves on to <until>; nothing that was in the save is lost
 * (every row of the career's own tables still there by id; every completed match's score unchanged); the
 * career keeps its club, its trophies, its ledger and its history. Rows other tables lost are reported.
 *
 * Usage: node scripts/webgl-proof/played-on-1.1.3.mjs <copy.sqlite> <outDir> [until]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { requireElectronBinary } from "../../harness/electron-binary.mjs";
import { forkServer, stopServer } from "../../harness/server-harness.mjs";
import { keepSideFielded, renewExpiringContracts } from "../../harness/harness-club.mjs";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const SRC = path.resolve(process.argv[2]), outDir = path.resolve(process.argv[3]), UNTIL = process.argv[4] ?? "2027-02-01";
const PORT = 4996, BASE = `http://localhost:${PORT}/api`;
fs.mkdirSync(outDir, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), "vbe-played-on-"));
const db = path.join(work, "save.sqlite");
fs.copyFileSync(SRC, db);
const out = { save: SRC, until: UNTIL, checks: [], careers: [] };
let ok = true;
const check = (label, cond, detail = "") => { out.checks.push({ label, pass: !!cond, detail }); if (!cond) ok = false; console.log(`${cond ? "PASS" : "FAIL"}  ${label}  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`); };
const info = (s) => console.log(`INFO  ${s}`);

const CAREER_TABLES = ["user_profiles", "career_saves", "teams", "matches", "finance_transactions", "achievements", "trophies", "hall_of_fame",
  "club_hall_of_fame", "career_history_entries", "seasons", "manager_season_summaries", "season_final_standings", "olympic_medals", "career_ceremonies", "facilities"];
const readSave = (file) => {
  const d = new DatabaseSync(file, { readOnly: true });
  try {
    const tables = d.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`).all().map((r) => r.name);
    const t = {};
    for (const n of tables) {
      const cols = d.prepare(`PRAGMA table_info("${n}")`).all().map((c) => c.name);
      t[n] = { count: d.prepare(`SELECT COUNT(*) n FROM "${n}"`).get().n, ids: cols.includes("id") ? new Set(d.prepare(`SELECT id FROM "${n}"`).all().map((r) => r.id)) : null };
    }
    const done = Object.fromEntries(d.prepare(`SELECT id, home_score || '-' || away_score s FROM matches WHERE status = 'completed'`).all().map((r) => [r.id, r.s]));
    return { t, done };
  } finally { d.close(); }
};
const q = (sql, ...a) => { const d = new DatabaseSync(db, { readOnly: true }); try { return d.prepare(sql).all(...a); } finally { d.close(); } };

let cookie = "";
const api = async (method, p, body) => {
  const res = await fetch(BASE + p, { method, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const sc = res.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  const text = await res.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
};

const was = readSave(db);
let child = null;
try {
  const log = fs.openSync(path.join(outDir, "server.log"), "w");
  child = forkServer({ server: path.join(REPO, "artifacts", "api-server", "dist", "index.mjs"), electron: requireElectronBinary(REPO), out: log,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", DB_PATH: db, PORT: String(PORT), NODE_ENV: "production", SESSION_SECRET: "played-on-1.1.3" } });
  let up = false;
  for (let i = 0; i < 480 && !up; i++) { try { up = (await fetch(`${BASE}/healthz`)).ok; } catch { /* booting */ } if (!up) await new Promise((r) => setTimeout(r, 250)); }
  check("the 1.2 server opens the 1.1.3 save", up);

  const profiles = (await api("GET", "/profiles")).data?.profiles ?? [];
  info(`profiles: ${profiles.map((p) => p.name).join(", ")}`);
  for (const prof of profiles) {
    await api("POST", `/profiles/${prof.id}/select`);
    const team = (await api("GET", "/team")).data;
    if (!team?.id) { info(`${prof.name}: no career`); continue; }
    const today = () => q(`SELECT "current_date" d FROM calendar_state WHERE team_id = ?`, team.id)[0]?.d ?? "";
    const c = { profile: prof.name, club: team.name, from: today(), days: 0, matches: 0, rollovers: [], failures: [] };
    let guard = 0, endBlocks = 0;
    while (today() < UNTIL && guard++ < 1500) {
      if (guard % 7 === 1) { await keepSideFielded(api); await renewExpiringContracts(api); }
      const r = await api("POST", "/calendar/advance", {});
      if (r.status >= 400) { c.failures.push(`advance ${r.status} ${JSON.stringify(r.data).slice(0, 160)}`); break; }
      if (r.data?.blocked === "season_end") { if (++endBlocks > 3) { c.failures.push(`stuck at the season's end on ${today()}`); break; } continue; }
      const id = r.data?.blocked === "pending_match" ? r.data.pendingMatchId : r.data?.matchDay?.matchId;
      if (id) {
        const s = await api("POST", `/matches/${id}/simulate`);
        if (s.status >= 400) c.failures.push(`simulate ${id} ${s.status}`);
        else c.matches++;
        const d2 = await api("POST", r.data?.blocked === "pending_match" ? "/calendar/skip-match" : "/calendar/dismiss-match");
        if (d2.status >= 400) c.failures.push(`after match ${id} ${d2.status}`);
      }
      if (r.data?.seasonRollover && r.data.seasonRollover.kind !== "none") c.rollovers.push(`${today()} ${r.data.seasonRollover.kind}`);
      c.days++;
    }
    c.to = today();
    const after = (await api("GET", "/team")).data;
    c.clubAfter = after?.name; c.budget = after?.budget;
    out.careers.push(c);
    info(JSON.stringify(c));
    check(`${prof.name} (${team.name}): played on from ${c.from} to ${c.to}, ${c.matches} matches, with no request failing`, c.failures.length === 0 && c.to >= UNTIL, c.failures.slice(0, 3).join("; "));
  }
  check("at least one career in the save", out.careers.length > 0, String(out.careers.length));
} catch (err) {
  ok = false; out.error = String(err?.stack ?? err); console.log(out.error);
} finally {
  if (child) await stopServer(child);
}

const now = readSave(db);
const lost = {}, other = {};
for (const [n, v] of Object.entries(was.t)) {
  const a = now.t[n];
  const gone = !a ? v.count : v.ids ? [...v.ids].filter((x) => !a.ids?.has(x)).length : Math.max(0, v.count - a.count);
  if (gone > 0) (CAREER_TABLES.includes(n) ? lost : other)[n] = `${gone} of ${v.count}`;
}
const changed = Object.entries(was.done).filter(([id, s]) => now.done[id] !== s).map(([id]) => id);
check(`nothing that was in the save lost: every row of the career's ${CAREER_TABLES.filter((n) => was.t[n]).length} own tables still there (by id)`, Object.keys(lost).length === 0, JSON.stringify(lost));
check(`the ${Object.keys(was.done).length} matches played before keep their scores`, changed.length === 0, changed.slice(0, 5).join(", "));
out.otherTablesRowsGone = other;
out.rowsAfter = Object.fromEntries(Object.entries(now.t).map(([n, v]) => [n, v.count]));
info(`other tables with rows gone (the game's own housekeeping): ${JSON.stringify(other)}`);
fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(out, null, 2));
try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* tmp */ }
console.log(`RESULT: ${ok ? "PASS" : "FAIL"} (${out.checks.filter((c) => c.pass).length} of ${out.checks.length})`);
process.exit(ok ? 0 : 1);
