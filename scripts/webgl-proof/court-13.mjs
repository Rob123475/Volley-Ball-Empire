/**
 * 1.2 section 13 (30 Nov 2026): the court items proved in the real app, from one watched exhibition (the AI on all
 * four, Auto) at a venue and time (default Europe at sunset: the venue and light of Rob's own screenshots):
 *   - 13h the TV look as the match starts (the light, the players);
 *   - 13a H opens the page's Settings at Controls (and Esc closes it), the court's corners, the camera pill bottom
 *     left on the boosts' line; an Attack boost pressed with A: the banner and the commentary line at the press, a
 *     point the boost won (if one comes within its 3 points), its summary when it ends;
 *   - 13e the cut to the band at the end of the first set;
 *   - 13f the court's own measure of the pace ([Pace]: the flights, the players' running, the clock) at that set's end;
 *   - 13a the top banner at half its height (Scoreboard.PreviewHeight, sent from the page: a picture for Rob only).
 * As views-shots.mjs: a package's win-unpacked exe, its own throwaway user-data folder, fullscreen.
 *
 * Usage: node scripts/webgl-proof/court-13.mjs <win-unpacked dir> <work dir> <outDir> [--venue europe] [--time sunset] [--tag after]
 * Writes <tag>-*.png and court-13-<tag>.json (the steps and the court's lines).
 */
import fs from "node:fs";
import path from "node:path";
import { realApp, sleep } from "./real-app.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const [appDir, workDir, outDirArg] = args;
const outDir = path.resolve(outDirArg);
const VENUE = opt("--venue", "europe");
const TIME = opt("--time", "sunset");
const TAG = opt("--tag", "after");

const app = await realApp({ appDir, workDir, outDir, managerName: "Court 13" });
const { send, js, go, shot, lines, waitFor } = app;
const key = async (k, code, vk) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); };
const steps = [];
const step = (name, ok, detail = "") => { steps.push({ name, ok, detail }); console.error(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); };
const lineAfter = (re, from) => lines.find((l) => l.at >= from && re.test(l.text));
let started = 0;
try {
  await js(`localStorage.setItem("vbe-graphics-quality", "high")`);
  await js(`localStorage.setItem("vbe-court-skips", JSON.stringify({ skipToServe: false, skipReplays: true }))`);
  await js(`localStorage.setItem("vbe-court-camera", ${JSON.stringify(JSON.stringify({ played: { look: "tv", view: 1 }, watched: { look: "tv", view: 1 } }))})`);
  const made = await app.exhibition(VENUE, TIME);
  started = Date.now();
  await go(`/exhibition/court?exhibitionId=${made.data.id}`, 500);
  step("the match starts", await waitFor(/match starts/, 300000, started));
  await sleep(16000);   // the walk-on
  await shot(`${TAG}-tv-start.png`);
  const amb = lineAfter(/\[TimeOfDay\] ambient light/, started);
  step("13h the ambient light the materials read, in the real app", !!amb && !/\(0\.00, 0\.00, 0\.00\)/.test(amb.text), amb ? amb.text : "no [TimeOfDay] ambient line");
  const fill = lineAfter(/\[Light\] a fill light/, started);
  step("13h the players' fill light", !!fill, fill ? fill.text : "");

  // The court has the keyboard once clicked.
  let r = null;
  for (let i = 0; i < 60 && !r; i++) { r = await js(`(() => { const f = document.querySelector("iframe"); if (!f) return null; const b = f.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * 0.45 }; })()`); if (!r) await sleep(500); }
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: r.x, y: r.y, button: "left", clickCount: 1 });
  await sleep(500);

  // 13a: H opens Settings at Controls; Esc closes it.
  let at = Date.now();
  await key("h", "KeyH", 72);
  await sleep(1500);
  const open = await js(`(() => { const o = document.querySelector('[data-testid="court-settings-overlay"]'); const c = document.querySelector('[data-testid="court-settings-controls"]'); if (!o || !c) return null; const ob = o.getBoundingClientRect(), cb = c.getBoundingClientRect(); return { top: Math.round(cb.top - ob.top), height: Math.round(ob.height), focused: document.activeElement === c }; })()`);
  // In view and focused (the panel scrolls it to the top when it has to; at 2560 x 1440 the whole panel shows).
  step("13a H opens the page's Settings at Controls (in view, focused)", !!open && open.focused && open.top >= 0 && open.top < open.height - 200 && !!lineAfter(/\[Manual\] Settings at Controls/, at), JSON.stringify(open));
  await shot(`${TAG}-h-settings-controls.png`);
  await key("Escape", "Escape", 27);
  await sleep(800);
  step("13a Esc closes it", await js(`!document.querySelector('[data-testid="court-settings-overlay"]')`));
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: r.x, y: r.y, button: "left", clickCount: 1 });
  await sleep(500);

  // 13a: an Attack boost pressed with A.
  at = Date.now();
  await key("a", "KeyA", 65);
  await sleep(700);
  await shot(`${TAG}-boost-pressed.png`);
  const pressed = lineAfter(/ATTACK BOOST pressed/, at);
  step("13a the Attack boost pressed with A (Auto)", !!pressed, pressed ? pressed.text : "");
  const won = await waitFor(/\[Boost\] the Attack boost won that point/, 90000, at);
  if (won) { await sleep(150); await shot(`${TAG}-boost-point.png`); }
  const over = await waitFor(/\[Boost\] Attack boost over/, 120000, at);
  if (over) { await sleep(300); await shot(`${TAG}-boost-over.png`); }
  const summary = lineAfter(/\[Boost\] Attack boost over/, at);
  step("13a its summary when it ends", !!summary, (summary ? summary.text : "") + (won ? "; and a point the boost won, pictured" : "; no point won by the boost in its 3 (it wins 0.18 a press)"));

  // 13e and 13f: the end of the first set.
  at = Date.now();
  const band = await waitFor(/\[Match moments\] cut to the band: the end of set 1/, 900000, started);
  if (band) { await sleep(1800); await shot(`${TAG}-band-end-of-set.png`); }
  const bandLine = lineAfter(/\[Match moments\] cut to the band/, started);
  step("13e the cut to the band at the end of set 1", !!bandLine, bandLine ? bandLine.text : "");
  await sleep(4000);
  const pace = lineAfter(/\[Pace\] after set 1/, started);
  step("13f the pace measured at the end of set 1", !!pace, pace ? pace.text : "");

  // 13a: the top banner at half its height (a picture for Rob; the game is not changed).
  await sleep(6000);
  await shot(`${TAG}-banner-full.png`);
  await js(`document.querySelector("iframe").contentWindow.__vbeUnity.SendMessage("Scoreboard", "PreviewHeight", "0.5")`);
  await sleep(800);
  await shot(`${TAG}-banner-half.png`);
  step("13a the top banner at half its height, pictured", !!lineAfter(/\[Scoreboard\] shown at 50\s?%/, started));
} finally {
  fs.writeFileSync(path.join(outDir, `court-13-${TAG}.json`), JSON.stringify({ app: app.exe, screen: app.screen, venue: VENUE, time: TIME, steps,
    lines: lines.filter((l) => l.at >= started && /\[(Boost|Pace|Match moments|TimeOfDay|Light|Umpire|Crowd|Arena|Manual|Scoreboard|Camera)\]|BOOST/.test(l.text)).map((l) => l.text) }, null, 2));
  app.close();
}
console.error(`${steps.filter((s) => s.ok).length}/${steps.length} passed`);
process.exit(0);
