/**
 * 1.2 section 11 (29 Nov 2026): the real app, for the proofs that must be run in it (frametime-11a.mjs,
 * court-screen-11.mjs). A package's win-unpacked exe (the files the installer puts down) is started with a
 * throwaway user-data folder inside a work folder, so its save is made fresh there: the installed demo and its
 * save folder (AppData\Roaming\Beach Volleyball Empire 1.2 Demo) are never opened, and nothing is installed.
 * Section 16 (Rob, 30 Nov 2026: tests must not cover his work): a small window, 1280 x 720 in the bottom-right
 * corner of the screen (a quarter of a 2560 x 1440 screen), opened behind his windows without taking the keyboard
 * (VBE_TEST_WINDOW in electron/main.js; for builds without it, moved there at once over DevTools). The pages are
 * driven over DevTools, so nothing touches the real keyboard or mouse. Full screen (fullscreen: true) is only for
 * the frame-time runs, judged at 2560 x 1440, and only in the overnight batch (VBE_FULLSCREEN_OK=1 says it is);
 * anything else asking for it stops. With uncapped: true Chromium's vsync and frame limit are off.
 * A profile and a Sydney Riptide career are made through the app's own API (harness-club.mjs), and the page is
 * driven over its DevTools protocol: go, js, shot, its console lines, waitFor a line; past the title screen.
 *
 * const app = await realApp({ appDir, workDir, outDir, uncapped });  ...  app.close();
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startCareer } from "../../harness/harness-club.mjs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The bottom-right corner of the main screen's working area, for a SMALL window (PowerShell reads it). */
export async function screenCorner() {
  const { execFileSync } = await import("node:child_process");
  try {
    const out = execFileSync("powershell", ["-NoProfile", "-Command", "Add-Type -AssemblyName System.Windows.Forms; $a=[System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea; \"$($a.Right) $($a.Bottom)\""], { encoding: "utf8" }).trim().split(/\s+/).map(Number);
    return { x: out[0] - SMALL.width - 8, y: out[1] - SMALL.height - 8 };
  } catch { return { x: 1272, y: 672 }; }
}

/** A build without VBE_TEST_WINDOW: its window SMALL at the corner, at the back, not activated (place-window.ps1). */
function placeSmall(corner) {
  const ps = path.join(path.dirname(fileURLToPath(import.meta.url)), "place-window.ps1");
  spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps, "-Title", "Beach Volleyball Empire", "-X", String(corner.x), "-Y", String(corner.y), "-W", String(SMALL.width), "-H", String(SMALL.height)], { stdio: "ignore", windowsHide: true });
}

const PORT = 4174, CDP = 9397;

export const SMALL = { width: 1280, height: 720 };

export async function realApp({ appDir, workDir, outDir, uncapped = false, fullscreen = false, managerName = "Real App" }) {
  if (fullscreen && process.env.VBE_FULLSCREEN_OK !== "1") throw new Error("full screen is for the overnight frame-time batch only (section 16): set VBE_FULLSCREEN_OK=1 there");
  const exe = fs.readdirSync(appDir).find((f) => /^Beach Volleyball Empire.*Demo\.exe$/.test(f));
  if (!exe) throw new Error(`no demo app in ${appDir}`);
  try { await fetch(`http://localhost:${PORT}/api/healthz`); throw new Error(`port ${PORT} is in use: close the demo first`); } catch (e) { if (/in use/.test(e.message)) throw e; }

  // The app's save goes to <user-data-dir>/../<app name>: here, inside the work folder.
  const root = path.join(path.resolve(workDir), "root");
  const saveDir = path.join(path.resolve(workDir), "Beach Volleyball Empire 1.2 Demo");
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(saveDir, { recursive: true });
  fs.writeFileSync(path.join(saveDir, "window-settings.json"), JSON.stringify(fullscreen ? { mode: "fullscreen", size: null, zoom: 1 } : { mode: "windowed", size: "1280x800", zoom: 1 }));
  fs.mkdirSync(outDir, { recursive: true });

  const flags = [`--user-data-dir=${root}`, "--mute-audio", `--remote-debugging-port=${CDP}`, ...(uncapped ? ["--disable-gpu-vsync", "--disable-frame-rate-limit"] : [])];
  // VBE_APP_LOG=FILE keeps what the app itself prints (its server included), to see why it stops.
  const log = process.env.VBE_APP_LOG ? fs.openSync(process.env.VBE_APP_LOG, "w") : "ignore";
  const corner = await screenCorner();
  const env = fullscreen ? { ...process.env, VBE_TEST_MUTE: "1" } : { ...process.env, VBE_TEST_WINDOW: `${SMALL.width}x${SMALL.height}@${corner.x},${corner.y}` };
  const app = spawn(path.join(appDir, exe), flags, { stdio: ["ignore", log, log], env });
  if (!fullscreen) placeSmall(corner);   // a build without VBE_TEST_WINDOW: moved to the corner as soon as it shows
  for (let i = 0; i < 240; i++) { try { if ((await fetch(`http://localhost:${PORT}/api/healthz`)).ok) break; } catch { /* booting */ } await sleep(500); }

  let cookie = "";
  const call = async (m, p, b) => {
    const r = await fetch(`http://localhost:${PORT}/api${p}`, { method: m, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) });
    const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
    const t = await r.text(); let data; try { data = JSON.parse(t); } catch { data = t; }
    return { status: r.status, data };
  };
  const prof = (await call("POST", "/profiles", { name: managerName })).data;
  await call("POST", `/profiles/${prof.id}/select`);
  const club = (await call("GET", "/club-templates")).data.clubs.find((c) => c.name === "Sydney Riptide");
  await startCareer(call, { managerFaceId: 8, slotNumber: 1, managerName, managerNationality: "Australia", clubName: club.name, originalClubName: club.name,
    budget: club.startingBudget, difficulty: "established", primaryColor: "#1e3a8a", secondaryColor: "#f59e0b", crestShapeIndex: 0 });

  let wsUrl = null;
  for (let i = 0; i < 120 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).find((t) => t.type === "page" && t.url.includes(`:${PORT}`))?.webSocketDebuggerUrl; } catch { /* up soon */ } if (!wsUrl) await sleep(500); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 1; const pending = new Map(); const lines = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === "Runtime.consoleAPICalled") lines.push({ at: Date.now(), text: (m.params.args ?? []).map((a) => a.value ?? a.description ?? "").join(" ") });
  };
  const send = (method, params = {}, ms = 20000) => { const i = id++; ws.send(JSON.stringify({ id: i, method, params }));
    return new Promise((r) => { const t = setTimeout(() => { pending.delete(i); r({}); }, ms); pending.set(i, (m) => { clearTimeout(t); r(m); }); }); };
  const js = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
  const waitFor = async (re, ms, from) => { const t = Date.now(); while (Date.now() - t < ms) { if (lines.some((x) => x.at >= from && re.test(x.text))) return true; await sleep(250); } return false; };
  await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
  // Section 16: in the small window the page is still drawn at 2560 x 1440 (the size of every earlier proof picture),
  // shown scaled down in the window; its pictures come out at the same size and quality as from full screen.
  if (!fullscreen) await send("Emulation.setDeviceMetricsOverride", { width: 2560, height: 1440, deviceScaleFactor: 1, mobile: false });
  const [cn, cv] = cookie.split("="); await send("Network.setCookie", { name: cn, value: cv, url: `http://localhost:${PORT}` });
  const go = async (p, wait = 2500) => { await send("Page.navigate", { url: `http://localhost:${PORT}${p}` }); await sleep(wait); };
  const shot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); if (s.result) fs.writeFileSync(path.join(outDir, name), Buffer.from(s.result.data, "base64")); };

  await go("/", 3000);
  const screen = await js(`({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, gpu: (() => { const g = document.createElement("canvas").getContext("webgl2"); const d = g && g.getExtension("WEBGL_debug_renderer_info"); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : "?"; })() })`);
  await js(`localStorage.setItem("vbe-court-control-mode", "auto"); localStorage.removeItem("vbe-court-skips")`);
  for (let i = 0; i < 40; i++) {
    const gone = await js(`(() => { const b = [...document.querySelectorAll("button")].find(b => /^ *continue *$/i.test(b.textContent.trim())); if (b) { b.click(); return false; } return !!document.querySelector("nav"); })()`);
    if (gone) break; await sleep(500);
  }

  // An exhibition between the first two pool clubs (seats: -1 the AI; 0 person 1 on the keyboard).
  const o = (await call("GET", "/exhibition/options")).data;
  const team = (x) => ({ poolTeamId: x.id, name: x.name, primary: x.primary, secondary: x.secondary, players: x.players.map((pid) => ({ poolPlayerId: pid, name: o.players.find((p) => p.id === pid).name, wear: [] })) });
  const exhibition = (venue, time, seats = [-1, -1, -1, -1]) =>
    call("POST", "/exhibition", { home: team(o.teams[0]), away: team(o.teams[1]), venue, timeOfDay: time, weather: "sunny", difficulty: "medium", seats });

  return {
    exe: path.join(appDir, exe), screen, call, send, js, go, shot, lines, waitFor, exhibition,
    close() { ws.close(); try { process.kill(app.pid); } catch { /* gone */ } spawn("taskkill", ["/PID", String(app.pid), "/T", "/F"], { stdio: "ignore" }); },
  };
}
