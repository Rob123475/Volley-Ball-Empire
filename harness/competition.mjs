/**
 * 1.2 section 27 step 5 (28c, Rob 2 Dec; shape agreed 3 Dec, section 29): the Exhibition competition, on a copy of the
 * starter DB. Twelve teams, each plays the other eleven once, then the top two in a final; prize money win or lose
 * (the settings file's figures, by difficulty), the final's prizes, into the Store wallet; the cash back to the
 * starting balance at a new competition with bought items kept; a squad of two and a reserve; injuries for the
 * competition only; saved after every match; one person, two on one team, or two with a team each; the career untouched.
 *
 * The court's part is stood in for: each match a person plays is set up (POST /competition/play), read as the court
 * reads it (GET /unity/exhibition-state) and its result sent as the court sends it (POST /unity/exhibition-result).
 *
 * Usage: node harness/competition.mjs   (after the api-server's build)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { requireElectronBinary } from "./electron-binary.mjs";
import { forkServer, stopServer } from "./server-harness.mjs";
import { startCareer } from "./harness-club.mjs";

const REPO = path.join(import.meta.dirname, "..");
const SHIPPED = path.join(REPO, "lib", "db", "volleyball-empire.sqlite");
const SERVER = path.join(REPO, "artifacts", "api-server", "dist", "index.mjs");
const ELECTRON = requireElectronBinary(REPO);
const SETTINGS = JSON.parse(fs.readFileSync(path.join(REPO, "artifacts", "api-server", "src", "data", "store-settings.json"), "utf8"));
const C = SETTINGS.competition;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "vbe-comp-"));
const DB = path.join(WORK, "save.sqlite");
const PORT = 4961;
const BASE = `http://localhost:${PORT}/api`;

let failures = 0, checks = 0;
function check(label, cond, detail = "") {
  checks++;
  if (cond) console.log(`  PASS  ${label}${detail ? "  " + detail : ""}`);
  else { failures++; console.log(`  FAIL  ${label}${detail ? "  " + detail : ""}`); }
}
console.log("=".repeat(72));
console.log("  1.2 SECTION 27 STEP 5: THE EXHIBITION COMPETITION");
console.log("=".repeat(72));

fs.copyFileSync(SHIPPED, DB);
const out = fs.openSync(path.join(WORK, "server.log"), "w");
const child = forkServer({ server: SERVER, electron: ELECTRON, out,
  env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", DB_PATH: DB, PORT: String(PORT), NODE_ENV: "development", SESSION_SECRET: "comp", STARTER_DB_PATH: SHIPPED } });
let cookie = "";
async function call(method, p, body) {
  const r = await fetch(BASE + p, { method, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  let data; const t = await r.text(); try { data = JSON.parse(t); } catch { data = t; }
  return { status: r.status, data };
}
const sql = (q) => { const d = new DatabaseSync(DB, { readOnly: true }); try { return d.prepare(q).all(); } finally { d.close(); } };
const money = () => { const [t] = sql("SELECT COUNT(*) n, COALESCE(SUM(budget), 0) s FROM teams"); const [c] = sql("SELECT COUNT(*) n, COALESCE(SUM(budget), 0) s FROM career_saves"); return `teams ${t.n} ${t.s}; careers ${c.n} ${c.s}`; };
const pay = (d) => ({ win: Math.round(C.roundPay.win * C.difficultyFactor[d]), loss: Math.round(C.roundPay.loss * C.difficultyFactor[d]) });
const WIN = [{ home: 11, away: 7 }, { home: 11, away: 9 }], LOSE = [{ home: 7, away: 11 }, { home: 11, away: 9 }, { home: 8, away: 11 }];
const flip = (sets) => sets.map((x) => ({ home: x.away, away: x.home }));

/** Plays the next match waiting for a person: set up, read as the court reads it, the result sent; "win" is for person 1's team (or the only person's). */
async function playNext(win) {
  const p = await call("POST", "/competition/play", {});
  if (p.status !== 200) throw new Error("play: " + JSON.stringify(p.data));
  const st = (await call("GET", `/unity/exhibition-state?id=${p.data.exhibitionId}`)).data;
  const comp = (await call("GET", "/competition")).data.competition;
  const f = p.data.fixture === -1 ? comp.final : comp.fixtures[p.data.fixture];
  const persons = [f.home, f.away].filter((t) => comp.teams[t].person != null).sort((a, b) => comp.teams[a].person - comp.teams[b].person);
  const homeWins = (persons[0] === f.home) === win;
  const r = await call("POST", "/unity/exhibition-result", { exhibitionId: p.data.exhibitionId, sets: homeWins ? WIN : flip(WIN) });
  return { play: p.data, state: st, before: comp, fixture: f, result: r };
}

try {
  for (let i = 0; i < 360; i++) { try { if ((await fetch(`${BASE}/healthz`)).ok) break; } catch { /* booting */ } await new Promise((r) => setTimeout(r, 250)); }
  const prof = (await call("POST", "/profiles", { name: "Comp Proof" })).data;
  await call("POST", `/profiles/${prof.id}/select`);
  const club = (await call("GET", "/club-templates")).data.clubs.find((c) => c.name === "Sydney Riptide");
  await startCareer(call, { managerFaceId: 8, slotNumber: 1, managerName: "Comp Proof", managerNationality: "Australia", clubName: club.name, originalClubName: club.name,
    budget: club.startingBudget, difficulty: "established", primaryColor: "#1e3a8a", secondaryColor: "#f59e0b", crestShapeIndex: 0 });
  const careerBefore = money();

  console.log("\n  THE FIGURES");
  let g = (await call("GET", "/competition")).data;
  check("twelve teams, eleven rounds before the final, from the settings file", g.settings.teams === (C.teams ?? 12) && g.settings.teams === 12 && g.settings.rounds === 11, JSON.stringify({ teams: g.settings.teams, rounds: g.settings.rounds }));
  check("a round pays $400 a win and $40 a loss on Medium, x0.6 Easy, x1.6 Hard; champion $2,500, runner-up $750",
    g.settings.roundPay.medium.win === 400 && g.settings.roundPay.medium.loss === 40 && g.settings.roundPay.easy.win === 240 && g.settings.roundPay.easy.loss === 24 && g.settings.roundPay.hard.win === 640 && g.settings.roundPay.hard.loss === 64 && g.settings.champion === 2500 && g.settings.runnerUp === 750,
    JSON.stringify(g.settings.roundPay));
  check("no competition yet", g.competition === null);

  // something bought first, so the reset has a balance to put back and an item to keep
  await call("GET", "/store");
  const bought = await call("POST", "/store/buy", { itemId: "sun-hat" });
  check("(set-up) the Sun hat bought: $2,000 less $900", bought.status === 200 && bought.data.balance === SETTINGS.startingBalance - 900, JSON.stringify(bought.data.balance));

  const o = (await call("GET", "/exhibition/options")).data;
  const teamOf = (t, extra) => { const ps = t.players.slice(0, 2).map((id) => o.players.find((p) => p.id === id)); const spare = o.players.find((p) => !extra.has(p.id) && !o.teams.slice(0, 2).some((k) => k.players.includes(p.id))); extra.add(spare.id); ps.forEach((p) => extra.add(p.id));
    return { poolTeamId: t.id, name: t.name, primary: t.primary, secondary: t.secondary, squad: [...ps, spare].map((p) => ({ poolPlayerId: p.id, name: p.name })) }; };
  const usedIds = new Set();
  const myTeam = teamOf(o.teams[0], usedIds);
  const start = (body) => call("POST", "/competition/start", { difficulty: "medium", mode: "one", venue: "tour", timeOfDay: "mix", weather: "sunny", ...body });

  console.log("\n  STARTING ONE");
  let bad = await start({ teams: [{ ...myTeam, squad: myTeam.squad.slice(0, 2) }] });
  check("a squad of two is refused: two players and a reserve", bad.status === 400 && /reserve/.test(bad.data.error), bad.data.error);
  bad = await start({ mode: "each", teams: [myTeam] });
  check("two with a team each needs two teams", bad.status === 400, bad.data.error);
  let s = await start({ teams: [myTeam] });
  let c = s.data.competition;
  check("it starts: twelve teams, his one of them with his three", s.status === 200 && c.teams.length === 12 && c.teams.filter((t) => t.person === 0).length === 1 && c.teams.find((t) => t.person === 0).squad.map((p) => p.poolPlayerId).join() === myTeam.squad.map((p) => p.poolPlayerId).join(), `${c.teams.length} teams`);
  const pids = c.teams.flatMap((t) => t.squad.map((p) => p.poolPlayerId));
  check("every team has three different players, and no player is in two squads", c.teams.every((t) => t.squad.length === 3) && new Set(pids).size === pids.length, `${pids.length} players`);
  const pairs = new Set(c.fixtures.map((f) => [Math.min(f.home, f.away), Math.max(f.home, f.away)].join("-")));
  const perRound = Array.from({ length: 11 }, (_, r) => c.fixtures.filter((f) => f.round === r + 1));
  check("66 matches: every team meets every other once, in 11 rounds of 6, each team once a round",
    c.fixtures.length === 66 && pairs.size === 66 && perRound.every((r) => r.length === 6 && new Set(r.flatMap((f) => [f.home, f.away])).size === 12), `${c.fixtures.length} matches, ${pairs.size} pairs`);
  check("each round somewhere new ('tour') at a time of day in turn ('mix')", new Set(perRound.slice(0, 6).map((r) => r[0].venue)).size === 6 && perRound[0][0].timeOfDay === "morning" && perRound[1][0].timeOfDay === "midday", perRound.slice(0, 4).map((r) => `${r[0].venueLabel} ${r[0].timeOfDay}`).join(", "));
  let store = (await call("GET", "/store")).data;
  check("the cash went back to $2,000; the Sun hat is still his", store.balance === SETTINGS.startingBalance && store.owned.some((x) => x.itemId === "sun-hat") && c.balance === SETTINGS.startingBalance, `$${store.balance}; ${store.owned.map((x) => x.itemId).join(", ")}`);
  check("round 1, his match waiting", c.round === 1 && c.next.length === 1 && c.next[0].round === 1, JSON.stringify(c.next.map((n) => [n.home, n.away])));

  console.log("\n  THE ROUNDS");
  const me = c.teams.findIndex((t) => t.person === 0);
  // his squad: the reserve in for the second starter, from round 2
  let first = await playNext(true);
  const st = first.state;
  const mySide = first.fixture.home === me ? 0 : 2;
  check("the court gets his match as an Exhibition: he is seat 0 with the AI beside him, the other team all AI",
    st.exhibition === true && st.exhibitionSeats[mySide] === 0 && st.exhibitionSeats[mySide + 1] === -1 && st.exhibitionSeats[2 - mySide] === -1 && st.exhibitionSeats[3 - mySide] === -1, JSON.stringify(st.exhibitionSeats));
  check("at the round's venue and time", st.continent === first.fixture.venue && st.timeOfDay === first.fixture.timeOfDay, `${st.continent} ${st.timeOfDay}`);
  check("a Medium win pays $400 into the wallet", first.result.data.paid === 400 && first.result.data.won === true && first.result.data.balance === SETTINGS.startingBalance + 400, JSON.stringify(first.result.data));
  let again = await call("POST", "/unity/exhibition-result", { exhibitionId: first.play.exhibitionId, sets: WIN });
  check("sent twice, it pays nothing more", again.data.alreadyPaid === true && (await call("GET", "/store")).data.balance === SETTINGS.startingBalance + 400, JSON.stringify(again.data));
  c = (await call("GET", "/competition")).data.competition;
  check("round 1's other five matches worked out by the AI; round 2 begins", c.round === 2 && c.fixtures.filter((f) => f.round === 1).every((f) => f.sets && (f.by === "sim") === !f.person), c.fixtures.filter((f) => f.round === 1).map((f) => f.by).join(","));
  const saved = JSON.parse(sql("SELECT data FROM exhibition_competitions ORDER BY id DESC LIMIT 1")[0].data);
  check("saved after the match: the save already has round 1's six results", saved.round === 2 && saved.fixtures.filter((f) => f.round === 1 && f.sets).length === 6);
  const sq = await call("POST", "/competition/squad", { team: me, starters: [0, 2] });
  check("the reserve can start: his squad's starters set to the first and the reserve", sq.status === 200 && sq.data.competition.teams[me].starters.join() === "0,2");
  check("only his own team's squad", (await call("POST", "/competition/squad", { team: (me + 1) % 12, starters: [0, 2] })).status === 400);

  // a match left early: set up, never finished, set up again; the first one's late result is refused
  const left = (await call("POST", "/competition/play", {})).data;
  const second = await playNext(false);
  const stale = await call("POST", "/unity/exhibition-result", { exhibitionId: left.exhibitionId, sets: WIN });
  check("a match left early is played again; the left one's result is refused", left.fixture === second.play.fixture && stale.status === 409, `${stale.status} ${JSON.stringify(stale.data)}`);
  const sideOf = (fx, t) => (fx.home === t ? 0 : 1);
  const playedIds = second.state.players.slice(sideOf(second.fixture, me) * 2, sideOf(second.fixture, me) * 2 + 2).map((p) => p.id);
  const inj2 = c.injuries.filter((i) => i.team === me && i.outUntil >= 2).map((i) => i.poolPlayerId);
  check("round 2: the reserve played (unless hurt)", inj2.length > 0 || (playedIds.includes(myTeam.squad[2].poolPlayerId) && playedIds.includes(myTeam.squad[0].poolPlayerId)), playedIds.join(","));
  check("a Medium loss pays $40", second.result.data.paid === 40 && second.result.data.won === false && second.result.data.balance === SETTINGS.startingBalance + 440, JSON.stringify(second.result.data));

  for (let r = 3; r <= 11; r++) await playNext(true);
  c = (await call("GET", "/competition")).data.competition;
  check("after eleven rounds every team has played eleven, 66 results", c.table.every((t) => t.played === 11) && c.fixtures.every((f) => f.sets) && c.table.reduce((a, t) => a + t.won, 0) === 66, c.table.map((t) => `${c.teams[t.team].name.slice(0, 10)} ${t.won}-${t.lost}`).join(" | "));
  const winsMe = c.table.find((t) => t.team === me).won;
  check("his eleven: ten won, one lost; paid 10 x $400 + $40", winsMe === 10 && c.earnedTotal === 4040 && c.balance === SETTINGS.startingBalance + 4040, `$${c.earnedTotal}; wallet $${c.balance}`);
  const top2 = c.table.slice(0, 2).map((t) => t.team);
  check("the final: the table's top two", c.final && [c.final.home, c.final.away].sort().join() === [...top2].sort().join() && c.round === 12, c.final ? `${c.teams[c.final.home].name} v ${c.teams[c.final.away].name}` : "none");
  // injuries: never in a match while out
  const out = c.fixtures.filter((f) => f.sets).every((f) => true);
  const all = (await call("GET", "/competition")).data.competition;
  const rawc = JSON.parse(sql("SELECT data FROM exhibition_competitions ORDER BY id DESC LIMIT 1")[0].data);
  const outIn = (id, r) => rawc.injuries.some((i) => i.poolPlayerId === id && r > i.round && r <= i.outUntil);
  // an injured player plays only when her team has fewer than two fit (the least hurt then play)
  const clash = rawc.fixtures.filter((f) => f.played && [f.home, f.away].some((t, k) => f.played[k].some((id) => outIn(id, f.round)) && rawc.teams[t].squad.filter((p) => !outIn(p.poolPlayerId, f.round)).length >= 2));
  const short = rawc.fixtures.filter((f) => f.played && [f.home, f.away].some((t) => rawc.teams[t].squad.filter((p) => !outIn(p.poolPlayerId, f.round)).length < 2)).length;
  check("injuries happen (the career's odds) and nobody plays while out unless her team has fewer than two fit", out && rawc.injuries.length > 0 && clash.length === 0, `${rawc.injuries.length} injuries (${short} matches a team was short): ${rawc.injuries.slice(0, 4).map((i) => `${i.name} r${i.round} to r${i.outUntil}`).join("; ")}${clash.length ? " CLASH " + JSON.stringify(clash[0]) : ""}`);
  if (top2.includes(me)) {
    const fin = await playNext(true);
    c = (await call("GET", "/competition")).data.competition;
    check("he is in the final, plays it on the court and wins: champion, $2,500", fin.play.fixture === -1 && fin.result.data.paid === 2500 && c.champion === me && c.status === "done" && c.balance === SETTINGS.startingBalance + 4040 + 2500, `${JSON.stringify(fin.result.data)}; status ${c.status}`);
  } else {
    check("he is not in the final: it is worked out, and it pays him nothing", c.champion != null && c.status === "done" && c.final.by === "sim" && c.balance === SETTINGS.startingBalance + 4040, `${c.teams[c.champion].name} champion`);
  }
  check("nothing waits once it is over", (await call("POST", "/competition/play", {})).status === 404);

  console.log("\n  TWO PEOPLE");
  const hisTeam = teamOf(o.teams[1], usedIds);
  s = await start({ mode: "each", difficulty: "hard", teams: [myTeam, hisTeam] });
  if (s.status !== 200) throw new Error("start each: " + JSON.stringify(s.data));
  c = s.data.competition;
  store = (await call("GET", "/store")).data;
  check("a new competition: the cash back to $2,000, the Sun hat kept; the last one's done", store.balance === SETTINGS.startingBalance && store.owned.some((x) => x.itemId === "sun-hat") && sql("SELECT status FROM exhibition_competitions ORDER BY id").map((x) => x.status).join() === "done,running", `$${store.balance}`);
  check("a team each: both in the twelve, as person 1 and person 2", c.teams.filter((t) => t.person != null).map((t) => t.person).sort().join() === "0,1");
  const p1 = c.teams.findIndex((t) => t.person === 0), p2 = c.teams.findIndex((t) => t.person === 1);
  const meet = c.fixtures.find((f) => [f.home, f.away].sort().join() === [p1, p2].sort().join());
  let sawAlone2 = false, met = null;
  for (let r = 1; r <= meet.round; r++) {
    c = (await call("GET", "/competition")).data.competition;
    const waitingNow = c.next.length;
    if (r < meet.round && waitingNow !== 2) { check(`round ${r}: both people's matches wait`, false, `${waitingNow}`); break; }
    while ((await call("GET", "/competition")).data.competition.round === r) {
      const m = await playNext(r % 2 === 1);
      const persons = [m.fixture.home, m.fixture.away].filter((t) => m.before.teams[t].person != null);
      if (persons.length === 2) met = m;
      else if (m.before.teams[persons[0]].person === 1) {
        const side = m.fixture.home === persons[0] ? 0 : 2;
        sawAlone2 ||= m.state.exhibitionSeats[side] === 0 && m.state.exhibitionSeats.filter((x) => x >= 0).length === 1;
      }
    }
  }
  check("person 2 on his own against the AI takes seat 0 (all the pads are his)", sawAlone2);
  const ms = met?.state.exhibitionSeats ?? [];
  check(`round ${meet.round}: they meet, person 1 at seat 0 and person 2 at seat 1, each with the AI beside him`, met && ms.filter((x) => x === 0).length === 1 && ms.filter((x) => x === 1).length === 1 && ms.filter((x) => x === -1).length === 2
    && ms[met.fixture.home === p1 ? 0 : 2] === 0 && ms[met.fixture.home === p2 ? 0 : 2] === 1, JSON.stringify(ms));
  check("their match pays both teams, a Hard win and a Hard loss ($640 + $64)", met && met.result.data.paid === pay("hard").win + pay("hard").loss, JSON.stringify(met?.result.data));

  console.log("\n  TWO ON ONE TEAM");
  s = await start({ mode: "same", difficulty: "easy", teams: [myTeam] });
  const m = await playNext(true);
  const side = m.fixture.home === m.before.teams.findIndex((t) => t.person === 0) ? 0 : 2;
  check("both people on his team: seats 0 and 1 side by side", m.state.exhibitionSeats[side] === 0 && m.state.exhibitionSeats[side + 1] === 1, JSON.stringify(m.state.exhibitionSeats));
  check("an Easy win pays $240, once for the team", m.result.data.paid === 240, JSON.stringify(m.result.data));
  check("the competition before it was left (one running at a time)", sql("SELECT status FROM exhibition_competitions ORDER BY id").map((x) => x.status).join() === "done,left,running");

  console.log("\n  THE CAREER");
  check("no career's money changed", money() === careerBefore, money());
} catch (e) {
  failures++; console.log(`  FAIL  ${e.stack ?? e}`);
} finally {
  await stopServer(child);
}
console.log(`\n  ${checks - failures}/${checks} checks passed`);
console.log(failures === 0 ? "RESULT: PASS" : "RESULT: FAIL");
process.exit(failures === 0 ? 0 : 1);
