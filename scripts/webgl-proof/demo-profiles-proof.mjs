/**
 * 1.2 sections 38e, 38 to 41 and 36b (Rob, 3 Dec 2026): the Store and the Exhibition profiles proved on the INSTALLED
 * demo, from its title screen, with a COPY of Rob's own demo save (his profile "ret", no career: the title screen offers
 * START NEW CAREER and EXHIBITION GAME, as he sees it).
 *
 * Run after demo-install-proof.mjs, between demo-save-guard.mjs aside and restore: the demo is installed and its folder
 * is not there (the guard set Rob's aside; the install proof moved its own away). This copies the guard's backup of
 * Rob's folder (the whole folder: his save and the window's own files) into the demo's folder, so the demo opens as he
 * left it; restore afterwards moves this copy away and puts his own back, byte for byte.
 *
 *   1. The installed demo started: the title screen; EXHIBITION GAME; the set-up page's three pills and "ret · $2,000 ·
 *      2 of 29" (his first profile, named after him; nothing of his lost).
 *   2. Store: the Bead necklace by that name (36b); the Sun hat bought, "Saved"; the Inventory 3 of 29; back.
 *   3. The demo quit and started again: the title screen, EXHIBITION GAME: $1,100 and 3 of 29, the hat on offer.
 *   4. Load / Save: eight places; a second profile, its own $2,000; ret loaded again, his $1,100.
 *
 * Usage: node scripts/webgl-proof/demo-profiles-proof.mjs <outDir> <robsBackupDir>
 */
import { spawn, spawnSync } from "node:child_process";
import { screenCorner, SMALL } from "./real-app.mjs";
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.argv[2]);
const BACKUP = path.resolve(process.argv[3]);
fs.mkdirSync(outDir, { recursive: true });
const PRODUCT = "Beach Volleyball Empire 1.2 Demo";
const DEMO_DIR = path.join(process.env.APPDATA, PRODUCT);
const EXE = path.join(process.env.LOCALAPPDATA, "Programs", PRODUCT, `${PRODUCT}.exe`);
const CDP = 9341, BASE = "http://localhost:4174";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { checks: [], shots: [] };
let ok = true;
const check = (label, cond, detail = "") => { out.checks.push({ label, pass: !!cond, detail }); if (!cond) ok = false; console.error(`${cond ? "PASS" : "FAIL"}  ${label}  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`); };

let app = null, ws = null;
const corner = await screenCorner();
const launch = async (label) => {
  const log = fs.openSync(path.join(outDir, `electron-${label}.log`), "w");
  app = spawn(EXE, ["--mute-audio", `--remote-debugging-port=${CDP}`,
    "--disable-features=CalculateNativeWinOcclusion", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling"],
    { stdio: ["ignore", log, log], env: { ...process.env, VBE_TEST_WINDOW: `${SMALL.width}x${SMALL.height}@${corner.x},${corner.y}` } });
  app.exited = null;
  app.on("exit", (code) => { app.exited = { code, at: Date.now() }; });
  let target;
  for (let i = 0; i < 240 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).find((t) => t.type === "page" && t.url.startsWith(BASE)); } catch { /* starting */ }
    if (!target) await sleep(500);
  }
  if (!target) throw new Error(`${label}: the demo's window never loaded the game page on ${BASE}`);
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 1; const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params = {}, ms = 20000) => { const i = id++; ws.send(JSON.stringify({ id: i, method, params }));
    return new Promise((r) => { const t = setTimeout(() => { pend.delete(i); r({}); }, ms); pend.set(i, (m) => { clearTimeout(t); r(m); }); }); };
  const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "eval failed"); return r.result?.result?.value; };
  const shot = async (name, why) => { const s = await send("Page.captureScreenshot", { format: "png" }); if (!s.result) return; const f = `${String(out.shots.length + 1).padStart(2, "0")}-${name}.png`; fs.writeFileSync(path.join(outDir, f), Buffer.from(s.result.data, "base64")); out.shots.push({ f, why }); };
  const waitFor = async (expr, ms, every = 500) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await ev(expr); if (v) return v; } catch { /* navigating */ } await sleep(every); } return null; };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await sleep(3000);
  return { send, ev, shot, waitFor };
};
const quit = async (c) => {
  try { await c.ev(`window.vbeApp.quit()`); } catch { /* the window is going */ }
  for (let i = 0; i < 60 && !app.exited; i++) await sleep(500);
  try { ws.close(); } catch { /* closed */ }
  let free = false;
  for (let i = 0; i < 20 && !free; i++) { try { await fetch(`${BASE}/api/healthz`); await sleep(500); } catch { free = true; } }
  return !!app.exited && free;
};
const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b); } };
const click = (c, sel) => c.ev(`(() => { const e = document.querySelector('${sel}'); if (!e) return false; e.click(); return true; })()`);
const clickText = (c, re) => c.ev(`(() => { const b = [...document.querySelectorAll("button")].find(b => ${re}.test(b.textContent.trim())); if (!b) return false; b.click(); return true; })()`);
const text = (c, sel) => c.ev(`document.querySelector('${sel}')?.textContent ?? null`);
const setInput = (c, sel, v) => c.ev(`(() => { const e = document.querySelector('${sel}'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); return e.value; })()`);
/** From the title screen: the profile picker first if the demo asks who is playing (Rob's "ret"), then EXHIBITION GAME. */
const toExhibition = async (c, label) => {
  await c.waitFor(`/EXHIBITION GAME|ret/i.test(document.body.innerText)`, 30000);
  if (await c.ev(`location.pathname === "/login"`)) { await c.ev(`(() => { const b = [...document.querySelectorAll("button, [role=button]")].find(b => /\\bret\\b/i.test(b.textContent)); if (b) b.click(); return !!b; })()`); await sleep(3000); }
  const title = await c.waitFor(`/EXHIBITION GAME/.test(document.body.innerText) && /START NEW CAREER/.test(document.body.innerText)`, 30000);
  check(`${label}: the installed demo's title screen: START NEW CAREER and EXHIBITION GAME (ret has no career)`, !!title);
  await c.shot(`${label}-title`, "the installed demo's title screen");
  await clickText(c, "/EXHIBITION GAME/");
  return c.waitFor(`!!document.querySelector('[data-testid="exhibition-profile"]')`, 30000);
};

try {
  if (!fs.existsSync(EXE)) throw new Error(`the demo is not installed: ${EXE}`);
  if (fs.existsSync(DEMO_DIR)) throw new Error(`the demo's folder is there (it must be set aside first): ${DEMO_DIR}`);
  if (!fs.existsSync(path.join(BACKUP, "volleyball-empire.sqlite"))) throw new Error(`no save in the backup: ${BACKUP}`);
  copyDir(BACKUP, DEMO_DIR);
  check("(set-up) a copy of Rob's demo folder in the demo's folder (his own stays in the guard's backup)", fs.existsSync(path.join(DEMO_DIR, "volleyball-empire.sqlite")));

  // 1.
  let c = await launch("first");
  check("1: EXHIBITION GAME opens the set-up page", !!(await toExhibition(c, "1")));
  const pills = await c.ev(`[...document.querySelectorAll('[data-testid="exhibition-pills"] button')].map(b => b.textContent.trim()).join(",")`);
  const line1 = await text(c, '[data-testid="exhibition-profile"]');
  check("1: Play, Store, Load / Save; ret's first profile: $2,000, 2 of 29", pills === "Play,Store,Load / Save" && /^ret · \$2,000 · 2 of 29$/.test(line1 ?? ""), `${pills}; ${line1}`);
  await c.shot("1-set-up", "the set-up page on the installed demo");

  // 2.
  await click(c, '[data-testid="exhibition-store"]');
  await c.waitFor(`!!document.querySelector('[data-testid="store-page"]')`, 20000);
  check("2: the Store opens with no career (38)", await c.ev(`location.pathname`) === "/exhibition/store", await c.ev(`location.pathname`));
  const bead = await c.ev(`document.querySelector('[data-testid="store-item-pendant"]')?.textContent ?? ""`);
  check("2: the Bead necklace, by that name (36b)", /Bead necklace/.test(bead) && !/Pendant/.test(await c.ev("document.body.innerText")), bead.slice(0, 40));
  await click(c, '[data-testid="buy-sun-hat"]');
  await sleep(2500);
  const bal = await text(c, '[data-testid="store-balance"]');
  const toast = await c.ev(`document.body.innerText.includes("Saved")`);
  check("2: the Sun hat bought, $1,100 left, and it says Saved", /\$1,100/.test(bal ?? "") && toast, bal);
  await c.shot("2-store-bought", "the Store from the Exhibition on the installed demo: the hat bought");
  await click(c, '[data-testid="store-to-inventory"]');
  await c.waitFor(`!!document.querySelector('[data-testid="inventory-count"]')`, 15000);
  const inv = await text(c, '[data-testid="inventory-count"]');
  check("2: the Inventory: 3 of 29", /^3 of 29/.test(inv ?? ""), inv);
  await c.shot("2-inventory", "the Inventory");
  await click(c, '[data-testid="store-back-to-exhibition"]');
  await c.waitFor(`!!document.querySelector('[data-testid="exhibition-profile"]')`, 20000);
  check("2: back on the set-up page: ret · $1,100 · 3 of 29", /^ret · \$1,100 · 3 of 29$/.test((await text(c, '[data-testid="exhibition-profile"]')) ?? ""), await text(c, '[data-testid="exhibition-profile"]'));
  check("2: quit", await quit(c));

  // 3.
  c = await launch("second");
  check("3: started again, EXHIBITION GAME", !!(await toExhibition(c, "3")));
  const line3 = await text(c, '[data-testid="exhibition-profile"]');
  const hat = await c.ev(`[...document.querySelectorAll('[data-testid="ex-player-0"] select[aria-label="hat"] option')].some(o => o.value === "sun-hat")`);
  check("3: after closing and opening the demo: $1,100, 3 of 29, the hat on offer", /^ret · \$1,100 · 3 of 29$/.test(line3 ?? "") && hat === true, line3);
  await c.shot("3-reopened", "the demo opened again: the hat and the money kept");

  // 4.
  await click(c, '[data-testid="exhibition-load-save"]');
  await sleep(1200);
  const places = await c.ev(`document.querySelectorAll('[data-testid^="profile-place-"]').length`);
  const fit = await c.ev(`(() => { const d = document.querySelector('[data-testid="profiles-panel"]').getBoundingClientRect(); return d.top >= 0 && d.bottom <= innerHeight; })()`);
  check("4: Load / Save: eight places, inside the window at 1280x720", places === 8 && fit === true, `${places} places`);
  await c.shot("4-load-save", "the Load / Save panel on the installed demo");
  await click(c, '[data-testid="profile-new-2"]');
  await sleep(400);
  await setInput(c, '[data-testid="profile-name-2"]', "Second");
  await click(c, '[data-testid="profile-ok-2"]');
  await sleep(3500);
  const line4 = await text(c, '[data-testid="exhibition-profile"]');
  check("4: a second profile in use: its own $2,000 and 2 of 29", /^Second · \$2,000 · 2 of 29$/.test(line4 ?? ""), line4);
  await c.shot("4-second-profile", "a second profile");
  await click(c, '[data-testid="exhibition-load-save"]');
  await sleep(1200);
  await click(c, '[data-testid="profile-load-1"]');
  await sleep(4000);
  check("4: ret loaded again: $1,100, 3 of 29", /^ret · \$1,100 · 3 of 29$/.test((await text(c, '[data-testid="exhibition-profile"]')) ?? ""), await text(c, '[data-testid="exhibition-profile"]'));
  check("4: quit", await quit(c));
} catch (e) {
  check(`no error: ${e.message}`, false);
  if (app && !app.exited) { try { app.kill(); } catch { /* gone */ } }
}
fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify({ ok, ...out }, null, 2));
console.log(JSON.stringify({ ok, checks: out.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(ok ? 0 : 1);
