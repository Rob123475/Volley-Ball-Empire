/**
 * 1.2 section 11a (29 Nov 2026): how much of a 60 Hz frame (16.7 ms) the court really uses, measured in the
 * real app on this PC, not headless Chrome (whose 57 fps ceiling says nothing about what is spare).
 *
 * The packaged app (a package's win-unpacked folder: the same files the installer puts down) is started
 * with its own throwaway user-data folder, so its save is made fresh inside the work folder given here and
 * the installed demo and its save folder (AppData\Roaming\Beach Volleyball Empire 1.2 Demo) are never
 * opened. Nothing is installed. It runs fullscreen at the screen's own size, with Chromium's vsync and frame
 * limit off so a frame takes as long as it really takes.
 *
 * For each venue, time of day and camera look an exhibition (the AI playing all four) is opened on the court.
 * After the walk-on, for N seconds, every frame of Unity's main loop is timed:
 *   - frame: from one frame to the next (the whole frame, uncapped);
 *   - cpu: Unity's own work in the frame (its main loop, issuing the GPU's work included);
 *   - gpu: the GPU's time on that frame's work (WebGL2 timer queries, EXT_disjoint_timer_query_webgl2).
 * Then, at the first venue and time, four pictures from the fixed views (Behind your baseline, Side-on at the net, High sideline, Low
 * courtside), the same shots before and after a change.
 *
 * Usage: node scripts/webgl-proof/frametime-11a.mjs <win-unpacked dir> <work dir> <outDir>
 *          [--seconds 20] [--venues a,b] [--times midday,night] [--looks tv,game] [--shots] [--quality high]
 * Writes summary.json, frametime.md and the pictures to outDir.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { startCareer } from "../../harness/harness-club.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const [appDir, workDir, outDirArg] = args;
const outDir = path.resolve(outDirArg);
const SECONDS = Number(opt("--seconds", "20"));
const VENUES = opt("--venues", "oceania,north_america,south_america,europe,asia,africa_middle_east").split(",");
const TIMES = opt("--times", "midday,night").split(",");
const LOOKS = opt("--looks", "tv,game").split(",");
const SHOTS = args.includes("--shots");
const QUALITY = opt("--quality", null);
const PORT = 4174, CDP = 9397;
const SHOT_VIEWS = [[1, "baseline"], [3, "net"], [4, "high-sideline"], [6, "low-courtside"]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const exe = fs.readdirSync(appDir).find((f) => /^Beach Volleyball Empire.*Demo\.exe$/.test(f));
if (!exe) throw new Error(`no demo app in ${appDir}`);
try { await fetch(`http://localhost:${PORT}/api/healthz`); throw new Error(`port ${PORT} is in use: close the demo first`); } catch (e) { if (/in use/.test(e.message)) throw e; }

// The app's save goes to <user-data-dir>/../<app name>: here, inside the work folder.
const root = path.join(path.resolve(workDir), "root");
const saveDir = path.join(path.resolve(workDir), "Beach Volleyball Empire 1.2 Demo");
fs.mkdirSync(root, { recursive: true });
fs.mkdirSync(saveDir, { recursive: true });
fs.writeFileSync(path.join(saveDir, "window-settings.json"), JSON.stringify({ mode: "fullscreen", size: null, zoom: 1 }));
fs.mkdirSync(outDir, { recursive: true });

const app = spawn(path.join(appDir, exe), [`--user-data-dir=${root}`, `--remote-debugging-port=${CDP}`, "--disable-gpu-vsync", "--disable-frame-rate-limit"], { stdio: "ignore" });
for (let i = 0; i < 240; i++) { try { if ((await fetch(`http://localhost:${PORT}/api/healthz`)).ok) break; } catch { /* booting */ } await sleep(500); }

let cookie = "";
const call = async (m, p, b) => {
  const r = await fetch(`http://localhost:${PORT}/api${p}`, { method: m, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) });
  const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  const t = await r.text(); let data; try { data = JSON.parse(t); } catch { data = t; }
  return { status: r.status, data };
};
const prof = (await call("POST", "/profiles", { name: "Frame Time" })).data;
await call("POST", `/profiles/${prof.id}/select`);
const club = (await call("GET", "/club-templates")).data.clubs.find((c) => c.name === "Sydney Riptide");
await startCareer(call, { managerFaceId: 8, slotNumber: 1, managerName: "Frame Time", managerNationality: "Australia", clubName: club.name, originalClubName: club.name,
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
const [cn, cv] = cookie.split("="); await send("Network.setCookie", { name: cn, value: cv, url: `http://localhost:${PORT}` });
const go = async (p, wait = 2500) => { await send("Page.navigate", { url: `http://localhost:${PORT}${p}` }); await sleep(wait); };
const shot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); if (s.result) fs.writeFileSync(path.join(outDir, name), Buffer.from(s.result.data, "base64")); };

await go("/", 3000);
const screen = await js(`({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, gpu: (() => { const g = document.createElement("canvas").getContext("webgl2"); const d = g && g.getExtension("WEBGL_debug_renderer_info"); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : "?"; })() })`);
const quality = QUALITY ? `localStorage.setItem("vbe-graphics-quality", ${JSON.stringify(QUALITY)});` : "";
await js(`localStorage.setItem("vbe-court-control-mode", "auto"); localStorage.removeItem("vbe-court-skips"); ${quality}`);
for (let i = 0; i < 40; i++) {
  const gone = await js(`(() => { const b = [...document.querySelectorAll("button")].find(b => /^ *continue *$/i.test(b.textContent.trim())); if (b) { b.click(); return false; } return !!document.querySelector("nav"); })()`);
  if (gone) break; await sleep(500);
}

// Unity's main loop runs on the iframe's requestAnimationFrame. Every callback the browser runs for one frame
// shares its timestamp, so a frame is the callbacks with one timestamp: their work summed is the CPU time and the
// gap to the next frame's timestamp the whole frame. Each callback's GL work is timed on the GPU by a timer query
// opened just before it and closed just after (EXT_disjoint_timer_query_webgl2), so the GPU's idle time between
// frames is not counted: a frame's GPU time is the sum of its callbacks' queries.
const START = `(() => {
  const w = document.querySelector("iframe").contentWindow;
  const gl = w.document.querySelector("canvas").getContext("webgl2");
  const ext = gl && gl.getExtension("EXT_disjoint_timer_query_webgl2");
  const S = w.__ft = { frame: [], cpu: [], gpuMs: {}, gpuLost: {}, wait: [], ext: !!ext, on: true, t: null, work: 0 };
  const raf = w.__raf || (w.__raf = w.requestAnimationFrame.bind(w));
  const collect = () => {
    while (ext && S.wait.length && gl.getQueryParameter(S.wait[0].q, gl.QUERY_RESULT_AVAILABLE)) {
      const { q, t } = S.wait.shift();
      if (gl.getParameter(ext.GPU_DISJOINT_EXT)) S.gpuLost[t] = true;
      else S.gpuMs[t] = (S.gpuMs[t] || 0) + gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(q);
    }
  };
  w.requestAnimationFrame = (cb) => raf((t) => {
    if (!S.on) return cb(t);
    if (t !== S.t) {
      if (S.t !== null) { S.frame.push(t - S.t); S.cpu.push(S.work); }
      collect();
      S.t = t; S.work = 0;
    }
    let q = null;
    if (ext && S.wait.length < 256) { q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); }
    const a = w.performance.now();
    try { cb(t); } finally {
      S.work += w.performance.now() - a;
      if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); S.wait.push({ q, t }); }
    }
  });
  return !!ext;
})()`;
const STOP = `(() => { const S = document.querySelector("iframe").contentWindow.__ft; S.on = false;
  const gpu = Object.keys(S.gpuMs).filter((t) => !S.gpuLost[t]).map((t) => S.gpuMs[t]);
  return { frame: S.frame, cpu: S.cpu, gpu, disjoint: Object.keys(S.gpuLost).length, ext: S.ext }; })()`;
const stats = (a) => {
  const s = [...a].sort((x, y) => x - y), pct = (p) => s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(2) : null;
  return { n: s.length, mean: s.length ? +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(2) : null, p50: pct(0.5), p95: pct(0.95), p99: pct(0.99) };
};

const o = (await call("GET", "/exhibition/options")).data;
const team = (x) => ({ poolTeamId: x.id, name: x.name, primary: x.primary, secondary: x.secondary, players: x.players.map((pid) => ({ poolPlayerId: pid, name: o.players.find((p) => p.id === pid).name, wear: [] })) });
const runs = [];
let openedAt = 0;
const graphicsLine = () => lines.find((l) => l.at >= openedAt && /\[Graphics\]/.test(l.text))?.text ?? "no [Graphics] line";
async function openMatch(venue, time, camera) {
  await js(`localStorage.setItem("vbe-court-camera", ${JSON.stringify(JSON.stringify(camera))})`);
  const made = await call("POST", "/exhibition", { home: team(o.teams[0]), away: team(o.teams[1]), venue, timeOfDay: time, weather: "sunny", difficulty: "medium", seats: [-1, -1, -1, -1] });
  if (made.status >= 300) return `exhibition refused: ${made.status}`;
  const from = Date.now(); openedAt = from;
  await go(`/exhibition/court?exhibitionId=${made.data.id}`, 500);
  if (!(await waitFor(/match starts/, 300000, from))) return "the match never started";
  await sleep(14000);   // the walk-on and the first serve
  return null;
}
try {
  for (const venue of VENUES) for (const time of TIMES) {
    for (const look of LOOKS) {
      const err = await openMatch(venue, time, { played: { look: "game", view: 1 }, watched: { look, view: 1 } });
      if (err) { runs.push({ venue, time, look, error: err }); continue; }
      const gpuOn = await js(START);
      await sleep(SECONDS * 1000);
      const d = await js(STOP);
      const run = { venue, time, look, graphics: graphicsLine(), gpuTimer: gpuOn, frame: stats(d.frame), cpu: stats(d.cpu), gpu: stats(d.gpu), disjoint: d.disjoint };
      runs.push(run);
      console.error(`${venue} ${time} ${look}: frame ${run.frame.p50}/${run.frame.p95} ms, cpu ${run.cpu.p50}/${run.cpu.p95}, gpu ${run.gpu.p50}/${run.gpu.p95} (median/95th)`);
    }
    if (SHOTS && venue === VENUES[0] && time === TIMES[0]) for (const [view, name] of SHOT_VIEWS) {
      const err = await openMatch(venue, time, { played: { look: "game", view }, watched: { look: "game", view } });
      if (!err) await shot(`${venue}-${time}-${name}.png`);
    }
  }
} catch (e) { runs.push({ error: String(e?.stack ?? e) }); console.error(e); }
fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify({ app: path.join(appDir, exe), screen, seconds: SECONDS, quality: QUALITY, runs }, null, 2));
const rows = runs.map((r) => r.error ? `| ${r.venue} | ${r.time} | ${r.look} | ERROR ${r.error} ||||` :
  `| ${r.venue} | ${r.time} | ${r.look === "tv" ? "TV look" : "Game view"} | ${r.frame.p50} / ${r.frame.p95} | ${r.cpu.p50} / ${r.cpu.p95} | ${r.gpu.p50 ?? "-"} / ${r.gpu.p95 ?? "-"} | ${(1000 / r.frame.mean).toFixed(0)} |`);
const table = [`Screen ${screen?.w} x ${screen?.h} (x${screen?.dpr}), ${screen?.gpu}; ${SECONDS} s per run, vsync and frame limit off${QUALITY ? `; quality ${QUALITY}` : ""}.`, "",
  "| Venue | Time | Camera | frame ms (median / 95th) | CPU ms | GPU ms | fps uncapped |", "|---|---|---|---|---|---|---|", ...rows].join("\n");
fs.writeFileSync(path.join(outDir, "frametime.md"), table + "\n");
console.log(table);
ws.close();
try { process.kill(app.pid); } catch { /* gone */ }
spawn("taskkill", ["/PID", String(app.pid), "/T", "/F"], { stdio: "ignore" });
