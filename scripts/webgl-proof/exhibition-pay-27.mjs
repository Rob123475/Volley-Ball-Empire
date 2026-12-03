/**
 * 1.2 section 27 step 2 (2 Dec 2026): an Exhibition's pay, end to end in the WebGL court. On the built game or a
 * package's own server and pages (built-game.mjs; never the packaged app itself): an Exhibition with person 1 on the
 * home side, set up as the page sets one up, opened on the court in Auto (the AI plays all four, so no presses are
 * needed) and played to its end. The court reports the result (MatchReporter, POST /unity/exhibition-result), the
 * game pays the profile's Store wallet the settings file's figure for the difficulty and the result, once, and the
 * result box says what it paid. Picture: the result box.
 *
 * Usage: node scripts/webgl-proof/exhibition-pay-27.mjs <outDir> [--packaged <win-unpacked>] [--difficulty hard]
 */
import fs from "node:fs";
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(args[0] ?? "exhibition-pay-27");
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const difficulty = opt("--difficulty", "hard");
const packaged = opt("--packaged", null);
const REPO = path.join(import.meta.dirname, "..", "..");
const SETTINGS = JSON.parse(fs.readFileSync(path.join(REPO, "artifacts", "api-server", "src", "data", "store-settings.json"), "utf8"));
const g = await builtGame({ outDir, ports: { api: 4965, web: 4964, cdp: 9365 }, width: 1280, height: 720, ...(packaged ? { packaged } : {}) });
const { call, shot, go, check } = g;
try {
  const o = (await call("GET", "/exhibition/options")).data;
  const T = (t) => ({ poolTeamId: t.id, name: t.name, primary: t.primary, secondary: t.secondary,
    players: t.players.slice(0, 2).map((id) => ({ poolPlayerId: id, name: o.players.find((x) => x.id === id).name, wear: [] })) });
  const before = (await call("GET", "/store")).data.balance;
  const made = await call("POST", "/exhibition", { home: T(o.teams[0]), away: T(o.teams[1]), venue: "oceania", timeOfDay: "midday", weather: "sunny", difficulty, seats: [0, -1, -1, -1] });
  check("an Exhibition set up with person 1 on the home side", made.status === 200, `${made.status} ${JSON.stringify(made.data)}`);
  const from = Date.now();
  await go(`/exhibition/court?exhibitionId=${made.data.id}`, 1000);   // no played=1: Auto, the AI plays all four
  check("the match starts", !!(await g.waitFor(/match starts/, 300000, from)));
  const paidLine = await g.waitFor(/\[MatchReporter\] (exhibition paid|exhibition result sent; nothing paid)/, 1800000, from);
  check("the court reports the result when the match ends", !!paidLine, paidLine?.text?.slice(0, 200) ?? "no line in 30 minutes");
  const won = /Won:/.test(paidLine?.text ?? "");
  const pay = SETTINGS.exhibitionPay[difficulty][won ? "win" : "loss"];
  const after = (await call("GET", "/store")).data.balance;
  check(`the wallet up by the settings file's figure (${difficulty}, ${won ? "a win" : "a loss"}: $${pay})`, after === before + pay, `$${before} -> $${after}`);
  check("and the line says so", new RegExp(`\\$${pay}\\b`).test(paidLine?.text ?? ""), paidLine?.text?.split("\n")[0]);
  // 1.2 section 39b: the Exhibition profile in use saved itself after the match (its pay is its money)
  const prof = (await call("GET", "/exhibition/profiles")).data;
  const curP = prof?.profiles?.find((p) => p.id === prof.current);
  check("39b: the profile in use saved itself after the match", curP?.savedWhat === "a match" && !!curP?.savedAt, JSON.stringify(curP && { name: curP.name, balance: curP.balance, savedWhat: curP.savedWhat }));
  await sleep(4000);
  await shot("27-result-box-paid.png", "the result box, with what the game paid");
} catch (e) {
  g.fail(e);
} finally {
  await g.close();
}
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
