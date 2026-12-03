/**
 * 1.2 section 35 (Rob, 3 Dec 2026): the whole commentary team heard in the WebGL court, on a package's own server
 * and pages (built-game.mjs; never the packaged app itself, so no save of Rob's is touched). Two Exhibitions in
 * Auto (the AI plays all four), each for a few minutes from the walk-on: Roxy with Nicole on the sand, then Kai
 * with Nicole. Checked from the court's own console lines:
 *   - the residents' clips: every one the clip list names is loaded (the 48, B4's 42, 33d's 24);
 *   - the team's: every line in TEAM.json is recorded (57), none "not recorded";
 *   - at the walk-on, Kailey introduces the guest, the guest says hello, a resident hands over to Nicole and she
 *     speaks, each with its clip;
 *   - the page asked for no clip that is not there (no court alert, no failed load).
 * The package's clips are also compared byte for byte with the game's folder.
 *
 * Usage: node scripts/webgl-proof/commentary-team-35.mjs <outDir> --packaged <win-unpacked> [--seconds 240]
 */
import fs from "node:fs";
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(args[0] ?? "commentary-team-35");
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const packaged = opt("--packaged", null);
const seconds = Number(opt("--seconds", "240"));
const REPO = path.join(import.meta.dirname, "..", "..");
const FOLDER = path.join(REPO, "artifacts", "beach-volleyball", "public", "unity-build", "StreamingAssets", "commentary");

const g = await builtGame({ outDir, ports: { api: 4963, web: 4962, cdp: 9363 }, width: 1280, height: 720, ...(packaged ? { packaged } : {}) });
const { call, shot, go, check } = g;
try {
  if (packaged) {
    const inPack = path.join(packaged, "resources", "public", "unity-build", "StreamingAssets", "commentary");
    const ours = fs.readdirSync(FOLDER).filter((f) => /\.(mp3|txt|json)$/.test(f));
    const differ = ours.filter((f) => !fs.existsSync(path.join(inPack, f)) || !fs.readFileSync(path.join(inPack, f)).equals(fs.readFileSync(path.join(FOLDER, f))));
    check("the package holds the game's commentary folder byte for byte (171 clips, LINES.txt, TEAM.json)", differ.length === 0 && ours.filter((f) => f.endsWith(".mp3")).length === 171, `${ours.length} files, ${differ.length} differ: ${differ.slice(0, 5).join(", ")}`);
  }
  const o = (await call("GET", "/exhibition/options")).data;
  const T = (t) => ({ poolTeamId: t.id, name: t.name, primary: t.primary, secondary: t.secondary,
    players: t.players.slice(0, 2).map((id) => ({ poolPlayerId: id, name: o.players.find((x) => x.id === id).name, wear: [] })) });
  for (const [guest, name] of [["roxy", "Roxy Calderwood"], ["kai", "Kai Brennock"]]) {
    const made = await call("POST", "/exhibition", { home: T(o.teams[0]), away: T(o.teams[1]), venue: "oceania", timeOfDay: "midday", weather: "sunny", difficulty: "medium", seats: [-1, -1, -1, -1], commentary: { sideline: true, guest } });
    check(`${name}: an Exhibition with ${name} in the booth and Nicole on the sand`, made.status === 200, `${made.status} ${JSON.stringify(made.data).slice(0, 160)}`);
    const from = Date.now();
    await go(`/exhibition/court?exhibitionId=${made.data.id}`, 1000);
    const loaded = await g.waitFor(/\[Commentary\] \d+ of \d+ clips loaded/, 300000, from);
    const m = /\[Commentary\] (\d+) of (\d+) clips loaded.*the (\d+) its LINES\.txt lists/.exec(loaded?.text ?? "");
    check(`${name}: the residents' clips all loaded (48 + 42 + 24)`, m && m[1] === m[2] && Number(m[1]) === 114, loaded?.text?.slice(0, 160) ?? "no line");
    const team = await g.waitFor(/\[Team\] \d+ team lines in TEAM\.json/, 300000, from);
    const t = /\[Team\] (\d+) team lines in TEAM\.json.*; (\d+) recorded/.exec(team?.text ?? "");
    check(`${name}: the team's lines all recorded (57)`, t && t[1] === t[2] && Number(t[1]) === 57, team?.text?.slice(0, 200) ?? "no line");
    const started = await g.waitFor(/match starts/, 300000, from);
    check(`${name}: the match starts`, !!started);
    await sleep(seconds * 1000);
    const said = g.lines.filter((l) => l.at >= from && /\[Team\] /.test(l.text)).map((l) => l.text.replace(/^.*\[Team\] /, "").split("\n")[0]);
    const walk = said.filter((l) => l.startsWith("walk-on:"));
    check(`${name}: at the walk-on, Kailey introduces ${name.split(" ")[0]}, who says hello, then a hand-over to Nicole and Nicole, each with its clip`,
      walk.some((l) => /walk-on: Kailey A_guest_/.test(l)) && walk.some((l) => new RegExp(`walk-on: ${name} [CD]_intro_`).test(l)) && walk.some((l) => /_tosideline_/.test(l)) && walk.some((l) => /walk-on: Nicole Dupont S_/.test(l)) && !walk.some((l) => /not recorded/.test(l)),
      walk.map((l) => l.slice(0, 70)).join(" | "));
    check(`${name}: no team line was not recorded (${said.length} decisions in ${seconds} s)`, said.length > 0 && !said.some((l) => /not recorded/.test(l)), said.filter((l) => /not recorded/.test(l)).slice(0, 3).join(" | "));
    const bad = g.lines.filter((l) => l.at >= from && /(failed to (load|decode)|Unable to (load|decode)|404|alert)/i.test(l.text) && /mp3|audio|commentary|clip/i.test(l.text));
    check(`${name}: no clip failed to load`, bad.length === 0, bad.slice(0, 3).map((l) => l.text.slice(0, 120)).join(" | "));
    fs.writeFileSync(path.join(outDir, `team-${guest}.txt`), said.join("\n") + "\n");
    await shot(`35-${guest}.png`, `the court ${seconds} s in, ${name} in the booth`);
  }
} catch (e) {
  g.fail(e);
} finally {
  await g.close();
}
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
