/**
 * R-80 (closes R-78) — a harness club, in the harness's own throwaway database.
 *
 * Two operations, both on the file the running suite created and owns, and
 * neither known to any shipped code: make the club's squad fit again, and make
 * it strong enough that a result the suite is not trying to measure stops being
 * a dice roll.
 *
 * WHY THIS EXISTS
 * Four suites were failing at random — smoke ("none of them was forfeited"),
 * watched-match check 3, world-tour-competitors ("every result is a legal
 * best-of-three") and trophies ("no champion in 8 seasons"). Measured before
 * any change: smoke alone failed 8 of 36 runs on identical code.
 *
 * The cause was proven, not assumed. Every forfeit observed carried the server's
 * own R-48 reason ("fewer than 2 contracted players fit to play"), a squad of
 * exactly 2, both under contract, and exactly one of them carrying a "Major
 * Injury" — never a squad that was short of contracts. So it is the R-50 injury
 * roll (3% per player per match, condition.ts INJURY_BASE_RISK) emptying a
 * two-player harness club, and the game is behaving exactly as R-48 and R-50 say
 * it must. The bug was in the test, not the game.
 *
 * WHY IT WRITES TO THE DATABASE RATHER THAN CALLING THE API
 * There is no heal endpoint — the medical routes are all read-only
 * (injury-history, workload, injury-stats), because in the real game injuries
 * heal on the calendar, a week per 7 game days. Nothing the player can click
 * makes a player fit. The alternatives were worse: adding a heal route or a
 * test-only switch would put test scaffolding inside shipped game code, which
 * the rules forbid; releasing and re-signing the injured player would destroy
 * the very condition history the suites then assert on. So the harness edits
 * the throwaway file it owns and nothing else, and no shipped code knows this
 * exists.
 *
 * WHAT IT DOES NOT DO
 * It does not stop injuries happening, and it does not touch any club but the
 * one it is given, so the injury system itself is still exercised and still
 * asserted on by harness/condition.mjs (R-50's own suite, 27 checks, which
 * deliberately injures players and is untouched by this). This only stops a
 * two-player club being wiped out mid-suite by a dice roll that the suite was
 * never trying to measure.
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * Make every player at `teamId` in `careerSaveId` fit again.
 *
 * Opens the file, writes, closes — a long-lived handle beside the server's own
 * would sit on the WAL. Returns the number of players healed, so a caller can
 * report it rather than guess.
 */
export function healSquad(dbPath, careerSaveId, teamId) {
  const db = new DatabaseSync(dbPath);
  try {
    const count = db.prepare(
      `SELECT COUNT(*) AS n FROM career_player_state
        WHERE career_save_id = ? AND team_id = ?
          AND (is_injured = 1 OR injury_status <> 'Healthy' OR on_injured_list = 1)`,
    ).get(careerSaveId, teamId)?.n ?? 0;

    if (count > 0) {
      // Night 2 (O-10): a long injury also puts her on the injured list, where she holds no place on the
      // sand; healed, she comes off it (as the soak's healing does), or the club forfeits anyway.
      db.prepare(
        `UPDATE career_player_state
            SET injury_status = 'Healthy', injury_weeks_remaining = 0, is_injured = 0, injury_base_weeks_left = 0,
                on_injured_list = 0, is_active = CASE WHEN squad_role = 'injured' THEN 1 ELSE is_active END,
                squad_role = CASE WHEN squad_role = 'injured' THEN 'interchange' ELSE squad_role END
          WHERE career_save_id = ? AND team_id = ?`,
      ).run(careerSaveId, teamId);
    }
    return count;
  } finally {
    db.close();
  }
}

/**
 * The same, for a club the caller knows only by team id — looks the career up
 * from the team's own row. Convenience for suites that never held the career id.
 */
export function healSquadByTeam(dbPath, teamId) {
  const db = new DatabaseSync(dbPath);
  let careerSaveId;
  try {
    careerSaveId = db.prepare(
      `SELECT career_save_id AS c FROM career_player_state WHERE team_id = ? LIMIT 1`,
    ).get(teamId)?.c;
  } finally {
    db.close();
  }
  if (careerSaveId == null) return 0;
  return healSquad(dbPath, careerSaveId, teamId);
}

/**
 * Set every one of this club's players to the engine's top stats.
 *
 * WHY trophies.mjs NEEDS IT
 * That suite has to see one champion season so the champion branch of the
 * trophy writer is exercised at all. Whether the club won the World Finals was
 * left to chance: it played up to eight separate one-season careers and gave up
 * with "no champion in 8 seasons", which is how it failed. Worse for a gate that
 * demands identical totals from run to run, it stopped as soon as it found one,
 * so the number of checks it emitted changed with the dice - 10 one run, 16 the
 * next.
 *
 * sideRating (matchEngine.ts) is the flat mean of power, defense, serve, block,
 * speed and stamina, and World Tour opponents are rated 64 (Bronze) to the mid
 * 80s from their tier. A club at 99 therefore wins its way to the final and
 * wins it, so the champion season is there in the first career, every run.
 *
 * This does not weaken anything. The suite still asserts that the trophy rows
 * equal exactly what that season earned - if the writer credits a title the
 * season did not produce, or misses one it did, the check still fails.
 */
export function maxOutSquad(dbPath, careerSaveId, teamId) {
  const db = new DatabaseSync(dbPath);
  try {
    const info = db.prepare(
      `UPDATE career_player_state
          SET power = 99, defense = 99, serve = 99, block = 99, speed = 99, stamina = 99,
              fitness = 100, fatigue = 0, morale = 100,
              injury_status = 'Healthy', injury_weeks_remaining = 0, is_injured = 0
        WHERE career_save_id = ? AND team_id = ?`,
    ).run(careerSaveId, teamId);
    return Number(info.changes ?? 0);
  } finally {
    db.close();
  }
}

/**
 * Make EVERY club in the throwaway database fit.
 *
 * ── R-80: why this exists as well as healSquad ──────────────────────────────
 * The R-78 root cause turned up six times before anyone swept for it: a
 * harness club is at most three seniors (MAX_SENIORS), the R-50 roll injures
 * 3% of players per match, and R-48 correctly forfeits a club that cannot put
 * two on the sand. A forfeit completes the fixture with no sets, no purse and
 * no squadRating, which quietly breaks any check that was measuring a PLAYED
 * match — scores, purses, ranking points, tier access, board confidence, the
 * lot.
 *
 * A sweep of every fixture-completing call in the harness found sixteen sites
 * across thirteen suites with no guard at all. Rather than wait for Gate 3 to
 * surface them one full run at a time, they all call this.
 *
 * Every club rather than one, because most of these suites never hold their own
 * team id at the point they simulate, and healing the AI clubs changes nothing:
 * a World Tour opponent's strength comes from `opponentRatingFromTier`, not
 * from its players' condition, so their injuries are not an input to any
 * result. The file is this run's own copy and nothing else reads it.
 *
 * NOT used by harness/squad-forfeit.mjs, which exists to prove that a club
 * which cannot field a pair forfeits — healing it would delete the thing it
 * measures.
 */
export function healAllSquads(dbPath) {
  const db = new DatabaseSync(dbPath);
  try {
    const info = db.prepare(
      `UPDATE career_player_state
          SET injury_status = 'Healthy', injury_weeks_remaining = 0, is_injured = 0
        WHERE is_injured = 1 OR injury_status <> 'Healthy'`,
    ).run();
    return Number(info.changes ?? 0);
  } finally {
    db.close();
  }
}

/**
 * Keep a harness club under contract and on the sand, through the real routes.
 *
 * Three suites (retirement, youth rebirth, hall of fame) walk a career across
 * season boundaries for reasons that have nothing to do with squad management,
 * and every one of them was sacked for abandonment (R-48) until it did these
 * two things — which is exactly what a manager does without thinking:
 *
 *   renew    a contract that ends this season is renewed for another, through
 *            POST /contracts/:id/renew. Contracts expire on the game clock
 *            (R-51); a squad nobody re-signs is gone at the boundary.
 *   field    the starting seniors retire at 40 (L-02b) and an academy graduate
 *            promoted by the rollover stays a reserve until somebody gives her
 *            a squad role. Without this the club ends up with a shelf of
 *            graduates and nobody in the side.
 *
 * `api` is the suite's own authenticated caller: (method, path, body).
 */
export async function renewExpiringContracts(api) {
  const season = (await api("GET", "/seasons/current")).data;
  const contracts = (await api("GET", "/contracts")).data;
  if (!season?.endDate || !Array.isArray(contracts)) return { renewed: 0 };
  let renewed = 0;
  for (const c of contracts.filter((k) => k.endDate <= season.endDate)) {
    const r = await api("POST", `/contracts/${c.id}/renew`, { length: "1s" });
    if (r.status === 200) renewed++;
  }
  return { renewed };
}

/** How many players a harness club keeps active. Two is the legal minimum (R-48). */
export const FIELDED = 4;

export async function keepSideFielded(api) {
  const roster = (await api("GET", "/team/roster")).data;
  if (!roster) return { moved: 0 };
  let starters = (roster.starters ?? []).length;
  let active = starters + (roster.interchanges ?? []).length;
  const bench = (roster.reserves ?? [])
    .filter((p) => p.age >= 18 && !p.isRetired && !p.isInjured)
    .sort((a, b) => (b.overallRating ?? b.rating ?? 0) - (a.overallRating ?? a.rating ?? 0));
  let moved = 0;
  for (const p of bench) {
    if (active >= FIELDED) break;
    const role = starters < 2 ? "starter" : "interchange";
    const r = await api("PATCH", `/team/roster/${p.id}/role`, { role });
    if (r.status === 200) { moved++; active++; if (role === "starter") starters++; }
  }
  return { moved };
}

/**
 * Keep a harness club in the black, in the harness's own throwaway database.
 *
 * L-04 made a club that finishes at the bottom lose money every season, and
 * L-02e sells a club that has lost money five seasons running. That is the
 * game working — and it ends the long walks that are measuring something else
 * entirely. youth-rebirth walks thirty seasons to count an academy; it manages
 * no budget, and its clubs were sold in season nineteen.
 *
 * It GRANTS money rather than topping the balance up to a floor, and the
 * difference matters: the board counts a loss-making season by comparing what
 * a club finishes a season with against what it opened it on. A club held at a
 * floor spends down from that floor and is topped back up, so it ends every
 * season below where it started and is sold exactly as before — which is what
 * the first version of this did. A grant at the start of a season leaves the
 * club finishing ahead of where the board opened it, and the run resets.
 *
 * harness/economy.mjs must never call this. It is the suite that measures
 * exactly what this hides.
 */
export function keepClubSolvent(dbPath, teamId, grant = 1_500_000, below = 3_000_000) {
  const db = new DatabaseSync(dbPath);
  try {
    const row = db.prepare(`SELECT budget FROM teams WHERE id = ?`).get(teamId);
    if (!row || Number(row.budget) >= below) return { granted: 0 };
    db.prepare(`UPDATE teams SET budget = budget + ? WHERE id = ?`).run(grant, teamId);
    return { granted: grant, from: Number(row.budget), to: Number(row.budget) + grant };
  } finally {
    db.close();
  }
}

/**
 * Unity brief item 19: a training session takes game days, and its gains are
 * applied by the calendar when it finishes (there is no instant "Complete").
 * Schedules one session with `body` (POST /training), then advances the
 * calendar a day at a time (playing any match day that comes up) until the
 * session has finished, and returns its row, whose `result` records what it
 * gave: XP, stat gains, fatigue and morale before and after, staff bonuses.
 * Squads are healed each day when `dbPath` is given, so match days cannot leave
 * a player fatigued or injured before her session finishes.
 */
export async function trainThroughCalendar(api, body, dbPath = null, maxDays = 30) {
  const s = await api("POST", "/training", body);
  if (!s.data?.id) return { status: s.status, session: null, result: null, days: 0 };
  for (let day = 0; day <= maxDays; day++) {
    const row = ((await api("GET", "/training")).data ?? []).find((x) => x.id === s.data.id);
    if (row?.status === "completed") return { status: 200, session: row, result: row.result, days: day };
    if (dbPath) healAllSquads(dbPath);
    const r = await api("POST", "/calendar/advance", {});
    const pending = r.data?.blocked === "pending_match" ? r.data.pendingMatchId : r.data?.matchDay?.matchId;
    if (pending) { await api("POST", `/matches/${pending}/simulate`); await api("POST", "/calendar/dismiss-match"); }
  }
  return { status: 408, session: null, result: null, days: maxDays };
}

/**
 * Update 1, item 4: start a harness career, the one way every suite does.
 *
 * POST /careers with `body` through the suite's own caller, and the response
 * handed back as the caller gave it. Item 4b (the Day 1 draft): a new career
 * has no squad until the player picks his seniors. The harness picks three
 * FREE AGENTS (never an AI club's player, so the AI world a suite measures is
 * the one it always was), each on a one-season contract at her asking wage,
 * the way the old automatic squad did: ESTABLISHED the strongest that fit
 * under the salary cap with DRAFT_ROOM to spare, UNDERDOG the weakest. Then
 * the draft is closed (the AI clubs fill, the managers' faces are dealt).
 * harness/day1-draft.mjs drives the draft itself.
 */
export const DRAFT_ROOM = 15_000;

export async function startCareer(api, body) {
  const created = await api("POST", "/careers", body);
  if (created.status >= 300) return created;
  const draft = (await api("GET", "/day1-draft")).data;
  if (!draft?.open) return created;
  const free = (draft.players ?? []).filter((p) => p.club == null);
  const room = draft.wageCap.cap - draft.wageCap.seniorWages - (body?.difficulty === "underdog" ? 0 : DRAFT_ROOM);
  const order = body?.difficulty === "underdog"
    ? [...free].sort((a, b) => a.rating - b.rating || a.wage - b.wage)
    : [...free].sort((a, b) => b.rating - a.rating || a.wage - b.wage);
  // Room is kept for the picks still to come at the cheapest wage there is, so
  // three always fit (a star first would leave room for one more).
  const cheapest = Math.min(...free.map((p) => p.wage));
  let spent = 0, picked = 0;
  for (const p of order) {
    if (picked >= draft.max) break;
    if (spent + p.wage + cheapest * (draft.max - picked - 1) > room) continue;
    const r = await api("POST", "/contracts", { playerId: p.id, salary: p.wage, bonusPerWin: 0, squadRole: picked < 2 ? "starter" : "interchange", length: "1s", confirm: true });
    if (r.status === 201) { spent += p.wage; picked++; }
  }
  await api("POST", "/day1-draft/finish", {});
  return created;
}

/**
 * 1.2, 29 Nov 2026 (Rob: "sign a free agent when they drop below 2"). On a long
 * walk a club whose seniors retire faster than its academy promotes can be left
 * with fewer than two players able to play, and R-48's abandonment then sacks
 * its manager, as the game should. A suite whose subject is something else
 * (ai-club-economy walks thirty seasons for the AI clubs' books) signs the
 * cheapest free senior as a starter while fewer than two can play: the count is
 * the board's own (board-confidence.ts ablePlayersTx: active and healthy).
 * Returns the players signed, and the refusal if the market would not sign one.
 */
export async function signWhenShort(api, dbPath, careerSaveId, teamId) {
  const able = () => {
    const db = new DatabaseSync(dbPath);
    try {
      return db.prepare(`SELECT COUNT(*) AS n FROM career_player_state WHERE career_save_id = ? AND team_id = ?
        AND is_active = 1 AND is_injured = 0 AND injury_status = 'Healthy'`).get(careerSaveId, teamId).n;
    } finally { db.close(); }
  };
  const signed = [];
  let refused = null;
  while (able() < 2 && signed.length < 4) {
    const fa = ((await api("GET", "/players/free-agents")).data ?? []).filter((x) => x.playerType !== "youth" && !x.teamId)
      .sort((a, b) => Number(a.salary) - Number(b.salary))[0];
    if (!fa) { refused = "no free senior"; break; }
    makeCapRoom(dbPath, teamId);
    const r = await api("POST", "/contracts", { confirm: true, playerId: fa.id, salary: fa.salary, bonusPerWin: 0, squadRole: "starter", length: "1s" });
    if (r.status !== 201) { refused = `HTTP ${r.status} ${r.data?.error ?? ""}`; break; }
    signed.push(fa.name ?? fa.id);
  }
  return { signed, refused };
}

/**
 * Update 1, item 4a: room under the salary cap for a suite that signs seniors
 * to test something else (the market, a transfer fee). Every senior already at
 * `teamId` is put on `wage` a month, in the contracts table and career state,
 * so a signing the suite makes is never refused by the cap by chance. The cap
 * itself is harness/salary-cap.mjs's subject.
 */
export function makeCapRoom(dbPath, teamId, wage = 1_000) {
  const db = new DatabaseSync(dbPath);
  try {
    const seniors = db.prepare(`SELECT s.career_save_id AS cid, s.player_id AS id FROM career_player_state s JOIN players p ON p.id = s.player_id
      WHERE s.team_id = ? AND s.is_retired = 0 AND (p.player_type = 'senior' OR s.is_promoted = 1)`).all(teamId);
    for (const s of seniors) {
      db.prepare(`UPDATE career_player_state SET salary = ? WHERE career_save_id = ? AND player_id = ?`).run(wage, s.cid, s.id);
      db.prepare(`UPDATE contracts SET salary = ? WHERE player_id = ? AND team_id = ? AND status = 'active'`).run(wage, s.id, teamId);
    }
    return seniors.length;
  } finally {
    db.close();
  }
}

/**
 * Update 1, 15 Oct (day brief parts 1 and 6): until Rob's 90 staff portraits
 * are installed, a long run's world has 120 staff, too few for 60 AI clubs to
 * hold a coach and a medic each, and money suites measured there read a world
 * that will not ship. This stands 90 in for them in a throwaway database before
 * its server boots: the same 25 + 25 coaches and 10 of each medical role, each
 * a copy of an existing member of the role, at the ids the installer gives
 * Rob's people (data/staff-ids.json). Once the portraits are in (any staff at
 * those ids), it adds nothing. Returns how many it added.
 */
export const STAND_IN_ROLES = { "Head Coach": 25, "Assistant Coach": 25, Doctor: 10, Physiotherapist: 10, "Massage Therapist": 10, "Medical Specialist": 10 };
export function addStandInStaff(dbPath) {
  const from = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "artifacts", "api-server", "src", "data", "staff-ids.json"), "utf8")).starterOnlyFrom;
  const d = new DatabaseSync(dbPath);
  try {
    if (d.prepare(`SELECT COUNT(*) n FROM staff WHERE id >= ?`).get(from).n > 0) return 0;
    const cols = d.prepare(`PRAGMA table_info(staff)`).all().map((c) => c.name).filter((c) => c !== "id");
    let nextId = from, added = 0;
    for (const [role, n] of Object.entries(STAND_IN_ROLES)) {
      const src = d.prepare(`SELECT id FROM staff WHERE role = ? AND id < ? ORDER BY id`).all(role, from).map((r) => r.id);
      for (let i = 0; i < n; i++) {
        const sel = cols.map((c) => (c === "name" ? `name || ' (stand-in ${i + 1})'` : `"${c}"`)).join(", ");
        d.prepare(`INSERT INTO staff (id, ${cols.map((c) => `"${c}"`).join(", ")}) SELECT ?, ${sel} FROM staff WHERE id = ?`).run(nextId++, src[i % src.length]);
        added++;
      }
    }
    return added;
  } finally { d.close(); }
}

/**
 * 1.1.1 (Rob, 16 Oct): no dumping. Outside the transfer window a club can't
 * release a senior, so a suite that only needs a squad place for what it tests
 * (a signing, a market price) frees one here, in its own throwaway database,
 * as a release would: she leaves for the market, her contract terminated.
 * Release itself is harness/transfer-window.mjs's subject.
 */
export function freeSquadPlace(dbPath, playerId, teamId) {
  // The club's own row only: a database holding several careers has the same athlete in each.
  if (teamId == null) throw new Error("freeSquadPlace needs the club's team id");
  const db = new DatabaseSync(dbPath, { timeout: 5000 });   // the server may be writing
  try {
    db.prepare(`UPDATE contracts SET status = 'terminated' WHERE player_id = ? AND team_id = ? AND status = 'active'`).run(playerId, teamId);
    db.prepare(`UPDATE career_player_state SET team_id = NULL, contract_end_date = NULL, is_active = 0, squad_role = 'interchange', perks = '' WHERE player_id = ? AND team_id = ?`).run(playerId, teamId);
  } finally {
    db.close();
  }
}

/**
 * 1.1.1 (Rob, 16 Oct): an AI club's bid for one of the player's seniors waits
 * 14 days for his answer, and with none she goes. A suite whose subject is not
 * transfers (one that plays seasons to reach something) keeps its squad: every
 * bid waiting for an answer is turned down, as if he had kept her. Counters are
 * harness/counter-offer.mjs's subject.
 */
export function turnDownBids(dbPath, teamId = null) {
  const db = new DatabaseSync(dbPath, { timeout: 5000 });   // the server may be writing
  try {
    // With no team: every club a manager runs (a suite whose manager changes clubs).
    return teamId == null
      ? db.prepare(`UPDATE transfer_deals SET status = 'kept' WHERE from_team_id IS NOT NULL AND status = 'offered'`).run().changes
      : db.prepare(`UPDATE transfer_deals SET status = 'kept' WHERE from_team_id = ? AND status = 'offered'`).run(teamId).changes;
  } finally {
    db.close();
  }
}
