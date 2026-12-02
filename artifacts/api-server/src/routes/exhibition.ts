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
 */
import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db, continentalPoolTeamsTable, continentalPoolPlayersTable, CONTINENTS, isContinentKey } from "@workspace/db";
import { pointProbability, sideRating } from "../utils/matchEngine.js";
import { STORE_ITEMS, STORE_SETTINGS, storeOpen, wornFor, splitLens, owns, walletAdd, exhibitionPayFor } from "../utils/store.js";
import { isLegalResult, type SetScore } from "../utils/matchEngine.js";
import { PRINTS, printOption, swimProblem, courtSwimwear, type SwimChoice } from "../utils/prints.js";

const router = Router();

const TIMES = ["morning", "midday", "sunset", "night"] as const;
const WEATHERS = ["sunny", "windy", "cloudy", "rain"] as const;
const DIFFICULTIES = ["easy", "medium", "hard"] as const;
const CUTS = ["bikini-1", "bikini-2", "bikini-3", "swimsuit-1", "swimsuit-2", "swimsuit-3"] as const;
const HEX = /^#[0-9a-fA-F]{6}$/;
/** The accessories offered on the set-up screen: not the prints (the swimwear has its own choice) and, since 22f
 *  (Rob, 1 Dec), not the shoes: players are barefoot on the sand. The two shoe models stay in the store's list. */
const onSetUp = (i: { slot: string }) => i.slot !== "print" && i.slot !== "shoes";

type SetupPlayer = {
  poolPlayerId: number; name: string;
  /** A custom team's swimwear: the cut, plain in one colour or a print (1.2 9b: Rob's) in its colours or colourway. */
  swimwear?: SwimChoice;
  /** Accessories: store items (all free here) in the colour chosen, and for the sunglasses their lens (9a). */
  wear?: { itemId: string; colour: string; lens?: string }[];
};
type SetupTeam = { poolTeamId: number | null; name: string; primary: string; secondary: string; players: [SetupPlayer, SetupPlayer] };
/** The whole game, as one block of data (it could be sent to another PC as it is). */
export type ExhibitionSetup = {
  home: SetupTeam; away: SetupTeam;
  venue: string; timeOfDay: string; weather: string; difficulty: string;
  /** A1, A2, B1, B2: the person (0-3) at this PC playing each, or -1 for the AI. */
  seats: [number, number, number, number];
  /** 1.2 section 5: the commentary team: the sideline reporter on or off, the guest's key (TEAM.json's, as the pick screen read it) or "none". */
  commentary?: { sideline: boolean; guest: string };
};

/** Each game, who set it up (the profile paid for it) and what it paid (once). */
const games = new Map<string, { setup: ExhibitionSetup; userId: string | null; paid: { amount: number; balance: number; won: boolean } | null }>();
const userOf = (req: { isAuthenticated(): boolean; user?: { id: string } }) => (req.isAuthenticated() ? req.user!.id : null);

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
      ? wornFor(req.user.id).filter(onSetUp).map((w) => ({ itemId: STORE_ITEMS.find((i) => i.unity === w.unity)?.id, ...splitLens(w.colour) }))
      : [],
  });
});

function invalid(s: ExhibitionSetup, ids: Set<number>, uid: string | null): string | null {
  if (!s?.home || !s?.away) return "Two teams are needed.";
  for (const t of [s.home, s.away]) {
    if (typeof t.name !== "string" || !t.name.trim() || t.name.length > 30) return "A team needs a name (up to 30 letters).";
    if (!HEX.test(t.primary ?? "") || !HEX.test(t.secondary ?? "")) return "A team's colours are #rrggbb.";
    if (!Array.isArray(t.players) || t.players.length !== 2) return "A team has two players.";
    for (const p of t.players) {
      if (!ids.has(p.poolPlayerId)) return "No such player.";
      if (typeof p.name !== "string" || !p.name.trim() || p.name.length > 30) return "A player needs a name (up to 30 letters).";
      if (p.swimwear) {
        const why = swimProblem(p.swimwear, CUTS); if (why) return why;
        if (p.swimwear.print !== "plain" && !owns(uid, `print-${p.swimwear.print}`)) return "That print is in the Store.";
      }
      for (const w of p.wear ?? []) {
        const item = STORE_ITEMS.find((i) => i.id === w.itemId && onSetUp(i));
        if (!item || !HEX.test(w.colour)) return "An accessory is an item and a colour.";
        if (w.lens != null && !(item.lenses ?? []).includes(w.lens)) return "Sunglasses' lenses are one of their tints.";
        if (!owns(uid, item.id)) return `The ${item.name} is in the Store.`;
      }
    }
  }
  const all = [...s.home.players, ...s.away.players].map((p) => p.poolPlayerId);
  if (new Set(all).size !== 4) return "Four different players.";
  if (!isContinentKey(s.venue)) return "No such venue.";
  if (!TIMES.includes(s.timeOfDay as never) || !WEATHERS.includes(s.weather as never) || !DIFFICULTIES.includes(s.difficulty as never)) return "Pick a time, a weather and a difficulty.";
  if (!Array.isArray(s.seats) || s.seats.length !== 4 || !s.seats.every((x) => Number.isInteger(x) && x >= -1 && x <= 3)) return "Each player is a person (1-4) or the AI.";
  const people = [...new Set(s.seats.filter((x) => x >= 0))].sort();
  if (people.some((p, i) => p !== i)) return "People are numbered from 1 with none missed.";
  if (s.commentary && (typeof s.commentary.sideline !== "boolean" || typeof s.commentary.guest !== "string" || !/^[a-z0-9-]{1,24}$/.test(s.commentary.guest))) return "The commentary is a guest (or none) and the sideline reporter on or off.";
  return null;
}

router.post("/exhibition", (req, res) => {
  const setup = req.body as ExhibitionSetup;
  const uid = userOf(req);
  const err = invalid(setup, new Set(poolPlayers().map((p) => p.id)), uid);
  if (err) { res.status(400).json({ error: err }); return; }
  const id = randomUUID();
  games.set(id, { setup, userId: uid, paid: null });
  while (games.size > 20) games.delete(games.keys().next().value!);   // only the latest few are kept
  res.json({ id });
});

/** The court's view of an exhibition: /unity/match-state's shape, with the seats and what each player wears. */
router.get("/unity/exhibition-state", (req, res) => {
  const s = games.get(String(req.query.id ?? ""))?.setup;
  if (!s) { res.status(404).json({ error: "No such exhibition game." }); return; }
  const pool = new Map(poolPlayers().map((p) => [p.id, p]));
  const player = (t: SetupTeam, sp: SetupPlayer) => {
    const p = pool.get(sp.poolPlayerId)!;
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
  const rated = (t: SetupTeam) => t.players.map((sp) => pool.get(sp.poolPlayerId)!);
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
  const homeWon = sets.filter((x) => x.home > x.away).length * 2 > sets.length;
  // person 1's pair: the side with seat 0 (A1, A2 home; B1, B2 away); no person in the game, nothing paid
  const p1 = g.setup.seats.indexOf(0);
  if (p1 < 0 || !g.userId || !storeOpen()) {
    res.json({ ok: true, paid: 0, currency, why: p1 < 0 ? "the AI played itself" : !g.userId ? "no profile" : "the store is closed" }); return;
  }
  const won = (p1 < 2) === homeWon;
  const amount = exhibitionPayFor(g.setup.difficulty, won);
  const balance = walletAdd(g.userId, amount).balance;
  g.paid = { amount, balance, won };
  res.json({ ok: true, paid: amount, balance, currency, won });
});

export default router;
