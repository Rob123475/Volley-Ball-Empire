/**
 * 1.2 sections 11c and 11j (29 Nov 2026): the court screen in the real app at Rob's window sizes (1280 x 720,
 * 1920 x 1080, 2560 x 1440 and his own 2276 x 1424): a played exhibition (person 1 on the keyboard, so the Manual
 * badge with his player's name shows), a picture at the first serve, then each fixed view (keys 1 to 6) and the
 * TV look (V), a picture each, to see that every label is whole and that each fixed view frames the court in
 * the middle of the picture. The court's own log lines for each view are kept.
 *
 * Usage: node scripts/webgl-proof/court-screen-11.mjs <win-unpacked dir> <work dir> <outDir> [--sizes 1280x720,...] [--venue oceania]
 */
import fs from "node:fs";
import path from "node:path";
import { realApp, sleep } from "./real-app.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const [appDir, workDir, outDirArg] = args;
const outDir = path.resolve(outDirArg);
const SIZES = opt("--sizes", "1280x720,1920x1080,2560x1440,2276x1424").split(",").map((s) => s.split("x").map(Number));
const VENUE = opt("--venue", "oceania");

const app = await realApp({ appDir, workDir, outDir, managerName: "Court Screen" });
const { send, go, shot, lines, waitFor } = app;

const key = async (k, code, vk) => {
  for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await sleep(1800);
};
const log = [];
try {
  for (const [w, h] of SIZES) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    const made = await app.exhibition(VENUE, "midday", [0, -1, -1, -1]);
    const from = Date.now();
    await go(`/exhibition/court?exhibitionId=${made.data.id}&played=1`, 500);   // played, as the page sends it (person 1 on the keyboard)
    if (!(await waitFor(/match starts/, 300000, from))) { log.push(`${w}x${h}: the match never started`); continue; }
    await sleep(15000);
    await send("Runtime.evaluate", { expression: `document.querySelector("iframe")?.focus(); document.querySelector("iframe")?.contentWindow?.focus()` });
    await shot(`${w}x${h}-serve.png`);
    for (let v = 1; v <= 6; v++) { await key(String(v), `Digit${v}`, 48 + v); await shot(`${w}x${h}-view${v}.png`); }
    await key("v", "KeyV", 86); await shot(`${w}x${h}-tv.png`);
    const said = lines.filter((l) => l.at >= from && /\[Camera\]|\[Graphics\]|\[Manual\]/.test(l.text)).map((l) => "    " + l.text.split("\n")[0]);
    log.push(`${w}x${h}:`, ...said);
  }
} catch (e) { log.push("ERROR " + (e?.stack ?? e)); }
fs.writeFileSync(path.join(outDir, "court-screen.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
app.close();
