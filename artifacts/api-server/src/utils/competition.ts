/**
 * 1.2 section 27 step 5 (28c, Rob 2 Dec; the shape agreed in section 29, 3 Dec): the Exhibition competition.
 *
 * Twelve teams (store-settings.json's competition.teams, a setting), each plays the other eleven once, a round at a
 * time, then the top two of the table play the final. Each person's team is one of the twelve: one person, two people
 * on the same team, or two people with a team each (28b; they meet once in the rounds, and again if both reach the
 * final). The AI's teams are the game's continental clubs. Every match with a person in it is played on the court as an
 * Exhibition game; the AI's matches are worked out with the game's own odds (matchEngine.ts, as an AI club's match).
 *
 * Money (store-settings.json's competition): each person's team is paid for every match it plays in the rounds, a lot
 * for a win and a little for a loss, times the difficulty's factor; the final pays the champion and the runner-up. It
 * goes into the profile's Store wallet, so it buys from the Store between matches. A new competition puts the cash back
 * to the starting balance; what was bought is kept.
 *
 * The squad: two players and a reserve, picked at the start. Injuries are rolled after every match for each player who
 * played (the career's own odds, condition.ts matchInjuryRoll, and its kinds, injuries.ts rollInjuryType: a week out
 * is a round out). They count for this competition only and are gone when a new one starts.
 *
 * The whole competition is one JSON block in exhibition_competitions.data, written after every match (its auto save).
 * It never reads or writes a career.
 */
import { db, exhibitionCompetitionsTable, continentalPoolTeamsTable, continentalPoolPlayersTable, CONTINENTS } from "@workspace/db";
import { and, desc, eq } from "drizzle-orm";
import { pointProbability, sideRating, simulateMatch, isLegalResult, type SetScore } from "./matchEngine.js";
import { matchInjuryRoll } from "./condition.js";
import { rollInjuryType } from "./injuries.js";
import { STORE_SETTINGS, storeOpen, walletFor, walletAdd, walletSet } from "./store.js";
import type { SwimChoice } from "./prints.js";

export const COMP_TIMES = ["morning", "midday", "sunset", "night"] as const;
export const COMP_WEATHERS = ["sunny", "windy", "cloudy", "rain"] as const;
export const COMP_DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type CompDifficulty = (typeof COMP_DIFFICULTIES)[number];
export type CompMode = "one" | "same" | "each";

export type CompPlayer = { poolPlayerId: number; name: string };
export type CompTeam = {
  poolTeamId: number | null; name: string; primary: string; secondary: string;
  /** A team of the person's own (no club): its swimwear, on all three. */
  swimwear?: SwimChoice;
  /** Two players and a reserve. */
  squad: [CompPlayer, CompPlayer, CompPlayer];
  /** Which two of the squad start (indexes into it); an injured starter's place goes to the reserve. */
  starters: [number, number];
  /** The person whose team it is (0 or 1), or null for the AI's. "same": person 0's, played by both. */
  person: 0 | 1 | null;
};
export type CompFixture = {
  round: number; home: number; away: number;
  venue: string; timeOfDay: string; weather: string;
  sets: SetScore[] | null; by: "court" | "sim" | null;
  /** Who played (pool player ids), home pair then away pair. */
  played?: [number[], number[]];
};
export type CompInjury = { poolPlayerId: number; team: number; name: string; round: number; outUntil: number };
export type Competition = {
  v: 1; difficulty: CompDifficulty; mode: CompMode;
  venue: string; timeOfDay: string; weather: string;
  commentary?: { sideline: boolean; guest: string };
  teams: CompTeam[]; fixtures: CompFixture[];
  /** The rounds before the final (teams - 1), and the one being played (rounds + 1: the final). */
  rounds: number; round: number;
  final: CompFixture | null;
  injuries: CompInjury[];
  /** What it paid into the wallet, match by match. */
  earned: { round: number; team: number; what: string; amount: number }[];
  champion: number | null; runnerUp: number | null;
  /** The court game being played now (a match left early is played again). */
  playing: { exhibitionId: string; fixture: number } | null;
};

/** The settings file's figures, with the number of teams kept even (a team would sit out each round otherwise). */
export function compSettings() {
  const c = STORE_SETTINGS.competition as typeof STORE_SETTINGS.competition & { teams?: number };
  let teams = Math.max(4, Math.min(24, Math.round(c.teams ?? 12)));
  if (teams % 2) teams++;
  const pay = (d: CompDifficulty) => ({ win: Math.round(c.roundPay.win * c.difficultyFactor[d]), loss: Math.round(c.roundPay.loss * c.difficultyFactor[d]) });
  return {
    teams, rounds: teams - 1, currency: STORE_SETTINGS.currency, startingBalance: STORE_SETTINGS.startingBalance,
    resetCashAtStart: c.resetCashAtStart, champion: c.champion, runnerUp: c.runnerUp,
    roundPay: { easy: pay("easy"), medium: pay("medium"), hard: pay("hard") },
  };
}

const pool = () => db.select().from(continentalPoolPlayersTable).all();
type PoolPlayer = ReturnType<typeof pool>[number];

function shuffle<T>(a: T[], random: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** The round robin by the circle method: every team meets every other once, one match each per round, home and away alternating. */
export function roundRobin(n: number): { round: number; home: number; away: number }[] {
  const out: { round: number; home: number; away: number }[] = [];
  const ring = Array.from({ length: n - 1 }, (_, i) => i + 1);
  for (let r = 0; r < n - 1; r++) {
    const line = [0, ...ring];
    for (let k = 0; k < n / 2; k++) {
      const a = line[k], b = line[n - 1 - k];
      const flip = (r + k) % 2 === 1;
      out.push({ round: r + 1, home: flip ? b : a, away: flip ? a : b });
    }
    ring.unshift(ring.pop()!);
  }
  return out;
}

export type StartTeam = { poolTeamId: number | null; name: string; primary: string; secondary: string; swimwear?: SwimChoice; squad: CompPlayer[] };
export type StartInput = { difficulty: string; mode: string; venue: string; timeOfDay: string; weather: string; commentary?: { sideline: boolean; guest: string }; teams: StartTeam[] };

/** A new competition: the people's teams, then the AI's clubs to make up the number, shuffled into the draw. */
export function newCompetition(input: StartInput, random: () => number = Math.random): Competition {
  const s = compSettings();
  const players = pool();
  const clubs = db.select().from(continentalPoolTeamsTable).all();
  const people: CompTeam[] = input.teams.map((t, i) => ({
    poolTeamId: t.poolTeamId, name: t.name.trim(), primary: t.primary.toLowerCase(), secondary: t.secondary.toLowerCase(),
    ...(t.poolTeamId == null && t.swimwear ? { swimwear: t.swimwear } : {}),
    squad: t.squad.map((p) => ({ poolPlayerId: p.poolPlayerId, name: p.name.trim() })) as CompTeam["squad"],
    starters: [0, 1], person: i as 0 | 1,
  }));
  const used = new Set(people.flatMap((t) => t.squad.map((p) => p.poolPlayerId)));
  const takenClubs = new Set(people.map((t) => t.poolTeamId).filter((x): x is number => x != null));
  const free = shuffle(clubs.filter((c) => !takenClubs.has(c.id) && !players.some((p) => p.poolTeamId === c.id && used.has(p.id))), random);
  // the AI's clubs: their own two players, then each a reserve from the players no club in the competition has
  const chosen: { club: (typeof clubs)[number]; own: PoolPlayer[] }[] = [];
  for (const c of free) {
    if (people.length + chosen.length >= s.teams) break;
    const own = players.filter((p) => p.poolTeamId === c.id && !used.has(p.id)).slice(0, 3);
    if (own.length < 2) continue;
    for (const p of own) used.add(p.id);
    chosen.push({ club: c, own });
  }
  const inComp = new Set(chosen.map((x) => x.club.id));
  const spares = shuffle(players.filter((p) => !used.has(p.id) && !inComp.has(p.poolTeamId as number)), random);
  const ai: CompTeam[] = [];
  for (const { club: c, own } of chosen) {
    while (own.length < 3 && spares.length) { const p = spares.pop()!; used.add(p.id); own.push(p); }
    if (own.length < 3) continue;
    ai.push({ poolTeamId: c.id, name: c.teamName, primary: c.primaryColor ?? "#1e2a78", secondary: c.secondaryColor ?? "#ffffff",
      squad: own.map((p) => ({ poolPlayerId: p.id, name: p.name })) as CompTeam["squad"], starters: [0, 1], person: null });
  }
  if (people.length + ai.length < s.teams) throw new Error(`Only ${people.length + ai.length} teams could be made (${s.teams} wanted).`);
  const teams = shuffle([...people, ...ai], random);
  const start = Math.floor(random() * CONTINENTS.length);
  const fixtures: CompFixture[] = roundRobin(teams.length).map((f) => ({ ...f, ...placeFor(input, f.round, start), sets: null, by: null }));
  return {
    v: 1, difficulty: input.difficulty as CompDifficulty, mode: input.mode as CompMode,
    venue: input.venue, timeOfDay: input.timeOfDay, weather: input.weather,
    ...(input.commentary ? { commentary: input.commentary } : {}),
    teams, fixtures, rounds: teams.length - 1, round: 1, final: null, injuries: [], earned: [], champion: null, runnerUp: null, playing: null,
  };
}

/** Where and when a round is played: one venue or a new one each round ("tour"), one time of day or each in turn ("mix"). */
function placeFor(c: { venue: string; timeOfDay: string; weather: string }, round: number, start: number) {
  return {
    venue: c.venue === "tour" ? CONTINENTS[(start + round - 1) % CONTINENTS.length].key : c.venue,
    timeOfDay: c.timeOfDay === "mix" ? COMP_TIMES[(round - 1) % COMP_TIMES.length] : c.timeOfDay,
    weather: c.weather,
  };
}

// ── The table ────────────────────────────────────────────────────────────────

export type TableRow = { team: number; played: number; won: number; lost: number; setsFor: number; setsAgainst: number; pointsFor: number; pointsAgainst: number };

/** The rounds' table, best first: wins, then sets won less lost, then points won less lost, then fewer played. */
export function standings(c: Competition): TableRow[] {
  const rows: TableRow[] = c.teams.map((_, team) => ({ team, played: 0, won: 0, lost: 0, setsFor: 0, setsAgainst: 0, pointsFor: 0, pointsAgainst: 0 }));
  for (const f of c.fixtures) {
    if (!f.sets) continue;
    const h = rows[f.home], a = rows[f.away];
    const hs = f.sets.filter((x) => x.home > x.away).length, as = f.sets.length - hs;
    h.played++; a.played++;
    if (hs > as) { h.won++; a.lost++; } else { a.won++; h.lost++; }
    h.setsFor += hs; h.setsAgainst += as; a.setsFor += as; a.setsAgainst += hs;
    for (const x of f.sets) { h.pointsFor += x.home; h.pointsAgainst += x.away; a.pointsFor += x.away; a.pointsAgainst += x.home; }
  }
  return rows.sort((x, y) => y.won - x.won || (y.setsFor - y.setsAgainst) - (x.setsFor - x.setsAgainst)
    || (y.pointsFor - y.pointsAgainst) - (x.pointsFor - x.pointsAgainst) || x.played - y.played || c.teams[x.team].name.localeCompare(c.teams[y.team].name));
}

// ── Squads and injuries ─────────────────────────────────────────────────────

/** Whether a player is out injured for a round (the final is round rounds + 1). */
export function injuryOf(c: Competition, poolPlayerId: number, round = c.round): CompInjury | null {
  return c.injuries.find((i) => i.poolPlayerId === poolPlayerId && round > i.round && round <= i.outUntil) ?? null;
}

/** The two who play a team's next match: its starters if fit, the reserve for an injured one; with fewer than two fit, the least hurt play. */
export function lineup(c: Competition, team: number, round = c.round): [number, number] {
  const t = c.teams[team];
  const order = [...t.starters, [0, 1, 2].find((i) => !t.starters.includes(i))!];
  const fit = order.filter((i) => !injuryOf(c, t.squad[i].poolPlayerId, round));
  const out = order.filter((i) => !fit.includes(i)).sort((a, b) => (injuryOf(c, t.squad[a].poolPlayerId, round)!.outUntil - injuryOf(c, t.squad[b].poolPlayerId, round)!.outUntil));
  const two = [...fit, ...out].slice(0, 2);
  return [two[0], two[1]];
}

function rollInjuries(c: Competition, team: number, ids: number[], round: number, byId: Map<number, PoolPlayer>, random: () => number) {
  for (const id of ids) {
    const p = byId.get(id);
    if (!p || !matchInjuryRoll({ stamina: p.stamina }, {}, random)) continue;
    const kind = rollInjuryType(random);
    c.injuries.push({ poolPlayerId: id, team, name: kind.name, round, outUntil: round + Math.max(1, Math.round(kind.baseWeeks)) });
  }
}

// ── Playing it ───────────────────────────────────────────────────────────────

/** The matches that wait for a person now: this round's with a person's team in it not yet played, or the final. -1 is the final. */
export function waiting(c: Competition): number[] {
  if (c.champion != null) return [];
  if (c.round > c.rounds) return c.final && !c.final.sets && hasPerson(c, c.final) ? [-1] : [];
  return c.fixtures.map((f, i) => ({ f, i })).filter(({ f }) => f.round === c.round && !f.sets && hasPerson(c, f)).map(({ i }) => i);
}
export const hasPerson = (c: Competition, f: { home: number; away: number }) => c.teams[f.home].person != null || c.teams[f.away].person != null;
export const fixtureAt = (c: Competition, i: number): CompFixture | null => (i === -1 ? c.final : c.fixtures[i] ?? null);

function ratingsOf(c: Competition, team: number, round: number, byId: Map<number, PoolPlayer>) {
  return lineup(c, team, round).map((i) => byId.get(c.teams[team].squad[i].poolPlayerId)!);
}

/** The AI's match worked out with the game's odds (as an AI club's match in the career). */
function simulate(c: Competition, f: CompFixture, byId: Map<number, PoolPlayer>, random: () => number) {
  const home = ratingsOf(c, f.home, f.round, byId), away = ratingsOf(c, f.away, f.round, byId);
  const orig = Math.random;
  Math.random = random;
  try { f.sets = simulateMatch(pointProbability(sideRating(home), sideRating(away))).sets; } finally { Math.random = orig; }
  f.by = "sim";
  f.played = [home.map((p) => p.id), away.map((p) => p.id)];
  rollInjuries(c, f.home, f.played[0], f.round, byId, random);
  rollInjuries(c, f.away, f.played[1], f.round, byId, random);
}

/**
 * Moves the competition on as far as it goes without a person: when no match of this round waits for one, the AI's
 * matches of the round are worked out and the next round begins; after the last round the top two make the final,
 * worked out too if no person's team is in it.
 */
export function advance(c: Competition, random: () => number = Math.random) {
  const byId = new Map(pool().map((p) => [p.id, p]));
  while (c.champion == null && waiting(c).length === 0) {
    if (c.round <= c.rounds) {
      for (const f of c.fixtures) if (f.round === c.round && !f.sets) simulate(c, f, byId, random);
      c.round++;
      if (c.round > c.rounds) {
        const [a, b] = standings(c);
        const last = c.fixtures.filter((f) => f.round === c.rounds)[0];
        c.final = { round: c.rounds + 1, home: a.team, away: b.team, venue: last?.venue ?? c.venue, timeOfDay: c.timeOfDay === "mix" ? "night" : c.timeOfDay, weather: c.weather, sets: null, by: null };
      }
    } else if (c.final && !c.final.sets) {
      simulate(c, c.final, byId, random);
      finishFinal(c);
    } else break;
  }
}

function finishFinal(c: Competition) {
  const f = c.final!;
  const homeWon = f.sets!.filter((x) => x.home > x.away).length * 2 > f.sets!.length;
  c.champion = homeWon ? f.home : f.away;
  c.runnerUp = homeWon ? f.away : f.home;
}

export type PlayedAnswer = { ok: true; paid: number; balance: number; currency: string; won: boolean; line: string; competition: { round: number; champion: string | null } };

/**
 * A person's match ended on the court: its result goes in, its players' injuries are rolled, each person's team in it
 * is paid (a round: win or loss by difficulty; the final: the champion's and runner-up's prizes), then the competition
 * moves on. The answer has the court's pay line's shape (MatchReporter.cs): what was paid, the balance, and whether
 * the first person's team in the match won.
 */
export function recordCourtResult(c: Competition, userId: string | null, fixtureIndex: number, sets: SetScore[], random: () => number = Math.random): { ok: false; error: string } | PlayedAnswer {
  const f = fixtureAt(c, fixtureIndex);
  if (!f || f.sets) return { ok: false, error: "That match is already played." };
  if (!isLegalResult(sets)) return { ok: false, error: "Not a legal best-of-3-to-11 result (win by 2)." };
  const byId = new Map(pool().map((p) => [p.id, p]));
  const homeIds = lineup(c, f.home, f.round).map((i) => c.teams[f.home].squad[i].poolPlayerId);
  const awayIds = lineup(c, f.away, f.round).map((i) => c.teams[f.away].squad[i].poolPlayerId);
  f.sets = sets.map((x) => ({ home: x.home, away: x.away }));
  f.by = "court";
  f.played = [homeIds, awayIds];
  c.playing = null;
  const homeWon = sets.filter((x) => x.home > x.away).length * 2 > sets.length;
  const s = compSettings();
  const pay = s.roundPay[c.difficulty];
  const final = fixtureIndex === -1;
  if (final) finishFinal(c); else { rollInjuries(c, f.home, homeIds, f.round, byId, random); rollInjuries(c, f.away, awayIds, f.round, byId, random); }
  let paid = 0;
  const parts: string[] = [];
  const persons = [f.home, f.away].filter((t) => c.teams[t].person != null).sort((x, y) => c.teams[x].person! - c.teams[y].person!);
  for (const t of persons) {
    const won = (t === f.home) === homeWon;
    const amount = final ? (won ? s.champion : s.runnerUp) : (won ? pay.win : pay.loss);
    const what = final ? (won ? "Champions" : "Runner-up") : `Round ${f.round}: ${won ? "won" : "lost"} v ${c.teams[t === f.home ? f.away : f.home].name}`;
    if (amount > 0 && storeOpen() && userId) { c.earned.push({ round: f.round, team: t, what, amount }); paid += amount; parts.push(`${s.currency}${amount.toLocaleString("en-US")} to ${c.teams[t].name}`); }
  }
  const balance = userId && storeOpen() ? (paid > 0 ? walletAdd(userId, paid).balance : walletFor(userId).balance) : 0;
  advance(c, random);
  const first = persons[0];
  const won = first != null && (first === f.home) === homeWon;
  // the court's result box (MatchReporter.cs): one person's team as for any Exhibition; both people's, each team's pay
  const head = final ? (won ? "Champions" : "Runner-up") : persons.length === 2 ? `Round ${f.round}` : `Round ${f.round} ${won ? "won" : "lost"}`;
  const line = paid > 0 ? `${head}: ${persons.length === 2 ? parts.join(", ") + ", " : `${s.currency}${paid.toLocaleString("en-US")} `}into your Store money (${s.currency}${balance.toLocaleString("en-US")} now).` : "";
  return { ok: true, paid, balance, currency: s.currency, won, line,
    competition: { round: c.round, champion: c.champion != null ? c.teams[c.champion].name : null } };
}

// ── The save ─────────────────────────────────────────────────────────────────

export type CompRow = { id: number; status: string; comp: Competition; startedAt: string };

/** The profile's latest competition (running or finished), or null. */
export function latestCompetition(userId: string): CompRow | null {
  const r = db.select().from(exhibitionCompetitionsTable).where(eq(exhibitionCompetitionsTable.userId, userId)).orderBy(desc(exhibitionCompetitionsTable.id)).limit(1).get();
  if (!r || r.status === "left") return null;
  return { id: r.id, status: r.status, comp: JSON.parse(r.data) as Competition, startedAt: r.startedAt };
}
export function competitionById(userId: string, id: number): CompRow | null {
  const r = db.select().from(exhibitionCompetitionsTable).where(and(eq(exhibitionCompetitionsTable.id, id), eq(exhibitionCompetitionsTable.userId, userId))).get();
  return r ? { id: r.id, status: r.status, comp: JSON.parse(r.data) as Competition, startedAt: r.startedAt } : null;
}

/** Writes the competition (after every match: its auto save). */
export function saveCompetition(id: number, c: Competition) {
  db.update(exhibitionCompetitionsTable).set({ data: JSON.stringify(c), status: c.champion != null ? "done" : "running", updatedAt: new Date().toISOString() })
    .where(eq(exhibitionCompetitionsTable.id, id)).run();
}

/** Starts it: any running one is left, the cash goes back to the starting balance (bought items kept), the first rounds without a person are worked out. */
export function startCompetition(userId: string, input: StartInput, random: () => number = Math.random): CompRow {
  const c = newCompetition(input, random);
  advance(c, random);
  const now = new Date().toISOString();
  db.update(exhibitionCompetitionsTable).set({ status: "left", updatedAt: now })
    .where(and(eq(exhibitionCompetitionsTable.userId, userId), eq(exhibitionCompetitionsTable.status, "running"))).run();
  const s = compSettings();
  if (storeOpen() && s.resetCashAtStart) { walletFor(userId); walletSet(userId, s.startingBalance); }
  const r = db.insert(exhibitionCompetitionsTable).values({ userId, status: c.champion != null ? "done" : "running", data: JSON.stringify(c), startedAt: now, updatedAt: now }).returning().get();
  return { id: r.id, status: r.status, comp: c, startedAt: now };
}
