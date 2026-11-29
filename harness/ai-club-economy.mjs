/**
 * Rob's rule (23 Sep): every AI club keeps books, on the same rules as the
 * gamer's club — and the broke-club rule fires for them too.
 *
 *   "Every AI club gets the same finances as the gamer's club: a balance,
 *    wages paid each season under the same 6m/1s/2s contracts, the same running
 *    costs, and the same prize money and sponsor income from their real World
 *    Tour results. No shortcuts and no separate 'AI economy' — one set of rules
 *    for every club. Then the broke-club rule must actually fire for them: 5
 *    consecutive loss-making seasons → the AI club is sold."
 *
 * ── What this walks ─────────────────────────────────────────────────────────
 * One career, thirty seasons, every match played. The player's own club is kept
 * solvent by a grant so the run is not ended by its own sale — this suite is
 * about the other sixty, and harness/economy.mjs and harness/job-market.mjs are
 * about the player's.
 *
 * It prints the table the brief asks for: every club's balance at every season
 * boundary, in thousands, with the season it was sold in marked. Then it checks
 * what the table is supposed to show.
 *
 * ── What it asserts ─────────────────────────────────────────────────────────
 *   books      all sixty clubs open with a balance, a pair under contract, and
 *              contracts on the three lengths and no others
 *   one rule   an AI club's weekly outgoings are what the shared functions say
 *              they are, to the dollar, and its prize money comes from the same
 *              purse table and the same tier gate as the player's
 *   movement   the clubs do not all end where they started: a run produces
 *              clubs that made money and clubs that lost it
 *   the rule   at least one AI club is sold for five loss-making seasons in a
 *              row, and it is a club whose chain of openings really does fall
 *              five times
 *   the sale   the sale price clears every debt: each sold club reopens on the
 *              standard balance, never below $0 (Rob, 5 Oct, Q-8)
 *   the world  the club that is sold changes hands rather than vanishing, its
 *              place in its continent's league is taken by a club of that same
 *              continent, and every continent still has its six — which is what
 *              the regional season's thirty fixtures are built on
 */
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { DatabaseSync } from "node:sqlite";
import { requireElectronBinary } from "./electron-binary.mjs";
import { forkServer, stopServer } from "./server-harness.mjs";
import { healAllSquads, keepSideFielded, renewExpiringContracts, keepClubSolvent, startCareer, addStandInStaff, turnDownBids, signWhenShort } from "./harness-club.mjs";
// Overnight 1 Oct, N-41: Rob's money numbers, read from the one config file (Node strips the types).
import { MONEY, managerSalaryFor } from "../lib/db/src/schema/money.ts";

const REPO = path.join(import.meta.dirname, "..");
const SHIPPED = path.join(REPO, "lib", "db", "volleyball-empire.sqlite");
const SERVER = path.join(REPO, "artifacts", "api-server", "dist", "index.mjs");
const ELECTRON = requireElectronBinary(REPO);
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "vbe-ai-economy-"));
const PORT = 4539;
const SEASONS = Number(process.env.AI_ECONOMY_SEASONS ?? 30);

// READ, not restated: the rules this suite is checking are the server's.
const src = (p) => fs.readFileSync(path.join(REPO, p), "utf8");
const FINANCES_SRC = src("artifacts/api-server/src/utils/clubFinances.ts");
const COSTS_SRC = src("artifacts/api-server/src/utils/runningCosts.ts");
const BOARD_SRC = src("artifacts/api-server/src/utils/board-confidence.ts");
// The underscores are in the NUMBERS, not in the names: 5_000 is five thousand
// and RUNNING_COST_BASE is a name. Stripping them from the whole file turned
// the name into RUNNINGCOSTBASE and the read into NaN.
const num = (re, from) => Number(String(re.exec(from)?.[1] ?? "").replace(/_/g, ""));
const TO_SALE = num(/LOSS_MAKING_SEASONS_TO_SALE = ([\d_]+)/, BOARD_SRC);
const BASE_COST = num(/RUNNING_COST_BASE = ([\d_]+)/, COSTS_SRC);
const PER_PLAYER = num(/RUNNING_COST_PER_PLAYER = ([\d_]+)/, COSTS_SRC);
const PER_REP = num(/SPONSOR_INCOME_PER_REPUTATION = ([\d_]+)/, FINANCES_SRC);
const WEEKS_PER_MONTH = 52 / 12;

let failures = 0, checks = 0;
function check(label, cond, detail = "") {
  checks++;
  if (cond) console.log(`  PASS  ${label}${detail ? "  " + detail : ""}`);
  else { failures++; console.log(`  FAIL  ${label}${detail ? "  " + detail : ""}`); }
}
const money = (n) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n)).toLocaleString();
const k = (n) => Math.round(Number(n) / 1000);

console.log("=".repeat(78));
console.log(`  EVERY CLUB KEEPS BOOKS — ${SEASONS} SEASONS OF THE WHOLE WORLD`);
console.log("=".repeat(78));

const dbFile = path.join(WORK, "world.sqlite");
fs.copyFileSync(SHIPPED, dbFile);
const boot = (starter) => forkServer({
  server: SERVER, electron: ELECTRON, out: fs.openSync(path.join(WORK, starter ? "server-2.log" : "server.log"), "w"),
  env: {
    ...process.env, ELECTRON_RUN_AS_NODE: "1", DB_PATH: dbFile, PORT: String(PORT),
    NODE_ENV: "development", SESSION_SECRET: "ai-club-economy", ...(starter ? { STARTER_DB_PATH: starter } : {}),
  },
});
let child = boot(null);

const BASE = `http://localhost:${PORT}/api`;
let cookie = "";
const api = async (method, p, body) => {
  const res = await fetch(BASE + p, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const sc = res.headers.get("set-cookie");
  if (sc) cookie = sc.split(";")[0];
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
};
const read = (q, ...a) => {
  const d = new DatabaseSync(dbFile, { readOnly: true });
  const r = d.prepare(q).all(...a);
  d.close();
  return r;
};

try {
  const dl = Date.now() + 40000;
  for (;;) {
    if (Date.now() > dl) throw new Error("server never came up");
    try { await fetch(`${BASE}/healthz`); break; } catch { await new Promise((r) => setTimeout(r, 250)); }
  }

  const prof = await api("POST", "/profiles", { name: "AiEconomy" });
  await api("POST", `/profiles/${prof.data.id}/select`);
  const career = await startCareer(api, { managerFaceId: 8,
    slotNumber: 1, managerName: "AiEconomy", managerNationality: "Australia",
    clubName: "AiEconomy FC", originalClubName: "AiEconomy FC",
    budget: "500000", difficulty: "established",
    primaryColor: "#0a0", secondaryColor: "#00a", crestShapeIndex: 0,
    season: "Season 1", locationId: 1,
  });
  check("a career was created", career.status === 200, `HTTP ${career.status}`);
  const careerSaveId = career.data?.id;
  const teamId = career.data?.teamId;

  // ── 1. Every club in the world has books ──────────────────────────────────
  console.log("\n1. SIXTY CLUBS, SIXTY SETS OF BOOKS");
  const clubs = read(`SELECT COUNT(*) AS n FROM continental_pool_teams`)[0].n;
  const withBalance = read(
    `SELECT COUNT(*) AS n FROM career_pool_team_state WHERE career_save_id = ? AND balance > 0`,
    careerSaveId)[0].n;
  check("every club of this world opened a balance", withBalance === clubs,
    `${withBalance} of ${clubs}`);

  // Update 1, item 4b: from Day 1 the AI clubs' players are career seniors (the draft); each is on a contract.
  const aiSeniorRows = read(
    `SELECT s.contract_end_date AS e FROM career_player_state s JOIN players p ON p.id = s.player_id
      WHERE s.career_save_id = ? AND s.pool_team_id IS NOT NULL AND s.team_id IS NULL AND s.is_retired = 0 AND (p.player_type = 'senior' OR s.is_promoted = 1)`,
    careerSaveId);
  const contracted = aiSeniorRows.filter((r) => r.e != null).length;
  check("and every one of their players is under contract", aiSeniorRows.length >= 120 && contracted === aiSeniorRows.length,
    `${contracted} of ${aiSeniorRows.length}`);

  const lengths = read(
    `SELECT length AS l, COUNT(*) AS n FROM pool_player_contracts
      WHERE career_save_id = ? GROUP BY length ORDER BY length`, careerSaveId);
  // Rob, 24 Oct: an AI club signs players on 1 or 2 seasons only (no 6 months).
  const allowed = new Set(["1s", "2s"]);
  check("on an AI club's two lengths (1 or 2 seasons), and no others",
    lengths.length > 0 && lengths.every((r) => allowed.has(r.l)),
    lengths.map((r) => `${r.l} x${r.n}`).join(", "));

  const salaries = read(
    `SELECT MIN(salary) AS lo, MAX(salary) AS hi FROM pool_player_contracts WHERE career_save_id = ?`,
    careerSaveId)[0];
  check("paid a monthly salary drawn from the shipped players' own price curve",
    Number(salaries.lo) > 0 && Number(salaries.hi) >= Number(salaries.lo),
    `${money(salaries.lo)} to ${money(salaries.hi)} a month`);

  const opened = read(
    `SELECT COUNT(*) AS n FROM pool_club_seasons WHERE career_save_id = ?`, careerSaveId)[0].n;
  check("and season one is open for all of them, on what they carry into it",
    opened === clubs, `${opened} of ${clubs}`);

  // ── 2. One set of rules ───────────────────────────────────────────────────
  //
  // Not "an AI club is charged something" but "an AI club is charged what the
  // shared functions say, to the dollar". Measured on a club with no World Tour
  // place, whose week is the ground, its squad and no tour.
  console.log("\n2. THE SAME RULES, TO THE DOLLAR");
  // Overnight 30 Sep, C15: an AI club also keeps an academy, filled and billed
  // in the same weekly block (utils/youthLoans.ts), and its youths may go on
  // loan that very week. So every candidate is read before the week, and the
  // club measured is one with no loan on either side: its week is the ground,
  // its squad, its academy's wages (utils/academy.ts) and no tour.
  const candidates = read(
    `SELECT s.pool_team_id AS id, s.balance AS b, s.sponsor_reputation AS rep
       FROM career_pool_team_state s
      WHERE s.career_save_id = ? AND s.pool_team_id NOT IN (
        SELECT pool_team_id FROM world_tour_qualifications WHERE career_save_id = ?)
      ORDER BY s.pool_team_id`, careerSaveId, careerSaveId);
  const ACADEMY_WAGE = { Low: 50, Average: 75, High: 100, Elite: 150, Generational: 250 };

  // One salary week, and nothing else: advanced far enough for the weekly
  // block to run once, with no match played by that club in between.
  let weeks = 0;
  for (let i = 0; i < 8 && weeks === 0; i++) {
    await api("POST", "/calendar/advance", {});
    const moved0 = Number(candidates[0].b) - Number(read(
      `SELECT balance AS b FROM career_pool_team_state WHERE career_save_id = ? AND pool_team_id = ?`, careerSaveId, candidates[0].id)[0].b);
    if (Math.round(moved0) === 0) continue;
    weeks++;
    const onLoan = new Set(read(`SELECT owner_pool_team_id AS o, borrower_pool_team_id AS b FROM youth_loans WHERE career_save_id = ? AND status = 'active'`, careerSaveId)
      .flatMap((l) => [l.o, l.b]));
    // Update 1, overnight part 1a: the AI clubs take staff on Day 8, after that day's weekly charge, and
    // pay each one's signing fee (one month's salary) then. Night 2: with Rob's portraits every club has
    // staff, so the club measured is the first not in a loan, and its signing fees are part of its week.
    const before = candidates.find((c) => !onLoan.has(c.id));
    const signingFees = read(`SELECT COALESCE(SUM(salary), 0) AS t FROM career_staff_state WHERE career_save_id = ? AND pool_team_id = ?`, careerSaveId, before.id)[0].t;
    const after = read(`SELECT balance AS b FROM career_pool_team_state WHERE career_save_id = ? AND pool_team_id = ?`, careerSaveId, before.id)[0];
    const moved = Number(before.b) - Number(after.b);
    // U-6 (feat-ai-buyable): its squad is its pool contracts still live plus the
    // career seniors it holds (utils/aiSquads.ts); both are on its wage bill.
    const poolWages = read(
      `SELECT COALESCE(SUM(salary), 0) AS total, COUNT(*) AS n FROM pool_player_contracts
        WHERE career_save_id = ? AND pool_team_id = ? AND status = 'active'`,
      careerSaveId, before.id)[0];
    const seniorWages = read(
      `SELECT COALESCE(SUM(s.salary), 0) AS total, COUNT(*) AS n FROM career_player_state s JOIN players p ON p.id = s.player_id
        WHERE s.career_save_id = ? AND s.pool_team_id = ? AND s.team_id IS NULL AND s.is_retired = 0 AND (p.player_type = 'senior' OR s.is_promoted = 1)`,
      careerSaveId, before.id)[0];
    const wages = { total: Number(poolWages.total) + Number(seniorWages.total), n: Number(poolWages.n) + Number(seniorWages.n) };
    const academy = read(
      `SELECT p.potential FROM career_player_state s JOIN players p ON p.id = s.player_id
        WHERE s.career_save_id = ? AND s.pool_team_id = ? AND p.player_type = 'youth' AND s.is_promoted = 0`, careerSaveId, before.id);
    const academyWeek = academy.reduce((t, y) => t + (ACADEMY_WAGE[y.potential] ?? 75), 0);
    // N-41: its AI manager's salary, a week, and the flat sponsor sum every club earns.
    const managerWeek = Math.round(managerSalaryFor(`pool:${careerSaveId}:${before.id}`) / WEEKS_PER_MONTH);
    const expectedWeek =
      Math.round(Number(wages.total) / WEEKS_PER_MONTH)
      + BASE_COST + PER_PLAYER * Number(wages.n)
      + academyWeek
      + managerWeek
      - Math.round(Number(before.rep ?? 50) * PER_REP)
      - MONEY.sponsorWeeklyBonus
      + Number(signingFees);
    check("a club with no World Tour place pays the ground, its squad, its academy, its manager and its staff's signing fees, earns its sponsors and the flat sum, and pays no tour",
      Math.round(moved) === Math.round(expectedWeek) && academy.length > 0,
      `club ${before.id}: moved ${money(moved)}, the rules say ${money(expectedWeek)} (academy of ${academy.length}: ${money(academyWeek)}; manager ${money(managerWeek)}; signing fees ${money(Number(signingFees))}; sponsors' flat ${money(MONEY.sponsorWeeklyBonus)})`);
  }
  check("the week was charged at all", weeks === 1, `${weeks} week(s) seen`);
  check("the harness read the real numbers out of the server",
    [TO_SALE, BASE_COST, PER_PLAYER, PER_REP].every((n) => Number.isFinite(n) && n > 0),
    `sale after ${TO_SALE}, base ${money(BASE_COST)}, per player ${money(PER_PLAYER)}, ` +
      `${money(PER_REP)} a week per point of reputation`);

  // Update 1, 15 Oct: the world the sponsor bonus was worked out for (day 2, part 1) has Rob's 90
  // staff portraits. Until they are installed, 90 stand in for them (harness-club.mjs), given to this
  // world after the week above (which measures a club with no staff) the way an existing save gets
  // new staff: a reboot on a starter DB that has them (ensureReferenceData, Pass 3b). The AI clubs then
  // fill their gaps from them day by day (fillAiStaffTx). Nothing is added once the portraits are in.
  {
    const starter = path.join(WORK, "starter-with-stand-ins.sqlite");
    fs.copyFileSync(SHIPPED, starter);
    const standIns = addStandInStaff(starter);
    if (standIns > 0) {
      await stopServer(child);
      child = boot(starter);
      for (const dl = Date.now() + 40000; ;) {
        if (Date.now() > dl) throw new Error("server never came back up");
        try { await fetch(`${BASE}/healthz`); break; } catch { await new Promise((r) => setTimeout(r, 250)); }
      }
      await api("POST", `/profiles/${prof.data.id}/select`);
      const given = read(`SELECT COUNT(*) n FROM career_staff_state WHERE career_save_id = ? AND staff_id IN (SELECT id FROM staff WHERE name LIKE '%(stand-in %')`, careerSaveId)[0].n;
      console.log(`  (stand-in staff for the portraits not yet installed, given to this world on a reboot: ${given} of ${standIns})`);
    }
  }

  // ── 3. Thirty seasons of the whole world ──────────────────────────────────
  console.log(`\n3. ${SEASONS} SEASONS`);
  const balances = new Map();   // poolTeamId -> [balance per season]
  const names = new Map(read(`SELECT id, team_name AS n FROM continental_pool_teams`).map((r) => [r.id, r.n]));
  const soldIn = new Map();     // poolTeamId -> [season numbers]
  const sales = [];
  const leagueSizes = [];
  let seasons = 0, stopped = "";
  // The player's own club is not this suite's subject: its sale is L-02e's
  // (harness/job-market.mjs). Five loss-making seasons in a row would sell it
  // and end the world's run early, which happened about 1 run in 6 (29 Sep).
  // So its balance never ends a day below where its season began.
  //
  // Merge brief 6 Oct: nor is his board. With try's job market joined in, a
  // second failed season running gets him sacked, and he takes another club
  // (an AI club, which then leaves its league): the full run at adbd5de did
  // exactly that in season 11, and the club he was moved to, never kept
  // solvent here, was sold in season 16. His job is ai-job-market's subject,
  // so after every season's turn his board's verdict on the season just
  // ended is planted as "met": two failed seasons running never happen. And
  // the club kept solvent is always the one he has now.
  const myTeam = () => read(`SELECT team_id AS t FROM career_saves WHERE id = ?`, careerSaveId)[0]?.t ?? teamId;
  const budgetOf = () => Number(read(`SELECT budget AS b FROM teams WHERE id = ?`, myTeam())[0].b);
  const boardNeverSacks = () => {
    const d = new DatabaseSync(dbFile);
    try { d.prepare(`UPDATE board_seasons SET grade = 'met' WHERE career_save_id = ? AND grade = 'failed'`).run(careerSaveId); } finally { d.close(); }
  };
  const moves = [];
  const shortSignings = [];
  let seasonStart = budgetOf();
  // Update 1, 15 Oct: which clubs held a league place going into each boundary,
  // so a sale's league place is only looked for when the club had one.
  const leagueNow = () => new Set(read(`SELECT pool_team_id AS id FROM career_pool_team_state WHERE career_save_id = ? AND is_active_in_league = 1`, careerSaveId).map((x) => x.id));
  let inLeagueBefore = leagueNow();

  for (let i = 0; i < 20000 && seasons < SEASONS; i++) {
    healAllSquads(dbFile);
    // 1.1.3 (25 Oct): the manager keeps his squad. An unanswered AI bid takes a player, and since item 4 (AI clubs hold a
    // cheap third) they bid for his seniors about once a season; three gone left him unable to field a side, sacked.
    turnDownBids(dbFile);
    keepClubSolvent(dbFile, myTeam());
    {
      const now = budgetOf();
      if (now < seasonStart) keepClubSolvent(dbFile, myTeam(), seasonStart - now + 1, Number.MAX_SAFE_INTEGER);
    }
    await keepSideFielded(api);
    await renewExpiringContracts(api);
    {
      // Rob, 29 Nov: a club left with fewer than two who can play signs a free agent (see signWhenShort).
      const short = await signWhenShort(api, dbFile, careerSaveId, myTeam());
      if (short.signed.length || short.refused) shortSignings.push(`season ${seasons + 1}: ${short.signed.length ? `signed ${short.signed.join(", ")}` : ""}${short.refused ? ` (refused: ${short.refused})` : ""}`);
    }
    const r = await api("POST", "/calendar/advance", {});
    if (r.status >= 400) { stopped = `advance HTTP ${r.status}`; break; }
    if (r.data?.blocked === "pending_match") {
      await api("POST", `/matches/${r.data.pendingMatchId}/simulate`, {});
      await api("POST", "/calendar/skip-match", {});
      continue;
    }
    const mid = r.data?.matchDay?.matchId;
    if (mid) { await api("POST", `/matches/${mid}/simulate`, {}); await api("POST", "/calendar/dismiss-match", {}); }
    if (!r.data?.seasonRollover || r.data.seasonRollover.kind === "none") continue;

    seasons++;
    boardNeverSacks();
    if (r.data.jobMove) moves.push(`season ${seasons}: ${r.data.jobMove.from} -> ${r.data.jobMove.to}`);
    seasonStart = budgetOf();
    for (const row of read(
      `SELECT pool_team_id AS id, balance AS b FROM career_pool_team_state WHERE career_save_id = ?`,
      careerSaveId)) {
      const list = balances.get(row.id) ?? [];
      list.push(Number(row.b));
      balances.set(row.id, list);
    }
    for (const s of r.data.seasonRollover.poolSales ?? []) {
      // Whether the club that took the place is in the league NOW, at the
      // boundary that gave it - not at the end of the run, where it may have
      // been relegated on the sand five seasons later like any other club.
      const tookIt = s.replacementPoolTeamId == null ? null : read(
        `SELECT is_active_in_league AS l FROM career_pool_team_state
          WHERE career_save_id = ? AND pool_team_id = ?`,
        careerSaveId, s.replacementPoolTeamId)[0]?.l === 1;
      sales.push({ ...s, season: seasons, tookItsPlace: tookIt, heldPlace: inLeagueBefore.has(s.poolTeamId) });
      const list = soldIn.get(s.poolTeamId) ?? [];
      list.push(seasons);
      soldIn.set(s.poolTeamId, list);
    }
    leagueSizes.push(read(
      `SELECT t.continent AS c, COUNT(*) AS n FROM career_pool_team_state s
         JOIN continental_pool_teams t ON t.id = s.pool_team_id
        WHERE s.career_save_id = ? AND s.is_active_in_league = 1 GROUP BY t.continent`,
      careerSaveId).map((x) => `${x.c}:${x.n}`).join(" "));
    inLeagueBefore = leagueNow();
    if (r.data.clubSold) { stopped = "the player's own club was sold"; break; }
  }
  check(`the world played ${SEASONS} seasons`, seasons === SEASONS,
    stopped || `${seasons} season(s)`);
  check("(set-up) the player's manager stayed at his club (his job is ai-job-market's subject)", moves.length === 0,
    moves.length ? moves.join(" · ") : `at ${read(`SELECT name AS n FROM teams WHERE id = ?`, myTeam())[0]?.n} all ${seasons} seasons`);
  console.log(`  (set-up) free agents signed when fewer than two could play: ${shortSignings.length ? shortSignings.join(" · ") : "none needed"}`);

  // ── The table ─────────────────────────────────────────────────────────────
  console.log(`\n  EVERY CLUB'S BALANCE, PER SEASON, IN THOUSANDS ($k) — * = sold that season`);
  console.log(`  ${"club".padEnd(28)}${Array.from({ length: seasons }, (_, i) => String(i + 1).padStart(6)).join("")}`);
  const ordered = [...balances.keys()].sort((a, b) =>
    (balances.get(b).at(-1) ?? 0) - (balances.get(a).at(-1) ?? 0));
  for (const id of ordered) {
    const cells = balances.get(id).map((b, idx) =>
      (String(k(b)) + (soldIn.get(id)?.includes(idx + 1) ? "*" : "")).padStart(6)).join("");
    console.log(`  ${String(names.get(id) ?? id).slice(0, 27).padEnd(28)}${cells}`);
  }

  // ── 4. The clubs are not all the same club ────────────────────────────────
  console.log("\n4. MONEY MEANS SOMETHING FOR THEM TOO");
  const finals = ordered.map((id) => balances.get(id).at(-1) ?? 0);
  const richest = Math.max(...finals), poorest = Math.min(...finals);
  check("a run separates the clubs that made money from the ones that lost it",
    richest > poorest * 1.5 || poorest < 0,
    `richest ${money(richest)}, poorest ${money(poorest)}`);

  // ── 5. The rule fires ─────────────────────────────────────────────────────
  console.log(`\n5. ${TO_SALE} LOSS-MAKING SEASONS SELLS AN AI CLUB TOO`);
  // Overnight 1 Oct, N-41: under Rob's 1 Oct money numbers no AI club makes five
  // losing seasons in a row, so none is sold; Rob decides from the table
  // ("don't tune it yourself beyond his numbers"). Reported, not asserted, until
  // he does; the sale's own checks below still run whenever a club is sold.
  // Set RULE_IS_ASSERTED to true to assert it again.
  // Afternoon 2 Oct: Rob picked +$10,000 a week (Q-2); under it AI clubs are
  // sold again (24 over 30 seasons), so the rule is asserted again.
  const RULE_IS_ASSERTED = true;
  (RULE_IS_ASSERTED ? check : (label, cond, detail) =>
    console.log(`  ${cond ? "HOLDS" : "RULE NOT MET (Rob decides, N-41)"}  ${label}  ${detail}`))(
    "at least one AI club was sold for its books", sales.length > 0,
    `${sales.length} sale(s): ` +
      (sales.slice(0, 6).map((s) => `${s.name} S${s.season} on ${money(s.balance)}`).join(" · ") || "none"));

  if (sales.length > 0) {
    const first = sales[0];
    const chain = read(
      `SELECT season_year AS y, season_start_balance AS b FROM pool_club_seasons
        WHERE career_save_id = ? AND pool_team_id = ? ORDER BY season_year`,
      careerSaveId, first.poolTeamId).map((r) => Number(r.b));
    // The openings of the seasons it lost money in - not the one after, which
    // is the new owners' balance and is meant to be higher.
    // Update 1: sales no longer all come at season 5, so the five openings are the ones before ITS sale.
    const upTo = chain.slice(Math.max(0, first.season - TO_SALE), first.season);
    const falls = upTo.every((b, idx) => idx === 0 || b < upTo[idx - 1]);
    check(`and its books really did fall ${TO_SALE} seasons running`,
      upTo.length >= TO_SALE && falls,
      upTo.map((b) => money(b)).join(" > "));

    const replaced = sales.filter((s) => s.replacementName != null);
    // Update 1, 15 Oct: since the sponsor bonus was worked out (day 2, part 1) sales
    // are rare (1 in 30 seasons in one run), and a club outside the league has no
    // place to give up, so this is asked only when a sold club held one.
    const heldPlaces = sales.filter((s) => s.heldPlace);
    if (heldPlaces.length === 0) console.log(`  INFO  no club sold this run held a league place (${sales.length} sale(s)), so none was to be taken`);
    else check("a club that gave up a league place had it taken by another club of this world",
      replaced.length > 0,
      replaced.slice(0, 4).map((s) => `${s.name} -> ${s.replacementName}`).join(" · ") || "none did");

    if (replaced.length > 0) {
      const sameContinent = replaced.every((s) => {
        const a = read(`SELECT continent AS c FROM continental_pool_teams WHERE id = ?`, s.poolTeamId)[0]?.c;
        const b = read(`SELECT continent AS c FROM continental_pool_teams WHERE id = ?`, s.replacementPoolTeamId)[0]?.c;
        return a === b;
      });
      check("and the club that took it plays on the same continent",
        sameContinent, `${replaced.length} replacement(s) checked`);

      const tookTheirPlace = replaced.filter((s) => s.tookItsPlace === true).length;
      check("and was in the world's league the moment it took the place",
        tookTheirPlace === replaced.length,
        `${tookTheirPlace} of ${replaced.length}, first was ${replaced[0].replacementName} ` +
          `in season ${replaced[0].season}`);
    }

    const stillThere = read(
      `SELECT balance AS b, sold_in_season AS s FROM career_pool_team_state
        WHERE career_save_id = ? AND pool_team_id = ?`, careerSaveId, first.poolTeamId)[0];
    check("the club that was sold is still in the world, under new owners",
      stillThere != null && stillThere.s != null,
      `${first.name}, last sold in ${stillThere?.s}, carries ${money(stillThere?.b ?? 0)} now`);

    // Rob, 5 Oct (Q-8): "the sale price clears all the club's debts". Every
    // sale, read at the moment the club reopens: the season after the sale
    // opens on the standard balance (the one every club of this world opened
    // season 1 on), never below $0, whatever the club owed. After that it can
    // lose money again like any club (2 Oct's -$61,196 was a balance read at
    // the end of the run, seasons after the sale).
    const standard = Number(read(
      `SELECT season_start_balance AS b FROM pool_club_seasons WHERE career_save_id = ? ORDER BY season_year LIMIT 1`,
      careerSaveId)[0]?.b);
    const reopenings = sales.map((s) => {
      const r = read(
        `SELECT season_start_balance AS b FROM pool_club_seasons
          WHERE career_save_id = ? AND pool_team_id = ? AND season_year = ?`,
        careerSaveId, s.poolTeamId, s.seasonYear + 1)[0];
      return { ...s, reopened: r == null ? null : Number(r.b) };
    });
    const wrong = reopenings.filter((s) => s.reopened == null || s.reopened !== standard || s.reopened < 0);
    const indebted = reopenings.filter((s) => Number(s.balance) < 0);
    check("every sold club's debts are cleared by the sale: it reopens on the standard balance, never below $0",
      reopenings.length === sales.length && standard >= 0 && wrong.length === 0,
      `${reopenings.length} sale(s), standard ${money(standard)}; ` +
        (wrong.length
          ? `WRONG: ${wrong.slice(0, 4).map((s) => `${s.name} ${s.seasonYear + 1} on ${s.reopened == null ? "nothing" : money(s.reopened)}`).join(" · ")}`
          : `${indebted.length} owed money when sold, e.g. ` +
            (indebted.slice(0, 3).map((s) => `${s.name} ${money(s.balance)} -> ${money(s.reopened)}`).join(" · ") || "none")));
  }

  // ── 6. The world still works ──────────────────────────────────────────────
  console.log("\n6. AND THE WORLD IT LEAVES BEHIND STILL PLAYS");
  const badSeason = leagueSizes.findIndex((s) => !s.split(" ").every((c) => c.endsWith(":6")));
  check("every continent kept its six clubs in the league, every season",
    badSeason === -1 && leagueSizes.length > 0,
    badSeason === -1 ? `all ${leagueSizes.length} seasons: ${leagueSizes.at(-1)}`
      : `season ${badSeason + 1}: ${leagueSizes[badSeason]}`);

  const orphanContracts = read(
    `SELECT COUNT(*) AS n FROM pool_player_contracts
      WHERE career_save_id = ? AND (end_date IS NULL OR length NOT IN ('6m','1s','2s'))`,
    careerSaveId)[0].n;
  check("and nobody at any of them is on a term this game does not have",
    orphanContracts === 0, `${orphanContracts} bad contract(s)`);

  // Overnight 30 Sep, C15: the AI clubs' academies across the season boundaries.
  // Each refills to 4 of its own (youths away on loan counted) in the first
  // salary week after a boundary, and a player reaching 19 leaves the game at
  // the boundary rather than staying a youth. The run stops on a boundary, so
  // one more salary week is played first.
  {
    const sponsorWeeks = () => read(`SELECT COUNT(*) AS n FROM finance_transactions WHERE team_id = ? AND description LIKE 'Weekly sponsor%'`, teamId)[0].n;
    const n0 = sponsorWeeks();
    for (let i = 0; i < 10 && sponsorWeeks() === n0; i++) {
      healAllSquads(dbFile);
      const r = await api("POST", "/calendar/advance", {});
      if (r.data?.blocked === "pending_match") { await api("POST", `/matches/${r.data.pendingMatchId}/simulate`, {}); await api("POST", "/calendar/skip-match", {}); }
      else if (r.data?.matchDay?.matchId) { await api("POST", `/matches/${r.data.matchDay.matchId}/simulate`, {}); await api("POST", "/calendar/dismiss-match", {}); }
    }
  }
  const aiYouth = read(
    `SELECT s.pool_team_id AS club, s.age FROM career_player_state s JOIN players p ON p.id = s.player_id
      WHERE s.career_save_id = ? AND s.pool_team_id IS NOT NULL AND p.player_type = 'youth' AND s.is_promoted = 0`, careerSaveId);
  const lentOut = read(`SELECT owner_pool_team_id AS o, borrower_pool_team_id AS b FROM youth_loans WHERE career_save_id = ? AND status = 'active'`, careerSaveId);
  const liveClubs = read(`SELECT pool_team_id AS id FROM career_pool_team_state WHERE career_save_id = ? AND taken_over_at IS NULL`, careerSaveId).map((r) => r.id);
  const own = (c) => aiYouth.filter((y) => y.club === c).length - lentOut.filter((l) => l.b === c).length + lentOut.filter((l) => l.o === c).length;
  const sizes = liveClubs.map(own);
  // Night 2 (O-10): an AI club may promote an academy youth as injured-list cover on any day; the
  // academy refills at the next weekly fill, so a club that promoted one in the last week may hold 3.
  const todayNow = read(`SELECT c."current_date" AS d FROM calendar_state c JOIN career_saves s ON s.team_id = c.team_id WHERE s.id = ?`, careerSaveId)[0]?.d;
  const weekAgo = new Date(`${todayNow}T00:00:00Z`); weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);
  // How many each club promoted in the last week: at the season boundary a club whose seniors left can
  // promote two or three at once to field a side (found by the 1.1.1 full build), each leaving a place
  // the weekly fill takes back.
  const promotedRows = read(`SELECT s.pool_team_id AS c FROM career_player_state s JOIN players p ON p.id = s.player_id
    WHERE s.career_save_id = ? AND p.player_type = 'youth' AND s.is_promoted = 1 AND s.pool_joined_on >= ?`, careerSaveId, weekAgo.toISOString().slice(0, 10));
  const justPromoted = new Set(promotedRows.map((r) => r.c));
  const promotedCount = (c) => promotedRows.filter((r) => r.c === c).length;
  // 1.1.1, Part 5: AI clubs buy each other's youths. A buyer holds more than 4 (up to the academy's 6) until
  // its youths graduate; a seller holds 3 until the next weekly fill.
  const academyDeals = read(`SELECT from_pool_team_id AS f, to_pool_team_id AS t, moved_on AS m FROM transfer_deals WHERE career_save_id = ? AND squad_role = 'academy' AND status = 'moved'`, careerSaveId);
  const bought = new Set(academyDeals.map((d) => d.t).filter((x) => x != null));
  const justSold = new Set(academyDeals.filter((d) => d.m >= weekAgo.toISOString().slice(0, 10)).map((d) => d.f));
  check(`after ${SEASONS} seasons every AI club's academy is 4 of its own (more, up to 6, for a club that bought a youth; fewer by the youths it promoted or sold in the last week), and none of its youths is 19 or older`,
    sizes.length > 0 && liveClubs.every((c, i) => sizes[i] === 4 || (sizes[i] > 4 && sizes[i] <= 6 && bought.has(c))
      || (sizes[i] < 4 && sizes[i] + promotedCount(c) + (justSold.has(c) ? 1 : 0) >= 4))
      && aiYouth.every((y) => y.age < 19),
    `sizes ${[...new Set(sizes)].join(",")}; ${justPromoted.size} club(s) promoted a youth in the last week; ${bought.size} club(s) bought youths, ${justSold.size} sold one in the last week; oldest ${Math.max(...aiYouth.map((y) => y.age))}`);

} finally {
  await stopServer(child);
  try { fs.closeSync(out); } catch { /* already closed */ }
}

console.log(`\n=== ${checks - failures}/${checks} passed ===`);
if (failures > 0) console.log(`\nLogs kept: ${WORK}`);
else { try { fs.rmSync(WORK, { recursive: true, force: true }); } catch { /* best effort */ } }
process.exit(failures > 0 ? 1 : 0);
