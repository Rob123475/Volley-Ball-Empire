/**
 * 1.2 D6 (Rob, 23 Nov): the Exhibition Game. Up to four people on one PC, any mix with the AI; two
 * teams (any of the game's 60 continental clubs, or a custom team), their players, names changed at
 * will, the venue, time of day, weather and difficulty. Everything is open and free: every venue,
 * item, cut and print.
 *
 * It touches nothing in a career: no money, no ranking, no injuries. The game is kept in memory
 * only (no database row), the court reads it as it reads a career match (GET /unity/exhibition-state,
 * the same shape as /unity/match-state, with "exhibition": true and the seats).
 *
 * Section 27 step 2 (2 Dec, docs/update-1.2/STORE-PROPOSAL.md): the set-up screen offers the accessories and
 * swimwear prints the profile owns (bought in the Store, or free at the start; everything while the store is
 * closed or the testing switch is on), and the court reports the result (POST /unity/exhibition-result): a game
 * with a person in it pays the profile's Store wallet once, by difficulty and result.
 *
 * Ready for online play later: the whole set-up is one small block of data (ExhibitionSetup) that
 * could be sent to another PC; each player is a seat (a person here, the AI, later a person there).
 *
 * Section 27 step 3 (3 Dec): online against a friend in another house (electron/online.js, pages/exhibition-online.tsx).
 * The host's PC and the friend's PC each POST the same game with "online" set: seat -2 is "a person there" (the
 * friend's whole pair), seat 0 this PC's person's pair. Each PC checks only its own person's players against what its
 * own profile owns (the friend's are his to own), and the four players' ratings travel with the game from the host,
 * so both courts start from the very same numbers even if the two saves' clubs differ. Each PC pays its own person.
 */
import { profileKey, markSaved } from "../utils/exhibition-profiles.js";
import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db, continentalPoolTeamsTable, continentalPoolPlayersTable, CONTINENTS, isContinentKey } from "@workspace/db";
import { pointProbability, sideRating } from "../utils/matchEngine.js";
import { STORE_ITEMS, STORE_SETTINGS, storeOpen, wornFor, splitLens, owns, walletAdd, exhibitionPayFor } from "../utils/store.js";
import { isLegalResult, type SetScore } from "../utils/matchEngine.js";
import { PRINTS, printOption, swimProblem, courtSwimwear, type SwimChoice } from "../utils/prints.js";
import { competitionById, recordCourtResult, saveCompetition } from "../utils/competition.js";

const router = Router();

const TIMES = ["morning", "midday", "sunset", "night"] as const;
const WEATHERS = ["sunny", "windy", "cloudy", "rain"] as const;
const DIFFICULTIES = ["easy", "medium", "hard"] as const;
const CUTS = ["bikini-1", "bikini-2", "bikini-3", "swimsuit-1", "swimsuit-2", "swimsuit-3"] as const;
const HEX = /^#[0-9a-fA-F]{6}$/;
/** The accessories offered on the set-up screen: not the prints (the swimwear has its own choice) and, since 22f
 *  (Rob, 1 Dec), not the shoes: players are barefoot on the sand. The two shoe models stay in the store's list. */
export const onSetUp = (i: { slot: string }) => i.slot !== "print" && i.slot !== "shoes";

/** Section 27 step 3: a player's ratings and looks as the host's PC has them (an online game: both courts use these). */
type SentStats = { speed: number; power: number; defense: number; serve: number; block: number; stamina: number; nationality: string; skinTone: string; age: number };
export type SetupPlayer = {
  poolPlayerId: number; name: string;
  /** Section 27 step 3: set in an online game, from the host's options. */
  stats?: SentStats;
  /** A custom team's swimwear: the cut, plain in one colour or a print (1.2 9b: Rob's) in its colours or colourway. */
  swimwear?: SwimChoice;
  /** Accessories: store items (all free here) in the colour chosen, and for the sunglasses their lens (9a). */
  wear?: { itemId: string; colour: string; lens?: string }[];
};
export type SetupTeam = { poolTeamId: number | null; name: string; primary: string; secondary: string; players: [SetupPlayer, SetupPlayer] };
/** The whole game, as one block of data (it could be sent to another PC as it is). */
export type ExhibitionSetup = {
  home: SetupTeam; away: SetupTeam;
  venue: string; timeOfDay: string; weather: string; difficulty: string;
  /** A1, A2, B1, B2: the person (0-3) at this PC playing each, or -1 for the AI; online, -2 for the friend there. */
  seats: [number, number, number, number];
  /**
   * Section 27 step 3: an online game. role: this PC's (the host plays Home); seed: the match's, decimal (both engines
   * start from it); delay: the steps between a press and its step (Lockstep.cs); aids: each person's (Settings >
   * Controls, the court's "pos=1;sw=1;..." form), home first; friend: his Steam name, for the screens.
   */
  online?: { role: "host" | "guest"; seed: string; delay: number; aids: [string, string]; friend: string };
  /** 1.2 section 5: the commentary team: the sideline reporter on or off, the guest's key (TEAM.json's, as the pick screen read it) or "none". */
  commentary?: { sideline: boolean; guest: string };
};

/** Each game, who set it up (the profile paid for it) and what it paid (once); section 27 step 5: a competition's match, which one. */
const games = new Map<string, { setup: ExhibitionSetup; userId: string | null; paid: { amount: number; balance: number; won: boolean } | null; comp?: { id: number; fixture: number } }>();
// 1.2 sections 39 to 41: the Store key of the Exhibition profile in use (the first profile's is users.id itself)
const userOf = (req: { isAuthenticated(): boolean; user?: { id: string } }) => (req.isAuthenticated() ? profileKey(req.user!.id) : null);

function poolPlayers() {
  return db.select().from(continentalPoolPlayersTable).all();
}

router.get("/exhibition/options", (req, res) => {
  const uid = userOf(req);
  const setUpItems = STORE_ITEMS.filter(onSetUp);
  const items = setUpItems.filter((i) => owns(uid, i.id));
  const prints = PRINTS.filter((p) => owns(uid, `print-${p.id}`));
  const teams = db.select().from(continentalPoolTeamsTable).all();
  const players = poolPlayers();
  res.json({
    teams: teams.map((t) => ({
      id: t.id, name: t.teamName, continent: t.continent, primary: t.primaryColor, secondary: t.secondaryColor,
      players: players.filter((p) => p.poolTeamId === t.id).map((p) => p.id),
    })),
    players: players.map((p) => ({
      id: p.id, name: p.name, nationality: p.nationality, skinTone: p.skinTone, imageUrl: p.imageUrl, age: p.baseAge,
      speed: p.speed, power: p.power, defense: p.defense, serve: p.serve, block: p.block, stamina: p.stamina,
      overall: Math.round((p.speed + p.power + p.defense + p.serve + p.block + p.stamina) / 6),
    })),
    venues: CONTINENTS.map((c) => ({ key: c.key, label: c.label })),
    times: TIMES, weathers: WEATHERS, difficulties: DIFFICULTIES, cuts: CUTS, prints: prints.map(printOption),
    items: items.map((i) => ({ id: i.id, name: i.name, slot: i.slot, picture: i.picture, ...splitLens(i.colour), lenses: i.lenses })),
    // section 27 step 2: how many more are in the Store (the set-up screen points to it), and what a game pays
    inStore: storeOpen() ? { items: setUpItems.length - items.length, prints: PRINTS.length - prints.length } : null,
    pay: storeOpen() ? { currency: STORE_SETTINGS.currency, ...STORE_SETTINGS.exhibitionPay } : null,
    // D4: what the profile bought and wears goes on its first player (when the store is open).
    worn: req.isAuthenticated() && storeOpen()
      ? wornFor(profileKey(req.user.id)).filter(onSetUp).map((w) => ({ itemId: STORE_ITEMS.find((i) => i.unity === w.unity)?.id, ...splitLens(w.colour) }))
      : [],
  });
});

const STAT_KEYS = ["speed", "power", "defense", "serve", "block", "stamina"] as const;
function onlineProblem(s: ExhibitionSetup): string | null {
  const o = s.online;
  if (!o) return null;
  if (o.role !== "host" && o.role !== "guest") return "An online game is the host's or the guest's.";
  if (typeof o.seed !== "string" || !/^[0-9]{1,20}$/.test(o.seed) || BigInt(o.seed) > 18446744073709551615n || BigInt(o.seed) === 0n) return "An online game has a seed.";
  if (!Number.isInteger(o.delay) || o.delay < 1 || o.delay > 30) return "An online game's delay is 1 to 30 steps.";
  if (!Array.isArray(o.aids) || o.aids.length !== 2 || !o.aids.every((a) => typeof a === "string" && /^[a-z=01;]{0,60}$/.test(a))) return "Each person's aids are sent.";
  if (typeof o.friend !== "string" || o.friend.length > 40) return "The friend's name is up to 40 letters.";
  const want = o.role === "host" ? "[0,0,-2,-2]" : "[-2,-2,0,0]";
  if (JSON.stringify(s.seats) !== want) return "Online, each person plays a whole pair: the host Home, the friend Away.";
  for (const p of [...(s.home?.players ?? []), ...(s.away?.players ?? [])]) {
    const st = p.stats;
    if (!st || !STAT_KEYS.every((k) => Number.isInteger(st[k]) && st[k] >= 1 && st[k] <= 100) || typeof st.nationality !== "string" || typeof st.skinTone !== "string" || !Number.isInteger(st.age)) return "Online, each player's ratings come with the game.";
  }
  return null;
}

function invalid(s: ExhibitionSetup, ids: Set<number>, uid: string | null): string | null {
  if (!s?.home || !s?.away) return "Two teams are needed.";
  const why = onlineProblem(s); if (why) return why;
  // online: only this PC's person's players are checked against this save (its pool, its profile's Store)
  const mine = (t: SetupTeam) => !s.online || (t === s.home) === (s.online.role === "host");
  for (const t of [s.home, s.away]) {
    if (typeof t.name !== "string" || !t.name.trim() || t.name.length > 30) return "A team needs a name (up to 30 letters).";
    if (!HEX.test(t.primary ?? "") || !HEX.test(t.secondary ?? "")) return "A team's colours are #rrggbb.";
    if (!Array.isArray(t.players) || t.players.length !== 2) return "A team has two players.";
    for (const p of t.players) {
      if (mine(t) && !ids.has(p.poolPlayerId)) return "No such player.";
      if (typeof p.name !== "string" || !p.name.trim() || p.name.length > 30) return "A player needs a name (up to 30 letters).";
      if (p.swimwear) {
        const why = swimProblem(p.swimwear, CUTS); if (why) return why;
        if (p.swimwear.print !== "plain" && mine(t) && !owns(uid, `print-${p.swimwear.print}`)) return "That print is in the Store.";
      }
      for (const w of p.wear ?? []) {
        const item = STORE_ITEMS.find((i) => i.id === w.itemId && onSetUp(i));
        if (!item || !HEX.test(w.colour)) return "An accessory is an item and a colour.";
        if (w.lens != null && !(item.lenses ?? []).includes(w.lens)) return "Sunglasses' lenses are one of their tints.";
        if (mine(t) && !owns(uid, item.id)) return `The ${item.name} is in the Store.`;
      }
    }
  }
  const all = [...s.home.players, ...s.away.players].map((p) => p.poolPlayerId);
  if (new Set(all).size !== 4) return "Four different players.";
  if (!isContinentKey(s.venue)) return "No such venue.";
  if (!TIMES.includes(s.timeOfDay as never) || !WEATHERS.includes(s.weather as never) || !DIFFICULTIES.includes(s.difficulty as never)) return "Pick a time, a weather and a difficulty.";
  if (!Array.isArray(s.seats) || s.seats.length !== 4 || !s.seats.every((x) => Number.isInteger(x) && x >= (s.online ? -2 : -1) && x <= 3)) return "Each player is a person (1-4) or the AI.";
  const people = [...new Set(s.seats.filter((x) => x >= 0))].sort();
  if (people.some((p, i) => p !== i)) return "People are numbered from 1 with none missed.";
  if (s.commentary && (typeof s.commentary.sideline !== "boolean" || typeof s.commentary.guest !== "string" || !/^[a-z0-9-]{1,24}$/.test(s.commentary.guest))) return "The commentary is a guest (or none) and the sideline reporter on or off.";
  return null;
}

/** A game set up and kept for the court; section 27 step 5: a competition's match too (routes/competition.ts). */
export function startExhibitionGame(setup: ExhibitionSetup, uid: string | null, comp?: { id: number; fixture: number }): { id: string } | { error: string } {
  const err = invalid(setup, new Set(poolPlayers().map((p) => p.id)), uid);
  if (err) return { error: err };
  const id = randomUUID();
  games.set(id, { setup, userId: uid, paid: null, ...(comp ? { comp } : {}) });
  while (games.size > 20) games.delete(games.keys().next().value!);   // only the latest few are kept
  return { id };
}

router.post("/exhibition", (req, res) => {
  const r = startExhibitionGame(req.body as ExhibitionSetup, userOf(req));
  if ("error" in r) { res.status(400).json({ error: r.error }); return; }
  res.json({ id: r.id });
});

/** The court's view of an exhibition: /unity/match-state's shape, with the seats and what each player wears. */
router.get("/unity/exhibition-state", (req, res) => {
  const s = games.get(String(req.query.id ?? ""))?.setup;
  if (!s) { res.status(404).json({ error: "No such exhibition game." }); return; }
  const pool = new Map(poolPlayers().map((p) => [p.id, p]));
  const player = (t: SetupTeam, sp: SetupPlayer) => {
    // section 27 step 3: online, the host's numbers (both courts the same); otherwise this save's pool
    const p = sp.stats && s.online ? { ...sp.stats, id: sp.poolPlayerId, imageUrl: null, baseAge: sp.stats.age } : pool.get(sp.poolPlayerId)!;
    return {
      id: p.id, name: sp.name.trim(), nationality: p.nationality, team: t.name.trim(), position: "",
      speed: p.speed, power: p.power, defense: p.defense, serve: p.serve, block: p.block, stamina: p.stamina,
      overall: Math.round((p.speed + p.power + p.defense + p.serve + p.block + p.stamina) / 6),
      morale: 75, fatigue: 0, fitness: 100, injured: false, injuryStatus: null, age: p.baseAge, height: 0,
      primaryColor: t.primary, secondaryColor: t.secondary, skinTone: p.skinTone,
      swimwear: sp.swimwear && t.poolTeamId == null ? courtSwimwear(sp.swimwear) : null,
      wear: (sp.wear ?? []).map((w) => ({ part: STORE_ITEMS.find((i) => i.id === w.itemId)!.unity, colour: w.colour, lens: w.lens ?? null })),
    };
  };
  const rated = (t: SetupTeam) => t.players.map((sp) => (sp.stats && s.online ? sp.stats : pool.get(sp.poolPlayerId)!));
  res.json({
    matchId: 0, exhibition: true,
    venue: `Exhibition · ${CONTINENTS.find((c) => c.key === s.venue)?.label ?? s.venue}`,
    continent: s.venue, timeOfDay: s.timeOfDay, weather: s.weather,
    homeTeam: s.home.name.trim(), awayTeam: s.away.name.trim(), homeScore: 0, awayScore: 0,
    pointChanceHome: pointProbability(sideRating(rated(s.home)), sideRating(rated(s.away))),
    players: [...s.home.players.map((p) => player(s.home, p)), ...s.away.players.map((p) => player(s.away, p))],
    gameDifficulty: s.difficulty,
    exhibitionSeats: s.seats,
    commentary: { sideline: s.commentary?.sideline ?? true, guest: s.commentary && s.commentary.guest !== "none" ? s.commentary.guest : "" },
    manualAllowed: s.seats.some((x) => x >= 0),
    // section 27 step 3: the court plays it in lockstep with the friend's (Lockstep.cs)
    online: s.online ? { role: s.online.role, seed: s.online.seed, delay: s.online.delay, aidsHome: s.online.aids[0], aidsAway: s.online.aids[1], friend: s.online.friend } : null,
  });
});

/**
 * Section 27 step 2: POST /unity/exhibition-result { exhibitionId, sets: [{home,away}, ...] }, from the court when an
 * exhibition ends. A game with a person in it pays the Store wallet of the profile that set it up, once: the
 * settings file's figure for its difficulty and for the result of person 1's pair. Nothing else changes (no career).
 * Answers what it paid, so the result box can say so; sent twice, the second pays nothing more.
 */
router.post("/unity/exhibition-result", (req, res) => {
  const body = (req.body ?? {}) as { exhibitionId?: unknown; sets?: unknown };
  const g = games.get(String(body.exhibitionId ?? ""));
  if (!g) { res.status(404).json({ error: "No such exhibition game." }); return; }
  const sets: SetScore[] = Array.isArray(body.sets) ? (body.sets as { home?: unknown; away?: unknown }[]).map((x) => ({ home: Number(x?.home), away: Number(x?.away) })) : [];
  if (!sets.length || !sets.every((x) => Number.isInteger(x.home) && Number.isInteger(x.away)) || !isLegalResult(sets)) {
    res.status(400).json({ error: "Not a legal best-of-3-to-11 result (win by 2)." }); return;
  }
  const currency = STORE_SETTINGS.currency;
  if (g.paid) { res.json({ ok: true, alreadyPaid: true, paid: g.paid.amount, balance: g.paid.balance, currency, won: g.paid.won }); return; }
  // section 27 step 5: a competition's match: its result into the competition (which pays each person's team), saved
  if (g.comp) {
    const row = g.userId ? competitionById(g.userId, g.comp.id) : null;
    if (!row || row.status !== "running") { res.json({ ok: true, paid: 0, currency, why: "the competition is over or was left" }); return; }
    const r = recordCourtResult(row.comp, g.userId, g.comp.fixture, sets);
    if (!r.ok) { res.status(409).json({ error: r.error }); return; }
    saveCompetition(row.id, row.comp);
    g.paid = { amount: r.paid, balance: r.balance, won: r.won };
    res.json(r); return;
  }
  const homeWon = sets.filter((x) => x.home > x.away).length * 2 > sets.length;
  // person 1's pair: the side with seat 0 (A1, A2 home; B1, B2 away); no person in the game, nothing paid
  const p1 = g.setup.seats.indexOf(0);
  if (p1 < 0 || !g.userId || !storeOpen()) {
    res.json({ ok: true, paid: 0, currency, why: p1 < 0 ? "the AI played itself" : !g.userId ? "no profile" : "the store is closed" }); return;
  }
  const won = (p1 < 2) === homeWon;
  const amount = exhibitionPayFor(g.setup.difficulty, won);
  const balance = walletAdd(g.userId, amount).balance;
  markSaved(g.userId, "a match");   // section 39b: it saves by itself after a match
  g.paid = { amount, balance, won };
  res.json({ ok: true, paid: amount, balance, currency, won });
});

export default router;
