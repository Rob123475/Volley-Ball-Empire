/**
 * 1.2, the frame budget (30 Nov 2026): what each fixed view costs during the rallies, in the real app. The match's
 * frame time swings with what is on screen (the rally from a fixed view, then the cutaways between points), so a
 * plain median mixes the two; this times only the rallies, from one fixed view at a time.
 *
 * As frametime-11a.mjs: a package's win-unpacked exe with its own throwaway user-data folder (the installed demo
 * and its save are never opened, nothing is installed), fullscreen, vsync and Chromium's frame limit off, quality
 * High. For each view an exhibition (the AI on all four) is opened at the venue with the watched look set to that
 * Game view; after the walk-on, for --seconds, every frame's Unity work is timed (the callbacks sharing one
 * requestAnimationFrame timestamp, summed). Frames within 4 s of a point being awarded or a cutaway are left out.
 *
 * Usage: node scripts/webgl-proof/frametime-views.mjs <win-unpacked dir> <work dir> <outDir>
 *          [--venues europe,oceania] [--views 1,2,4,5] [--seconds 40] [--shadows 90,40]
 * Writes views.md and views.json to outDir.
 *
 * --shadows (1.2 section 25d, 2 Dec): time the same match at each shadow reach in turn (GraphicsQuality.SetShadowReach,
 * metres from the camera), in two rounds (90, 40, 90, 40) so a drift over the match falls on both; --seconds is then
 * each reach's total. Without it the reach is the quality level's own.
 */
import fs from "node:fs";
import path from "node:path";
import { realApp, sleep } from "./real-app.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const [appDir, workDir, outDirArg] = args;
const outDir = path.resolve(outDirArg);
const VENUES = opt("--venues", "oceania,europe").split(",");
const VIEWS = opt("--views", "1,2,4,5").split(",").map(Number);
const SECONDS = Number(opt("--seconds", "40"));
const SHADOWS = opt("--shadows", "") ? opt("--shadows", "").split(",").map(Number) : [null];
const NAMES = ["", "Behind your baseline", "Behind the far baseline", "Side-on at the net", "High sideline", "Overhead", "Low courtside"];

const app = await realApp({ appDir, workDir, outDir, uncapped: true, fullscreen: true, managerName: "Frame Views" });
const { js, go, waitFor, screen } = app;
await js(`localStorage.setItem("vbe-graphics-quality", "high")`);
const runs = [];
for (const venue of VENUES) for (const view of VIEWS) {
  await js(`localStorage.setItem("vbe-court-camera", ${JSON.stringify(JSON.stringify({ played: { look: "game", view }, watched: { look: "game", view } }))})`);
  // 25d (2 Dec): on 2 Dec at 1 am the sixth match (africa_middle_east) never started; one more try from the home page
  let from = 0, started = false;
  for (let attempt = 1; attempt <= 2 && !started; attempt++) {
    if (attempt > 1) { console.error(`${venue} view ${view}: the match did not start; trying once more`); await go("/", 3000); }
    const made = await app.exhibition(venue, "midday");
    from = Date.now();
    await go(`/exhibition/court?exhibitionId=${made.data.id}`, 500);
    started = await waitFor(/match starts/, 300000, from);
  }
  if (!started) { runs.push({ venue, view, error: "the match never started (two tries)" }); continue; }
  await sleep(14000);   // the walk-on and the first serve
  await js(`(() => { const w = document.querySelector("iframe").contentWindow; const S = w.__s = { rows: [], t: null, k: 0 };
    const raf = w.__raf || (w.__raf = w.requestAnimationFrame.bind(w));
    w.requestAnimationFrame = (cb) => raf((t) => { if (t !== S.t) { if (S.t !== null) S.rows.push([Date.now(), S.k]); S.t = t; S.k = 0; }
      const a = w.performance.now(); try { cb(t); } finally { S.k += w.performance.now() - a; } }); })()`);
  const rounds = SHADOWS[0] === null ? 1 : 2;
  const got = new Map(SHADOWS.map((m) => [m, []]));
  for (let r = 0; r < rounds; r++) for (const m of SHADOWS) {
    if (m !== null) { await js(`document.querySelector("iframe").contentWindow.__vbeUnity.SendMessage("GraphicsQuality", "SetShadowReach", "${m}")`); await sleep(1000); }
    await js(`document.querySelector("iframe").contentWindow.__s.rows = []`);
    await sleep(SECONDS * 1000 / rounds);
    got.get(m).push(...await js(`document.querySelector("iframe").contentWindow.__s.rows`));
  }
  const breaks = app.lines.filter((l) => l.at >= from && /cutaway|\[Point\] awarded/.test(l.text)).map((l) => l.at);
  for (const m of SHADOWS) {
    const rally = got.get(m).filter(([at]) => !breaks.some((b) => at >= b && at < b + 4000)).map(([, k]) => k).sort((a, b) => a - b);
    if (!rally.length) { runs.push({ venue, view, shadows: m, error: "no rally frames" }); continue; }
    const pct = (p) => +rally[Math.min(rally.length - 1, Math.floor(rally.length * p))].toFixed(1);
    const run = { venue, view, name: NAMES[view], shadows: m, rallyFrames: rally.length, median: pct(0.5), p95: pct(0.95) };
    runs.push(run);
    console.error(`${venue} view ${view} (${run.name})${m === null ? "" : `, shadows ${m} m`}: ${run.rallyFrames} rally frames, Unity's work ${run.median} ms median, ${run.p95} ms 95th`);
  }
}
fs.writeFileSync(path.join(outDir, "views.json"), JSON.stringify({ app: app.exe, screen, seconds: SECONDS, runs }, null, 2));
fs.writeFileSync(path.join(outDir, "views.md"), [
  `Screen ${screen?.w} x ${screen?.h}, ${screen?.gpu}; quality High; ${SECONDS} s a view, rally frames only (not within 4 s of a point or a cutaway).`, "",
  "| Venue | View | Shadows reach | Rally frames | Unity's work per frame, ms (median / 95th) |", "|---|---|---|---|---|",
  ...runs.map((r) => { const sh = r.shadows == null ? "the level's own" : `${r.shadows} m`;
    return r.error ? `| ${r.venue} | ${r.view} | ${sh} | ERROR ${r.error} | |` : `| ${r.venue} | ${r.view} ${r.name} | ${sh} | ${r.rallyFrames} | ${r.median} / ${r.p95} |`; })].join("\n") + "\n");
process.exit(0);
