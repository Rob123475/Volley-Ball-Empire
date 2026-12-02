/**
 * 1.2 section 27 step 3: online with a mate, on one PC: two pages of the same browser, each a "house", joined by the
 * test line (a BroadcastChannel: "?net=local:<room>:<host|guest>", lib/online-net.ts) in place of Steam. Everything
 * else is the game's own: the online set-up page (hello, teams, ready, Start), the game set up on each house's server
 * call, the two courts (the built WebGL court in each page) playing in lockstep (Lockstep.cs), their lines carried by
 * the page (NetBridge.jslib -> window.vbeNet).
 *   1. both pages on the online set-up screen, connected, each with its pair; both ready; the host starts;
 *   2. both courts start the same online match (the seed, who serves first), the host Home, the friend Away;
 *   3. for a few minutes: every ten seconds of match time both courts log where they stand; the same step must
 *      show the same score in both, with no disagreement and the friend never taken for gone;
 *   4. the friend leaves (Leave match): the host's court hands his pair to the AI.
 * Nobody presses anything (both people's players stand where the aids put them; the serve goes by itself after
 * 12 s), so the match moves slowly; that is enough to prove the two stay together.
 * Steam's own line is not tested here (one PC cannot be two Steam accounts): that is the two-house test, Rob's yes.
 *
 * Usage: node scripts/webgl-proof/online-27-3.mjs <outDir> [--minutes 4] [--packaged <win-unpacked>]
 */
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(args[0] ?? "online-27-3");
const pk = args.indexOf("--packaged");
const mi = args.indexOf("--minutes");
const MINUTES = mi >= 0 ? Number(args[mi + 1]) : 4;
const g = await builtGame({ outDir, ports: { api: 4969, web: 4968, cdp: 9369 }, width: 1280, height: 720,
  chromeFlags: ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"],
  ...(pk >= 0 ? { packaged: args[pk + 1] } : {}) });
const { check } = g;
const host = { js: g.js, shot: g.shot, go: g.go, lines: g.lines, waitFor: g.waitFor };
const room = `p${Date.now() % 100000}`;
try {
  const guest = await g.openTab("console-guest.log");
  await host.go(`/exhibition/online?net=local:${room}:host`, 5000);
  await guest.go(`/exhibition/online?net=local:${room}:guest`, 5000);
  const connected = async (p) => p.js(`document.querySelector('[data-testid="online-connected"]')?.textContent ?? ""`);
  let hc = "", gc = "";
  for (let i = 0; i < 30 && !(hc && gc); i++) { hc = await connected(host); gc = await connected(guest); if (!(hc && gc)) await sleep(500); }
  check("both pages connected on the online set-up screen", !!hc && !!gc, `host: ${hc}; guest: ${gc}`);
  await sleep(1500);
  await guest.js(`document.querySelector('[data-testid="online-ready"]').click()`);
  await host.js(`document.querySelector('[data-testid="online-ready"]').click()`);
  await sleep(1500);
  await host.shot("27-3-host-set-up.png", "the host's online set-up screen, both ready");
  await guest.shot("27-3-guest-set-up.png", "the friend's online set-up screen");
  const canStart = await host.js(`!document.querySelector('[data-testid="online-start"]').disabled`);
  check("both ready: the host can start", canStart);
  const t0 = Date.now();
  await host.js(`document.querySelector('[data-testid="online-start"]').click()`);
  const hb = await host.waitFor(/\[Online\] the played match begins/, 240000, t0);
  const gb = await guest.waitFor(/\[Online\] the played match begins/, 240000, t0);
  check("both courts start the online match", !!hb && !!gb, `${hb?.text.slice(0, 140)} | ${gb?.text.slice(0, 140)}`);
  const seedOf = (l) => /seed (\d+), (Home|Away) serves first \(([^)]+)\)/.exec(l?.text ?? "")?.slice(1).join(" ");
  check("the same seed and the same first server in both", seedOf(hb) && seedOf(hb) === seedOf(gb), `${seedOf(hb)} | ${seedOf(gb)}`);
  check("the host plays Home, the friend Away", /this PC plays Home/.test(hb?.text ?? "") && /this PC plays Away/.test(gb?.text ?? ""));
  await sleep(20000);
  await host.shot("27-3-host-court.png", "the host's court, Home");
  await guest.shot("27-3-guest-court.png", "the friend's court, Away, from his own end");

  const steps = (p) => new Map(p.lines.filter((l) => /\[Online\] step \d+:/.test(l.text)).map((l) => { const m = /step (\d+): (\d+) checks agreed; (.*)$/.exec(l.text); return [Number(m[1]), { checks: Number(m[2]), where: m[3] }]; }));
  const until = Date.now() + MINUTES * 60000;
  while (Date.now() < until) await sleep(5000);
  const hs = steps(host), gs = steps(guest);
  const both = [...hs.keys()].filter((k) => gs.has(k)).sort((a, b) => a - b);
  const differ = both.filter((k) => hs.get(k).where !== gs.get(k).where);
  check(`${MINUTES} minutes: both courts at the same steps show the same score`, both.length >= 3 && differ.length === 0,
    `${both.length} steps in both (last ${both.at(-1)}: ${hs.get(both.at(-1))?.where}; host ${hs.get(both.at(-1))?.checks} checks agreed)${differ.length ? "; DIFFER at " + differ.slice(0, 3).join(", ") : ""}`);
  const bad = [...host.lines, ...guest.lines].filter((l) => /\[Online\] the two games disagree|stopped answering|left the match/.test(l.text));
  check("no disagreement, and neither taken for gone", bad.length === 0, bad.map((l) => l.text.slice(0, 120)).join(" | "));

  const tl = Date.now();
  await guest.go("/exhibition", 3000);   // the friend's page goes: his court and his line with it
  const gone = await host.waitFor(/\[Online\] .* (left the match|stopped answering)/, 60000, tl);
  check("the friend goes: within a minute the host's court hands his pair to the AI", !!gone, gone?.text.slice(0, 160));
  await sleep(4000);
  await host.shot("27-3-host-friend-gone.png", "the host's court after the friend has gone");
} catch (e) {
  check(`no error: ${e.message}`, false);
} finally {
  await g.close();
}
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
