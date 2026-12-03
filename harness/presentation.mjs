/**
 * 1.2 Part B: TV presentation, the game page's side (headless; no Electron window, no save).
 * The court's side is proved in Unity batch mode with Unity closed (docs/update-1.2/proof/B*),
 * and this suite reads those proofs' results too.
 *
 *   B1  the camera looks: TV or Game, one choice for a played and one for a watched match,
 *       remembered on this PC; defaults Game (behind your baseline) when playing, TV when
 *       watching; chosen in Settings > Camera and in the court's own settings; sent to the
 *       court when it loads and when it changes; a change on the court comes back and is kept.
 *
 *   node harness/presentation.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const REPO = path.join(import.meta.dirname, "..");
const UNITY = process.env.UNITY_REPO ?? "C:/Users/rbonn/Game_Dev/VolleyBall Empire/volleyball";
const PROOF = path.join(REPO, "docs", "update-1.2", "proof");
const require = createRequire(import.meta.url);
const ts = require(path.join(REPO, "node_modules", "typescript"));
const FE = (p) => fs.readFileSync(path.join(REPO, "artifacts", "beach-volleyball", "src", p), "utf8");
const U = (p) => fs.readFileSync(path.join(UNITY, p), "utf8");

let failures = 0, checks = 0;
function check(label, cond, detail = "") {
  checks++;
  if (cond) console.log(`  PASS  ${label}${detail ? "  " + detail : ""}`);
  else { failures++; console.log(`  FAIL  ${label}${detail ? "  " + detail : ""}`); }
}
console.log("=".repeat(72));
console.log("  1.2 PART B: TV PRESENTATION (THE GAME PAGE'S SIDE)");
console.log("=".repeat(72));

// The real module (lib/court-settings.ts), compiled as it is, with a localStorage of our own.
function loadCourtSettings(store) {
  const src = FE("lib/court-settings.ts");
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  const localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  const window = { dispatchEvent: () => true };
  new Function("module", "exports", "localStorage", "window", "Event", js)(mod, mod.exports, localStorage, window, class { constructor(t) { this.type = t; } });
  return mod.exports;
}

console.log("\nB1. THE CAMERA LOOKS");
{
  const store = {};
  const cs = loadCourtSettings(store);
  const d = cs.readCourtCamera();
  check("nothing stored: a played match opens on Game, view 1 (behind your baseline); a watched one on TV",
    d.played.look === "game" && d.played.view === 1 && d.watched.look === "tv", JSON.stringify(d));
  check("what the court is sent", cs.cameraPrefs(d) === "played=game:1;watched=tv:1", cs.cameraPrefs(d));
  cs.saveCourtCamera({ played: { look: "tv", view: 2 }, watched: { look: "game", view: 5 } });
  const back = cs.readCourtCamera();
  check("a choice is stored and read back", back.played.look === "tv" && back.played.view === 2 && back.watched.look === "game" && back.watched.view === 5, JSON.stringify(back));
  store[cs.COURT_CAMERA_KEY] = JSON.stringify({ played: { look: "drone", view: 9 }, watched: "x" });
  const bad = cs.readCourtCamera();
  check("bad stored values are made good (the defaults)", bad.played.look === "game" && bad.played.view === 1 && bad.watched.look === "tv", JSON.stringify(bad));
  store[cs.COURT_CAMERA_KEY] = "{broken";
  check("a broken store reads as the defaults", cs.cameraPrefs(cs.readCourtCamera()) === "played=game:1;watched=tv:1");
  const fromCourt = cs.cameraFromCourt("unity-camera:played:game:3");
  check("a change made on the court (keys 1-6, V, the pad) is kept for that kind of match",
    fromCourt && fromCourt.played.look === "game" && fromCourt.played.view === 3 && JSON.parse(store[cs.COURT_CAMERA_KEY]).played.view === 3, JSON.stringify(fromCourt));
  check("anything else from the court is not taken", cs.cameraFromCourt("unity-camera:played:game:7") === null && cs.cameraFromCourt("unity-camera:both:tv:1") === null);
  check("six views, named as the court names them", cs.CAMERA_VIEWS.length === 6
    && U("Assets/Scripts/CourtCamera.cs").includes(cs.CAMERA_VIEWS.map((v) => `"${v}"`).join(", ")), cs.CAMERA_VIEWS.join(" | "));
}
{
  const settings = FE("pages/settings.tsx"), court = FE("pages/court.tsx"), panel = FE("components/camera-settings.tsx"), lib = FE("lib/court-settings.ts");
  const html = fs.readFileSync(path.join(REPO, "artifacts", "beach-volleyball", "public", "unity-build", "index.html"), "utf8");
  check("(source) Settings has a Camera card with the panel, stored at once", /<CameraSettings camera=\{camera\} onChange=\{chooseCamera\} \/>/.test(settings) && /saveCourtCamera\(c\)/.test(settings));
  check("(source) the panel offers TV and Game for playing and for watching, and the six views for Game",
    /camera-\$\{id\}-tv/.test(panel) && /camera-\$\{id\}-game/.test(panel) && /CAMERA_VIEWS\.map/.test(panel) && /id="played"/.test(panel) && /id="watched"/.test(panel));
  check("(source) the court's own settings carry it too, and a change goes to the court at once",
    /<CameraSettings camera=\{camera\} onChange=\{chooseCamera\} \/>/.test(court) && /function chooseCamera\(c: CourtCamera\) \{\s*setCamera\(c\);\s*saveCourtCamera\(c\);\s*sendCamera\(c\);/.test(court));
  check("(source) the court is sent both choices when it has loaded", /sendMatchVolume\(\);\s*sendCamera\(\);/.test(court)
    && /postMessage\(\{ type: "vbe-camera", prefs: cameraPrefs\(c\) \}/.test(court));
  check("(source) a change on the court comes back and is kept", /startsWith\("unity-camera:"\)/.test(court) && /cameraFromCourt\(e\.data\)/.test(court));
  check("(source) the court's page passes it to the court camera, only in the shape it expects",
    html.includes(`d.type !== "vbe-camera"`) && html.includes(`SendMessage("Camera_Gameplay_Close", "SetCameraPrefs", d.prefs)`)
    && html.includes("/^played=(tv|game):[1-6];watched=(tv|game):[1-6]$/"));
  const cc = U("Assets/Scripts/CourtCamera.cs");
  check("(Unity source) the court camera takes it, and tells the page in the shape the page reads",
    /public void SetCameraPrefs\(string prefs\)/.test(cc) && cc.includes('CourtBridge.Post($"unity-camera:{(_played ? "played" : "watched")}:{pref}")'));
  check("(source) the controls panel names the new camera keys (no old 1-2-3 line)",
    /Camera look", how: "V \(L3 on a pad\)/.test(lib) && /Game views", how: "1 to 6/.test(lib) && !/1, 2 and 3/.test(lib));
  const proof = path.join(PROOF, "B1", "b1-court-camera.txt");
  const text = fs.existsSync(proof) ? fs.readFileSync(proof, "utf8") : "";
  const n = (text.match(/CHECK .*: PASS/g) ?? []).length;
  check("the court's own proof (Unity batch, V19): the TV director and the six Game views", /RESULT: PASS/.test(text), `${n} checks passed, ${path.relative(REPO, proof)}`);
}

console.log("\nB2. BETWEEN POINTS");
{
  const mm = U("Assets/Scripts/MatchManager.cs"), mmp = U("Assets/Scripts/MatchManager.Presentation.cs"), run = U("Assets/Scripts/PlayedMatchRunner.cs");
  const pp = U("Assets/Scripts/PointPresenter.cs"), helper = U("Assets/Scripts/PlayerAnimationHelper.cs");
  check("(Unity source) Auto: the players stay for the presentation, and the serve waits for it and for them to reach their spots",
    /if \(HeldForPresentation\(\)\) \{ UpdatePlayerLabels\(\); return; \}/.test(mm) && /yield return AfterPresentation\(\);/.test(mm)
    && /private bool HeldForPresentation\(\)/.test(mmp) && /private System\.Collections\.IEnumerator AfterPresentation\(\)/.test(mmp));
  // Additions section 4: it waits through the drinks break too.
  check("(Unity source) a played match: the engine waits while the point is presented, and through the drinks break", /bool busy = PointPresenter\.Busy \|\| MatchMoments\.OnBreak;[\s\S]{0,120}if \(busy\) return;/.test(run));
  check("(Unity source) the old reactions, fired as the point was scored, are gone (PointPresenter has them)", !/OnPointWon/.test(helper) && /PointPresenter's now/.test(helper));
  check("(Unity source) skippable: Enter, or R3 on a pad", pp.includes(`AddBinding("<Keyboard>/enter")`) && pp.includes(`AddBinding("<Gamepad>/rightStickPress")`));
  check("(Unity source) replays are positions, not video (ReplayRecorder), of aces, blocks, diving saves and hard spikes",
    /class ReplayRecorder/.test(U("Assets/Scripts/ReplayRecorder.cs")) && /"an ace"/.test(pp) && /"a block"/.test(pp) && /"a diving save"/.test(pp) && /a hard spike/.test(pp));
  const proof = path.join(PROOF, "B2", "b2-between-points.txt");
  const text = fs.existsSync(proof) ? fs.readFileSync(proof, "utf8") : "";
  const n = (text.match(/CHECK .*: PASS/g) ?? []).length;
  check("the court's own proof (Unity batch, V19): every point presented in 3 to 4 s, replays put back, the engine waits, the skip", /RESULT: PASS/.test(text), `${n} checks passed, ${path.relative(REPO, proof)}`);
}

console.log("\nB3. MATCH MOMENTS");
{
  const unityTs = fs.readFileSync(path.join(REPO, "artifacts", "api-server", "src", "routes", "unity.ts"), "utf8");
  const loader = U("Assets/Scripts/UnityMatchDataLoader.cs"), mo = U("Assets/Scripts/MatchMoments.cs"), mmp = U("Assets/Scripts/MatchManager.Presentation.cs"), box = U("Assets/Scripts/MatchResultBanner.cs");
  check("(source) /unity/match-state sends each player's nation: career players, pool players, and a Nations Cup's (her nation)",
    /nationality:\s+p\.nationality \?\? null,/.test(unityTs) && /nationality:\s+pp\.nationality \?\? null,/.test(unityTs) && /name: entry\.name, nationality: nation,/.test(unityTs));
  check("(Unity source) the court keeps it as her country (PlayerStats.country) for the lower third",
    /public string nationality;/.test(loader) && /stats\.country = p\.nationality \?\? "";/.test(loader) && /st\.country/.test(mo));
  check("(Unity source) the first serve waits for the walk-on, from the first frame, and until all are on their spots",
    /if \(!PointPresenter\.Busy && !MatchMoments\.Busy\) return false;/.test(mmp) && /Instance\._walkOn \|\| !Instance\._started/.test(mo) && /public void SettleAfterWalkOn\(\)/.test(mmp));
  check("(Unity source) the result box waits for the winners' celebration", /if \(MatchMoments\.Celebrating\) return;/.test(box));
  check("(Unity source) set point and match point from the score (PointModel's own rule)", /PointModel\.IsSetWon\(s\.HomePoints \+ 1, s\.AwayPoints\)/.test(mo) && /"MATCH POINT" : "SET POINT"/.test(mo));
  check("(Unity source) the podium ceremonies are not touched (CeremonyDirector has no B3 code)", !/MatchMoments|PointPresenter/.test(U("Assets/Scripts/CeremonyDirector.cs")));
  const proof = path.join(PROOF, "B3", "b3-match-moments.txt");
  const text = fs.existsSync(proof) ? fs.readFileSync(proof, "utf8") : "";
  const n = (text.match(/CHECK .*: PASS/g) ?? []).length;
  check("the court's own proof (Unity batch, V19, a whole watched match): walk-on, lower thirds, banners, celebration", /RESULT: PASS/.test(text), `${n} checks passed, ${path.relative(REPO, proof)}`);
}

console.log("\nB4. CROWD AND COMMENTARY");
{
  const lines = U("Assets/Scripts/CommentaryLines.cs"), cm = U("Assets/Scripts/CommentaryManager.cs"), au = U("Assets/Scripts/AudioManager.cs");
  const doc = fs.readFileSync(path.join(REPO, "docs", "update-1.2", "COMMENTARY-NEW-LINES.md"), "utf8");
  const kinds = ["ace", "error", "comeback", "setpoint", "matchpoint", "walkon", "matchwon"];
  const files = kinds.flatMap((k) => ["A", "B"].flatMap((s) => [1, 2, 3].map((n) => `${s}_${k}_${n}.mp3`)));
  const folder = path.join(REPO, "artifacts", "beach-volleyball", "public", "unity-build", "StreamingAssets", "commentary");
  const recorded = fs.readdirSync(folder).filter((f) => f.endsWith(".mp3"));
  check("the 42 new lines are listed for Rob to record, by file name (7 kinds x 3 lines x 2 voices)", files.every((f) => doc.includes("`" + f + "`")), `${files.length} files`);
  // Each line in the list is the line in the code (the same words, in the same order).
  const said = [...lines.matchAll(/new\[\] \{ ("[^}]*") \}, \/\/ (Ace|Error|Comeback|SetPoint|MatchPoint|WalkOn|MatchWon)/g)].map((m) => [...m[1].matchAll(/"([^"]*)"/g)].map((x) => x[1]));
  const inDoc = [...doc.matchAll(/\| `[AB]_[a-z]+_\d\.mp3` \| ([^|]+) \|/g)].map((m) => m[1].trim());
  check("and each written line is the line in the code (CommentaryLines.cs)", said.flat().length === 42 && said.flat().every((l) => inDoc.includes(l)), `${said.flat().length} lines in the code, ${inDoc.length} in the list`);
  // Section 35b (Rob, 3 Dec 2026): all 42 recorded, with 33d's 24 and the team's 57; each in LINES.txt, which the
  // court asks clips by. A kind with no clip still falls back to a point line, the walk-on to nothing.
  const listed = fs.readFileSync(path.join(folder, "LINES.txt"), "utf8");
  check("all 42 recorded now (section 35b) and listed in LINES.txt; a kind with no clip still falls back to a point line, the walk-on to nothing",
    files.every((f) => recorded.includes(f) && listed.includes(f + "\t")) && /k == PlayKind\.WalkOn \? \(PlayKind\?\)null : k >= PlayKind\.Ace \? PlayKind\.Point : k/.test(cm), `${files.filter((f) => recorded.includes(f)).length} of 42 in the folder, ${recorded.length} clips in all`);
  check("(Unity source) the point's line from what happened; the crowd erupts on aces and blocks",
    /private PlayKind ResolvePoint\(\)/.test(cm) && /if \(kind == PlayKind\.Point\) \{ _resolvePointAt = Time\.frameCount; return; \}/.test(cm) && /m\.how != "Ace" && m\.how != "BlockStuff"/.test(au));
  const proof = path.join(PROOF, "B4", "b4-crowd-and-commentary.txt");
  const text = fs.existsSync(proof) ? fs.readFileSync(proof, "utf8") : "";
  check("the court's own proof (Unity batch, V19, the game's 48 clips)", /RESULT: PASS/.test(text), `${(text.match(/CHECK .*: PASS/g) ?? []).length} checks passed, ${path.relative(REPO, proof)}`);
}

console.log("\nB5. SKIP AND SETTINGS (the page's side)");
{
  const store = {};
  const cs = loadCourtSettings(store);
  const d = cs.readCourtSkips();
  check("nothing stored: both off (the full presentation)", d.skipToServe === false && d.skipReplays === false && cs.skipsPrefs(d) === "serve=0;replays=0", cs.skipsPrefs(d));
  cs.saveCourtSkips({ skipToServe: true, skipReplays: false });
  check("a choice is stored, read back, and sent as the court reads it", cs.skipsPrefs() === "serve=1;replays=0" && JSON.parse(store[cs.COURT_SKIPS_KEY]).skipToServe === true);
  store[cs.COURT_SKIPS_KEY] = "{broken";
  check("a broken store reads as both off", cs.skipsPrefs(cs.readCourtSkips()) === "serve=0;replays=0");
  const settings = FE("pages/settings.tsx"), court = FE("pages/court.tsx"), panel = FE("components/skip-settings.tsx");
  const html = fs.readFileSync(path.join(REPO, "artifacts", "beach-volleyball", "public", "unity-build", "index.html"), "utf8");
  check("(source) Settings has a Match presentation card: Skip to next serve, Skip replays", /<SkipSettings skips=\{skips\} onChange=\{chooseSkips\} \/>/.test(settings)
    && /label="Skip to next serve"/.test(panel) && /label="Skip replays"/.test(panel) && /saveCourtSkips\(k\)/.test(settings));
  check("(source) and in the match (the court's own settings), sent to the court at once and when it has loaded",
    /<SkipSettings skips=\{skips\} onChange=\{chooseSkips\} \/>/.test(court) && /function chooseSkips\(k: CourtSkips\) \{\s*setSkips\(k\);\s*saveCourtSkips\(k\);\s*sendSkips\(k\);/.test(court)
    && /sendCamera\(\);\s*sendSkips\(\);/.test(court) && /postMessage\(\{ type: "vbe-skips", prefs: skipsPrefs\(k\) \}/.test(court));
  check("(source) the court's page passes it to the presentation, only in the shape it expects",
    html.includes(`d.type !== "vbe-skips"`) && html.includes(`SendMessage("PointPresenter", "SetSkips", d.prefs)`) && html.includes("/^serve=[01];replays=[01]$/"));
  check("(Unity source) the presentation takes it (PointPresenter.SetSkips), and the walk-on and celebration honour it",
    /public void SetSkips\(string prefs\)/.test(U("Assets/Scripts/PointPresenter.cs")) && /if \(PointPresenter\.SkipToServe\) \{ Celebrated = true;/.test(U("Assets/Scripts/MatchMoments.cs")));
  const proof = path.join(PROOF, "B5", "b5-skip.txt");
  const text = fs.existsSync(proof) ? fs.readFileSync(proof, "utf8") : "";
  check("the court's own proof (Unity batch, V19, a whole match): skip to next serve, skip replays, as the page sends them", /RESULT: PASS/.test(text), `${(text.match(/CHECK .*: PASS/g) ?? []).length} checks passed, ${path.relative(REPO, proof)}`);
}

console.log("\n" + "=".repeat(72));
console.log(`  ${failures === 0 ? "PASS" : "FAIL"}: ${checks - failures}/${checks} checks`);
console.log("=".repeat(72));
process.exit(failures === 0 ? 0 : 1);
