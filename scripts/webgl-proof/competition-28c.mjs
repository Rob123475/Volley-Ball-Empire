/**
 * 1.2 section 27 step 5 (28c): the Exhibition competition's pages, in pictures, on the built game (built-game.mjs:
 * the api-server on a copy of the starter DB, the built pages, a career). Also 28b's who-plays buttons on the
 * Exhibition set-up screen.
 *   1. the Exhibition set-up screen: the Competition button, and the who-plays buttons setting the seats;
 *   2. the competition's set-up: the three ways to play, the figures, the note that the cash goes back to $2,000;
 *   3. started: round 1, his match and Play; his squad; the table; the Store money;
 *   4. his match set up for the court (the court's address), its result sent as the court sends it, back to the page:
 *      round 2, the result in round 1, paid $400;
 *   5. the reserve in ("Rest her"); two people with a team each: both squads and both matches.
 * The court itself is not driven here (it is the same court as any Exhibition: unity-exhibition.mjs and the court proofs).
 *
 * Usage: node scripts/webgl-proof/competition-28c.mjs <outDir> [--packaged <win-unpacked>]
 */
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(args[0] ?? "competition-28c");
const pk = args.indexOf("--packaged");
const g = await builtGame({ outDir, ports: { api: 4967, web: 4966, cdp: 9367 }, width: 1600, height: 1100, ...(pk >= 0 ? { packaged: args[pk + 1] } : {}) });
const { call, js, shot, go, check } = g;
const text = (sel) => js(`document.querySelector('${sel}')?.textContent ?? null`);
const click = (sel) => js(`(() => { const b = document.querySelector('${sel}'); if (!b) return false; b.click(); return true; })()`);
try {
  await go("/exhibition", 5000);
  check("the Exhibition set-up screen has the Competition button", await js(`!!document.querySelector('[data-testid="exhibition-competition"]')`));
  await click('[data-testid="who-same"]');
  await sleep(600);
  const seatsSame = await js(`JSON.stringify([...document.querySelectorAll('select[aria-label="Who plays her"]')].map(s => s.value))`);
  check("28b: 'Two of us, same team' sets person 1 and person 2 on Home", seatsSame === JSON.stringify(["0", "1", "-1", "-1"]), seatsSame);
  await click('[data-testid="who-each"]');
  await sleep(600);
  const seatsEach = await js(`JSON.stringify([...document.querySelectorAll('select[aria-label="Who plays her"]')].map(s => s.value))`);
  check("28b: 'Two of us, a team each' sets person 1 on Home and person 2 on Away", seatsEach === JSON.stringify(["0", "-1", "1", "-1"]), seatsEach);
  await js(`document.querySelector('[data-testid="exhibition-who-plays"]').scrollIntoView({ block: "center" })`);
  await shot("28b-who-plays.png", "the Exhibition set-up screen: who plays, one click each");

  await go("/exhibition/competition", 4000);
  check("the competition's set-up: the three ways to play", await js(`["one","same","each"].every(k => !!document.querySelector('[data-testid="comp-mode-' + k + '"]'))`));
  const note = await text('[data-testid="comp-reset-note"]');
  check("it says the Store money goes back to $2,000 and what was bought stays", /\$2,000/.test(note ?? "") && /stays yours/.test(note ?? ""), note);
  await shot("28c-set-up.png", "a new competition: who plays, the figures, the team");
  await click('[data-testid="comp-start"]');
  await sleep(2500);
  const stage = await text('[data-testid="comp-stage"]');
  check("started: round 1 of 11", /Round 1 of 11/.test(stage ?? ""), stage);
  const rows = await js(`document.querySelectorAll('[data-testid="comp-table"] tbody tr').length`);
  check("the table has twelve teams", rows === 12, `${rows}`);
  check("his match waits with Play, and his squad of three shows", await js(`!!document.querySelector('[data-testid^="comp-play-"]') && document.querySelectorAll('[data-testid="comp-squad-0"] [data-testid^="comp-rest-"]').length === 2`));
  const bal = await text('[data-testid="comp-balance"]');
  check("the Store money shows $2,000", /\$2,000/.test(bal ?? ""), bal);
  await shot("28c-round-1.png", "round 1: his match, his squad, the table");

  // Play: the page goes to the court with the game's id; the court's result stood in for
  const before = await js(`location.pathname`);
  await click('[data-testid^="comp-play-"]');
  await sleep(1500);
  const where = await js(`location.pathname + location.search`);
  check("Play goes to the court with the game, as a played Exhibition from the competition", /^\/exhibition\/court\?exhibitionId=[0-9a-f-]+&played=1&comp=1$/.test(where), `${before} -> ${where}`);
  const id = new URLSearchParams(where.split("?")[1]).get("exhibitionId");
  const st = await call("GET", `/unity/exhibition-state?id=${id}`);
  const comp = (await call("GET", "/competition")).data.competition;
  const f = comp.next[0];
  const meHome = comp.teams[f.home].person === 0;
  const r = await call("POST", "/unity/exhibition-result", { exhibitionId: id, sets: meHome ? [{ home: 11, away: 6 }, { home: 11, away: 8 }] : [{ home: 6, away: 11 }, { home: 8, away: 11 }] });
  check("the court's game is his match; its result pays $400 (a Medium win) with the court's line", st.status === 200 && r.data.paid === 400 && /Round 1 won: \$400 into your Store money \(\$2,400 now\)/.test(r.data.line ?? ""), r.data.line);
  await go("/exhibition/competition", 3000);
  const stage2 = await text('[data-testid="comp-stage"]');
  check("back on the page: round 2, $2,400, round 1's results in", /Round 2 of 11/.test(stage2 ?? "") && /\$2,400/.test((await text('[data-testid="comp-balance"]')) ?? "") && /Paid so far: \$400/.test((await text('[data-testid="comp-earned"]')) ?? ""), stage2);
  await click('[data-testid="comp-rest-0-1"]');
  await sleep(1500);
  const squad = await text('[data-testid="comp-squad-0"]');
  check("'Rest her': the reserve starts", (squad?.match(/Starts/g) ?? []).length === 2 && /Reserve/.test(squad ?? ""), squad?.slice(0, 160));
  await shot("28c-round-2.png", "round 2: round 1's results, $400 paid, the reserve in");

  // two people, a team each
  await click('[data-testid="comp-new"]');
  await sleep(1500);
  await click('[data-testid="comp-mode-each"]');
  await sleep(800);
  check("a team each: two teams to set up", await js(`!!document.querySelector('[data-testid="comp-team-Person 1\\'s team"]') && !!document.querySelector('[data-testid="comp-team-Person 2\\'s team"]')`));
  await shot("28c-set-up-two.png", "two people, a team each");
  await click('[data-testid="comp-start"]');
  await sleep(2500);
  const two = await js(`({ squads: document.querySelectorAll('[data-testid^="comp-squad-"]').length, plays: document.querySelectorAll('[data-testid^="comp-play-"]').length })`);
  check("both people's squads, and both their matches in round 1 (or their one match if they meet)", two.squads === 2 && two.plays >= 1, JSON.stringify(two));
  await shot("28c-two-round-1.png", "two people: both squads and round 1's matches");
} catch (e) {
  check(`no error: ${e.message}`, false);
} finally {
  await g.close();
}
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
