/**
 * 1.2 section 13 (30 Nov 2026): every fixed view at every venue, in the real app, for the before and after
 * pictures (13b: nothing may block a fixed view; 13c to 13h seen from the same cameras).
 *
 * As frametime-views.mjs: a package's win-unpacked exe with its own throwaway user-data folder (the installed demo
 * and its save are never opened, nothing is installed), fullscreen. "Skip to next serve" is on, so the court stays
 * on the view chosen (no close-ups or replays between points). For each venue an exhibition (the AI on all four) is
 * opened at the time asked; after the walk-on the six fixed views are chosen with the keys 1 to 6 (the camera pill's
 * own keys), then the TV look (V), each pictured 1.8 s after it is chosen.
 *
 * Usage: node scripts/webgl-proof/views-shots.mjs <win-unpacked dir> <work dir> <outDir>
 *          [--venues oceania,europe] [--time midday] [--tag before]
 * Writes <tag>-<venue>-<time>-view<N>.png and -tv.png, and views-shots-<tag>.json (what the court logged).
 */
import fs from "node:fs";
import path from "node:path";
import { realApp, sleep } from "./real-app.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const [appDir, workDir, outDirArg] = args;
const outDir = path.resolve(outDirArg);
const VENUES = opt("--venues", "oceania,north_america,south_america,europe,asia,africa_middle_east").split(",");
const TIME = opt("--time", "midday");
const TAG = opt("--tag", "shot");

const app = await realApp({ appDir, workDir, outDir, managerName: "Views Shots" });
const { send, js, go, shot, lines, waitFor } = app;
const key = async (k, code, vk) => {
  for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
};
const runs = [];
try {
  await js(`localStorage.setItem("vbe-graphics-quality", "high")`);
  await js(`localStorage.setItem("vbe-court-skips", JSON.stringify({ skipToServe: true, skipReplays: true }))`);
  await js(`localStorage.setItem("vbe-court-camera", ${JSON.stringify(JSON.stringify({ played: { look: "game", view: 1 }, watched: { look: "game", view: 1 } }))})`);
  for (const venue of VENUES) {
    const made = await app.exhibition(venue, TIME);
    const from = Date.now();
    await go(`/exhibition/court?exhibitionId=${made.data.id}`, 500);
    if (!(await waitFor(/match starts/, 300000, from))) { runs.push({ venue, error: "the match never started" }); continue; }
    await sleep(12000);   // the walk-on and the first serve
    // The court has the keyboard once it is clicked (a click on the court itself does nothing else).
    let r = null;
    for (let i = 0; i < 60 && !r; i++) {
      r = await js(`(() => { const f = document.querySelector("iframe"); if (!f) return null; const b = f.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * 0.45 }; })()`);
      if (!r) await sleep(500);
    }
    if (!r) { runs.push({ venue, error: "no court on the page: " + (await js("location.href")) }); continue; }
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: r.x, y: r.y, button: "left", clickCount: 1 });
    const shots = [];
    for (let v = 1; v <= 6; v++) {
      await key(String(v), `Digit${v}`, 48 + v);
      await sleep(1800);
      const file = `${TAG}-${venue}-${TIME}-view${v}.png`;
      await shot(file);
      shots.push(file);
    }
    await key("v", "KeyV", 86);
    await sleep(2500);
    const tv = `${TAG}-${venue}-${TIME}-tv.png`;
    await shot(tv);
    shots.push(tv);
    runs.push({ venue, shots, camera: lines.filter((l) => l.at >= from && /\[Camera\]|\[Venue\]|\[Arena\]|\[Crowd\]/.test(l.text)).map((l) => l.text).slice(0, 40) });
    console.error(`${venue}: ${shots.length} pictures`);
  }
} finally {
  fs.writeFileSync(path.join(outDir, `views-shots-${TAG}.json`), JSON.stringify({ app: app.exe, screen: app.screen, time: TIME, runs }, null, 2));
  app.close();
}
process.exit(0);
