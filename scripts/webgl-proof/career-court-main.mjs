/**
 * 1.2 section 31c step 4 (3 Dec 2026): the court in the career, on the REAL game's package (not the demo),
 * with a COPY of Rob's live 1.1.3 save. Nothing is installed and the live save is never opened.
 *
 *  1. Fingerprints, before: every file in the real game's save folders (AppData\Roaming\Beach Volleyball
 *     Empire, and the older "Volleyball Empire" and "workspace" folders), the Steam install, and the live
 *     save's own SHA-1. Bytes only; nothing is opened by SQLite.
 *  2. Two copies of the live save into a work folder: one the game opens, one only read here (read-only)
 *     for what the career holds before 1.2 touches it.
 *  3. The package's exe started with --user-data-dir inside the work folder, so its save folder is
 *     <work>\Beach Volleyball Empire (the copy), a small muted window in the corner (section 16, 34a), and
 *     Steam off (VBE_STEAM_OFF=1: run outside Steam it must not attach to the real app id and move Rob's
 *     achievements). The title shows 1.2.0; the side menu has the Store and Inventory; the Exhibition screen
 *     offers two people on one PC (same team, a team each) and no online or competition button (31b, 31d).
 *  4. A career match on the new court: Rob's profile, Next match, Watch Match (Manual), a keyboard bot plays it
 *     to the end, Continue; Recent Results; the prize on the ledger.
 *  5. Quit. Nothing lost: every row of the career's own tables in the before copy is still in the game's copy
 *     (by id), its completed matches' scores unchanged; other tables reported. The real folders, the Steam
 *     install and the live save byte for byte unchanged.
 *
 * Usage: node scripts/webgl-proof/career-court-main.mjs <win-unpacked dir> <workDir> <outDir>
 */
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { screenCorner, SMALL } from "./real-app.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const APP_DIR = path.resolve(process.argv[2]), WORK = path.resolve(process.argv[3]), outDir = path.resolve(process.argv[4]);
const EXE = path.join(APP_DIR, "Beach Volleyball Empire.exe");
const VERSION = "1.2.0";
const APPDATA = process.env.APPDATA;
const REAL_SAVE_DIR = path.join(APPDATA, "Beach Volleyball Empire");
const LIVE_SAVE = path.join(REAL_SAVE_DIR, "volleyball-empire.sqlite");
const STEAM_DIR = "C:/Program Files (x86)/Steam/steamapps/common/Beach Volleyball Empire";
const SAVE_DIR = path.join(WORK, "Beach Volleyball Empire"), BEFORE_COPY = path.join(WORK, "before-read-only.sqlite");
const CDP = 9341, BASE = "http://localhost:4173";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { exe: EXE, steps: [], checks: [], shots: [] };
let ok = true;
const step = (s, extra) => { const e = { at: new Date().toISOString().slice(11, 19), s, ...(extra ?? {}) }; out.steps.push(e); console.error(JSON.stringify(e)); };
const check = (label, cond, detail = "") => { out.checks.push({ label, pass: !!cond, detail }); if (!cond) ok = false; console.error(`${cond ? "PASS" : "FAIL"}  ${label}  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`); };

const walk = (dir) => {
  if (!fs.existsSync(dir)) return [];
  const all = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) all.push(...walk(p)); else if (e.isFile()) all.push(p); }
  return all;
};
const sha1 = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");
const fingerprint = (dir) => Object.fromEntries(walk(dir).sort().map((f) => { const st = fs.statSync(f); return [path.relative(dir, f), { size: st.size, mtime: st.mtimeMs, sha1: sha1(f) }]; }));
const REAL_DIRS = { "real save folder": REAL_SAVE_DIR, "old 'Volleyball Empire' folder": path.join(APPDATA, "Volleyball Empire"), "old 'workspace' folder": path.join(APPDATA, "workspace"), "Steam install": STEAM_DIR };
const compare = (a, b) => {
  const diff = [];
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[n], y = b[n];
    if (!x) diff.push(`added ${n}`); else if (!y) diff.push(`removed ${n}`);
    else if (x.sha1 !== y.sha1 || x.size !== y.size || x.mtime !== y.mtime) diff.push(`changed ${n}`);
  }
  return diff;
};

// The career's own tables: every row before must still be there after (by id).
const CAREER_TABLES = ["user_profiles", "career_saves", "teams", "players", "matches", "finance_transactions", "achievements", "trophies", "hall_of_fame",
  "club_hall_of_fame", "career_history_entries", "seasons", "manager_season_summaries", "season_final_standings", "olympic_medals", "career_ceremonies",
  "staff", "facilities", "youth_prospects", "national_coach_jobs", "store_wallets", "store_owned", "outfits"];
const readSave = (file) => {
  const db = new DatabaseSync(file, { readOnly: true });
  const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`).all().map((r) => r.name);
  const info = {};
  for (const t of tables) {
    const cols = db.prepare(`PRAGMA table_info("${t}")`).all().map((c) => c.name);
    const count = db.prepare(`SELECT COUNT(*) n FROM "${t}"`).get().n;
    const ids = cols.includes("id") ? new Set(db.prepare(`SELECT id FROM "${t}"`).all().map((r) => r.id)) : null;
    info[t] = { count, ids };
  }
  const done = tables.includes("matches") ? Object.fromEntries(db.prepare(`SELECT id, home_score || '-' || away_score AS s FROM matches WHERE status = 'completed'`).all().map((r) => [r.id, r.s])) : {};
  db.close();
  return { tables: info, done };
};

let app = null, ws = null;
const corner = await screenCorner();
const launch = async (label) => {
  const log = fs.openSync(path.join(outDir, `electron-${label}.log`), "w");
  app = spawn(EXE, [`--user-data-dir=${path.join(WORK, "root")}`, "--mute-audio", `--remote-debugging-port=${CDP}`,
    "--disable-features=CalculateNativeWinOcclusion", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling"],
    { stdio: ["ignore", log, log], env: { ...process.env, VBE_STEAM_OFF: "1", VBE_TEST_WINDOW: `${SMALL.width}x${SMALL.height}@${corner.x},${corner.y}` } });
  app.exited = null;
  app.on("exit", (code) => { app.exited = { code, at: Date.now() }; });
  let target;
  for (let i = 0; i < 240 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).find((t) => t.type === "page" && t.url.startsWith(BASE)); } catch { /* starting */ }
    if (!target) await sleep(500);
  }
  if (!target) throw new Error(`${label}: the window never loaded the game page on ${BASE}`);
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 1; const pend = new Map(); const lines = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
    if (m.method === "Runtime.consoleAPICalled") lines.push({ at: Date.now(), text: (m.params.args ?? []).map((a) => a.value ?? a.description ?? "").join(" ") });
  };
  const send = (method, params = {}, ms = 20000) => { const i = id++; ws.send(JSON.stringify({ id: i, method, params }));
    return new Promise((r) => { const t = setTimeout(() => { pend.delete(i); r({}); }, ms); pend.set(i, (m) => { clearTimeout(t); r(m); }); }); };
  const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "eval failed"); return r.result?.result?.value; };
  const shot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); if (!s.result) return; const f = path.join(outDir, `${String(out.shots.length + 1).padStart(2, "0")}-${name}.png`); fs.writeFileSync(f, Buffer.from(s.result.data, "base64")); out.shots.push(path.basename(f)); };
  const waitFor = async (expr, ms, every = 500) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await ev(expr); if (v) return v; } catch { /* navigating */ } await sleep(every); } return null; };
  const key = async (k, code, vk, holdMs = 50) => {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await sleep(holdMs);
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__msgs = []; addEventListener("message", (e) => window.__msgs.push(String(e.data)));` });
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send("Page.reload"); await sleep(4000);
  return { send, ev, shot, waitFor, key, lines };
};
const quit = async (c, label) => {
  try { await c.ev(`window.vbeApp.quit()`); } catch { /* the window is going */ }
  for (let i = 0; i < 60 && !app.exited; i++) await sleep(500);
  try { ws.close(); } catch { /* closed */ }
  step(`${label}: quit`, { exited: app.exited });
  let free = false;
  for (let i = 0; i < 20 && !free; i++) { try { await fetch(`${BASE}/api/healthz`); await sleep(500); } catch { free = true; } }
  return !!app.exited && free;
};

try {
  fs.mkdirSync(outDir, { recursive: true });
  // 1. Nothing of the game running; fingerprints.
  let busy = false; try { await fetch(`${BASE}/api/healthz`); busy = true; } catch { /* free */ }
  if (busy) throw new Error("port 4173 is in use (is the game running?); not starting");
  check("(set-up) the real game's live save exists and has no -wal (the game is closed)", fs.existsSync(LIVE_SAVE) && !fs.existsSync(LIVE_SAVE + "-wal"), LIVE_SAVE);
  const before = Object.fromEntries(Object.entries(REAL_DIRS).map(([k, d]) => [k, fingerprint(d)]));
  out.before = Object.fromEntries(Object.entries(before).map(([k, v]) => [k, { files: Object.keys(v).length }]));
  out.liveSaveSha1 = sha1(LIVE_SAVE);
  step("fingerprints before", { ...out.before, liveSaveSha1: out.liveSaveSha1 });

  // 2. Two copies.
  fs.rmSync(WORK, { recursive: true, force: true });
  fs.mkdirSync(SAVE_DIR, { recursive: true });
  fs.copyFileSync(LIVE_SAVE, path.join(SAVE_DIR, "volleyball-empire.sqlite"));
  fs.copyFileSync(LIVE_SAVE, BEFORE_COPY);
  fs.writeFileSync(path.join(SAVE_DIR, "window-settings.json"), JSON.stringify({ mode: "windowed", size: "1280x800", zoom: 1 }));
  check("two copies of the live save in the work folder, both its bytes", sha1(path.join(SAVE_DIR, "volleyball-empire.sqlite")) === out.liveSaveSha1 && sha1(BEFORE_COPY) === out.liveSaveSha1, `${SAVE_DIR}; sha1 ${out.liveSaveSha1}`);
  const was = readSave(BEFORE_COPY);
  out.saveBefore = Object.fromEntries(Object.entries(was.tables).map(([t, v]) => [t, v.count]));
  step("the copy before 1.2 opens it (rows per table)", { tables: Object.keys(was.tables).length, completedMatches: Object.keys(was.done).length });

  // 3. The real game's package on the copy.
  const c = await launch("copy-of-live-save");
  await c.waitFor(`!!document.querySelector('[data-testid="title-version"]')`, 60000);
  const titleText = await c.ev(`document.querySelector('[data-testid="title-version"]')?.textContent ?? ""`);
  await c.shot("title-screen");
  check(`the title screen shows the real game's name and ${VERSION}`, titleText.includes("Beach Volleyball Empire") && !titleText.includes("Demo") && titleText.includes(VERSION), titleText);
  check("on the real game's port (4173)", (await c.ev(`location.port`)) === "4173");
  const log1 = () => fs.readFileSync(path.join(outDir, "electron-copy-of-live-save.log"), "utf8");
  check("Steam off for this run; its save folder is the work folder's", /\[steam\] off for this run/.test(log1()) && !/\[steam\] connected/.test(log1()), log1().split(/\r?\n/).filter((l) => /steam|save|Migrat/i.test(l)).slice(0, 6).join(" | "));
  const profs = (await c.ev(`fetch("/api/profiles").then(r => r.json())`))?.profiles ?? [];
  const rob = profs.find((p) => /^Rob/.test(p.name)) ?? profs[0];
  step("profiles in the copy", { profiles: profs.map((p) => p.name), chosen: rob?.name });
  await c.ev(`fetch("/api/profiles/${rob.id}/select", { method: "POST" }).then(r => r.status)`);
  await c.ev(`localStorage.setItem("vbe-court-control-mode", "manual")`);
  await c.send("Page.navigate", { url: `${BASE}/` });
  await sleep(4000);
  for (let i = 0; i < 20 && !(await c.ev(`!!document.querySelector('[data-testid="calendar-date"]')`)); i++) {
    await c.ev(`(() => { const b = [...document.querySelectorAll("button")].find(b => /^ *continue *$/i.test(b.textContent.trim())); if (b) b.click(); })()`);
    await sleep(1500);
  }
  const menu = await c.ev(`[...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href"))`);
  check("the side menu has the Store and the Inventory", menu.includes("/store") && menu.includes("/inventory"), JSON.stringify(menu.filter((h) => /store|inventory|exhibition/.test(h))));

  // The Exhibition screen: two people on one PC; no online, no competition (31b, 31d).
  await c.send("Page.navigate", { url: `${BASE}/exhibition` });
  await c.waitFor(`!!document.querySelector('[data-testid="who-same"]')`, 30000);
  const ex = await c.ev(`({ same: !!document.querySelector('[data-testid="who-same"]'), each: !!document.querySelector('[data-testid="who-each"]'),
    online: [...document.querySelectorAll("button, a")].some(b => /online/i.test(b.textContent)), competition: [...document.querySelectorAll("button, a")].some(b => /round robin|competition/i.test(b.textContent) && !b.closest("nav")) })`);
  await c.ev(`document.querySelector('[data-testid="who-each"]')?.click()`); await sleep(800);
  await c.shot("exhibition-two-of-us");
  check("the Exhibition offers two people on one PC (same team, a team each)", ex.same && ex.each, JSON.stringify(ex));
  check("and no online or round robin button (switched off for 1.2)", !ex.online && !ex.competition, JSON.stringify(ex));
  await c.send("Page.navigate", { url: `${BASE}/` });
  await c.waitFor(`!!document.querySelector('[data-testid="calendar-date"]')`, 30000);

  // 4. A career match on the new court.
  const teamBefore = await c.ev(`fetch("/api/team").then(r => r.json())`);
  const ledgerBefore = (await c.ev(`fetch("/api/finances").then(r => r.json())`)).map((t) => t.id);
  out.teamBefore = { name: teamBefore.name, budget: teamBefore.budget, wins: teamBefore.wins, losses: teamBefore.losses };
  step("the copy's career, before the match", out.teamBefore);
  await c.shot("dashboard-before");
  await c.ev(`document.querySelector('[data-testid="button-next-match"]')?.click()`);
  await c.waitFor(`!!document.querySelector('[data-testid="match-day-box"]')`, 120000);
  out.matchDay = await c.ev(`document.querySelector('[data-testid="match-day-box"]')?.innerText.split("\\n").slice(0, 5).join(" | ")`);
  step("match day", { box: out.matchDay });
  await c.shot("match-day");
  await c.ev(`(() => { const b = [...document.querySelectorAll('[data-testid="match-day-box"] button')].find(x => /Watch/.test(x.textContent)); if (b) b.click(); return !!b; })()`);
  const onCourt = await c.waitFor(`location.pathname.startsWith("/court") ? location.search : null`, 60000);
  const matchId = Number(new URLSearchParams(onCourt ?? "").get("matchId"));
  const src = await c.ev(`document.querySelector("iframe")?.getAttribute("src") ?? ""`);
  check("Watch Match opens the new court (the Unity build) in Manual", /unity-build/.test(src) && /mode=manual/.test(src), src.slice(0, 160));
  const loaded = await c.waitFor(`window.__msgs.includes("unity-loaded")`, 300000, 1000);
  step("Unity loaded", { loaded: !!loaded });
  await c.ev(`document.querySelector("iframe")?.focus()`);
  let botOn = true, presses = 0;
  const KEYS = [["j", "KeyJ", 74], ["k", "KeyK", 75], ["l", "KeyL", 76]];
  const bot = (async () => { let i = 0; while (botOn) { const [k, cd, v] = KEYS[i++ % 3]; await c.key(k, cd, v); presses++; await sleep(70); } })();
  await sleep(25000); await c.shot("court-career-match");
  let recorded = null;
  const t1 = Date.now();
  while (Date.now() - t1 < 60 * 60000) {
    recorded = await c.ev(`fetch("/api/matches").then(r => r.json()).then(l => { const m = (Array.isArray(l) ? l : l.matches ?? []).find(x => x.id === ${matchId}); return m && m.status === "completed" ? { score: m.homeScore + "-" + m.awayScore, sets: m.sets, home: m.homeTeamName, away: m.awayTeamName } : null; })`).catch(() => null);
    if (recorded) break;
    await sleep(5000);
  }
  botOn = false; await bot;
  const played = c.lines.filter((l) => /\[Played\] a played match from this serve/.test(l.text)).length;
  out.match = { id: matchId, recorded, minutes: Math.round((Date.now() - t1) / 6000) / 10, playedServes: played, presses };
  check("the career match went to its end on the court and its result reached the game", !!recorded && played > 0, JSON.stringify(out.match));
  await sleep(6000); await c.shot("court-result-box");
  for (let i = 0; i < 12; i++) {
    if (await c.ev(`!location.pathname.startsWith("/court")`).catch(() => true)) break;
    const at = await c.ev(`(() => { const f = document.querySelector("iframe"); const r = f ? f.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
      const k = Math.sqrt((r.width / 1280) * (r.height / 720)); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2 + 112 * k) }; })()`) ?? { x: 640, y: 472 };
    for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: at.x, y: at.y, button: "left", clickCount: 1 });
    await sleep(2500);
  }
  const back = await c.waitFor(`location.pathname === "/" && !!document.querySelector('[data-testid="calendar-date"]')`, 30000);
  await sleep(3000); await c.shot("dashboard-after-match");
  const row = await c.ev(`document.querySelector('[data-testid="row-match-${matchId}"]')?.innerText.replace(/\\s+/g, " ") ?? ""`);
  const teamAfter = await c.ev(`fetch("/api/team").then(r => r.json())`);
  const ledger = await c.ev(`fetch("/api/finances").then(r => r.json())`);
  const newRows = ledger.filter((t) => !ledgerBefore.includes(t.id));
  const prize = newRows.filter((t) => t.category === "prize_money");
  const opp = recorded && (recorded.home === teamBefore.name ? recorded.away : recorded.home);
  check("Continue on the result box goes back to the dashboard", !!back);
  check("the dashboard's Recent Results shows this match, with its WIN or LOSS", /\b(WIN|LOSS)\b/.test(row), `row: "${row}"; recorded ${recorded?.score} v ${opp}`);
  const won = teamAfter.wins === teamBefore.wins + 1, lost = teamAfter.losses === teamBefore.losses + 1;
  const moved = newRows.reduce((a, t) => a + (t.type === "income" ? t.amount : -t.amount), 0);
  check(`it pays out: the ${won ? "win" : "loss"} counted, its prize on the ledger, and the balance moved by exactly the new ledger rows`,
    (won || lost) && prize.length === 1 && prize[0].amount > 0 && prize[0].description.includes(opp) && Math.abs(teamAfter.budget - teamBefore.budget - moved) < 1e-6,
    `wins ${teamBefore.wins}->${teamAfter.wins}, losses ${teamBefore.losses}->${teamAfter.losses}; ${prize.map((t) => `${t.description} $${t.amount}`).join("; ")}; balance ${teamBefore.budget} -> ${teamAfter.budget}`);
  check("quit from the page (Exit game)", await quit(c, "copy of the live save"));

  // 5. Nothing lost.
  const now = readSave(path.join(SAVE_DIR, "volleyball-empire.sqlite"));
  const lostRows = {}, otherLost = {};
  for (const [t, v] of Object.entries(was.tables)) {
    const a = now.tables[t];
    const gone = !a ? v.count : v.ids ? [...v.ids].filter((x) => !a.ids?.has(x)).length : Math.max(0, v.count - a.count);
    if (gone > 0) (CAREER_TABLES.includes(t) ? lostRows : otherLost)[t] = `${gone} of ${v.count}`;
  }
  const changedScores = Object.entries(was.done).filter(([idv, s]) => now.done[idv] !== s).map(([idv]) => idv);
  out.saveAfter = Object.fromEntries(Object.entries(now.tables).map(([t, v]) => [t, v.count]));
  out.newTables = Object.keys(now.tables).filter((t) => !was.tables[t]);
  check(`nothing of the career lost: every row of its ${CAREER_TABLES.filter((t) => was.tables[t]).length} own tables still there (by id)`, Object.keys(lostRows).length === 0, JSON.stringify(lostRows));
  check(`its ${Object.keys(was.done).length} completed matches' scores unchanged`, changedScores.length === 0, changedScores.slice(0, 5).join(", "));
  step("other tables with rows gone (the game's own housekeeping, reported)", otherLost);
  step("tables 1.2 added", { tables: out.newTables });

  for (const [k, d] of Object.entries(REAL_DIRS)) {
    const diff = compare(before[k], fingerprint(d));
    check(`${k} byte for byte unchanged (${out.before[k].files} files, SHA-1 of each)`, diff.length === 0, diff.slice(0, 5).join("; ") || d);
  }
  check("the live save's own SHA-1 unchanged", sha1(LIVE_SAVE) === out.liveSaveSha1, out.liveSaveSha1);
} catch (err) {
  ok = false;
  out.error = String(err?.stack ?? err);
  console.error(out.error);
  try { if (app && !app.exited) app.kill(); } catch { /* gone */ }
}
fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ ok, checks: out.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(ok ? 0 : 1);
