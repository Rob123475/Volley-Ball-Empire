/**
 * 1.2 section 27 step 5 (28c): the Exhibition competition's pages' server (utils/competition.ts has the rules).
 *   GET  /competition            the settings' figures and the profile's latest competition as the pages show it
 *   POST /competition/start      a new one (the cash goes back to the starting balance; bought items kept)
 *   POST /competition/squad      a person's team's two starters for its next match (the third is the reserve)
 *   POST /competition/play       the next match with a person in it, set up for the court (an Exhibition game)
 * The court reports the result as for any Exhibition (POST /unity/exhibition-result, routes/exhibition.ts), which
 * records it here, pays and saves.
 */
import { profileKey } from "../utils/exhibition-profiles.js";
import { Router } from "express";
import { db, continentalPoolTeamsTable, continentalPoolPlayersTable, CONTINENTS, isContinentKey } from "@workspace/db";
import {
  compSettings, latestCompetition, startCompetition, saveCompetition, standings, waiting, fixtureAt, lineup, injuryOf,
  COMP_TIMES, COMP_WEATHERS, COMP_DIFFICULTIES, type Competition, type CompFixture, type StartInput,
} from "../utils/competition.js";
import { STORE_ITEMS, storeOpen, owns, walletFor, wornFor, splitLens } from "../utils/store.js";
import { swimProblem } from "../utils/prints.js";
import { startExhibitionGame, onSetUp, type ExhibitionSetup, type SetupPlayer, type SetupTeam } from "./exhibition.js";

const router = Router();
const HEX = /^#[0-9a-fA-F]{6}$/;
const CUTS = ["bikini-1", "bikini-2", "bikini-3", "swimsuit-1", "swimsuit-2", "swimsuit-3"];

const venueLabel = (k: string) => CONTINENTS.find((c) => c.key === k)?.label ?? k;

/** The competition as the pages show it: names, the table, each round's matches, who is injured, what it paid. */
function view(userId: string, id: number, status: string, c: Competition) {
  const players = new Map(db.select().from(continentalPoolPlayersTable).all().map((p) => [p.id, p]));
  const fx = (f: CompFixture, i: number) => ({
    index: i, round: f.round, home: f.home, away: f.away, venue: f.venue, venueLabel: venueLabel(f.venue), timeOfDay: f.timeOfDay, weather: f.weather,
    sets: f.sets, by: f.by, person: c.teams[f.home].person != null || c.teams[f.away].person != null,
  });
  const next = waiting(c);
  return {
    id, status, difficulty: c.difficulty, mode: c.mode, rounds: c.rounds, round: c.round,
    teams: c.teams.map((t, i) => {
      const up = lineup(c, i);
      return {
        index: i, name: t.name, primary: t.primary, secondary: t.secondary, person: t.person, poolTeamId: t.poolTeamId,
        starters: t.starters,
        squad: t.squad.map((p, k) => {
          const pp = players.get(p.poolPlayerId);
          const inj = injuryOf(c, p.poolPlayerId);
          return { poolPlayerId: p.poolPlayerId, name: p.name, imageUrl: pp?.imageUrl ?? null,
            overall: pp ? Math.round((pp.speed + pp.power + pp.defense + pp.serve + pp.block + pp.stamina) / 6) : null,
            plays: up.includes(k), injury: inj ? { name: inj.name, back: inj.outUntil + 1 > c.rounds ? "final" : `round ${inj.outUntil + 1}` } : null };
        }),
      };
    }),
    table: standings(c),
    fixtures: c.fixtures.map(fx),
    final: c.final ? fx(c.final, -1) : null,
    next: next.map((i) => fx(fixtureAt(c, i)!, i)),
    injuries: c.injuries.map((i) => ({ ...i, name: i.name, player: c.teams[i.team].squad.find((p) => p.poolPlayerId === i.poolPlayerId)?.name ?? "" })),
    earned: c.earned, earnedTotal: c.earned.reduce((a, e) => a + e.amount, 0),
    champion: c.champion, runnerUp: c.runnerUp,
    balance: storeOpen() ? walletFor(userId).balance : null,
  };
}

router.get("/competition", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const s = compSettings();
  const row = latestCompetition(profileKey(req.user.id));
  res.json({ settings: { ...s, storeOpen: storeOpen() }, competition: row ? view(profileKey(req.user.id), row.id, row.status, row.comp) : null });
});

function startProblem(b: StartInput, uid: string): string | null {
  if (!b || typeof b !== "object") return "Nothing sent.";
  if (!COMP_DIFFICULTIES.includes(b.difficulty as never)) return "Pick a difficulty.";
  if (!["one", "same", "each"].includes(b.mode)) return "One person, two on one team, or two with a team each.";
  if (b.venue !== "tour" && !isContinentKey(b.venue)) return "No such venue.";
  if (b.timeOfDay !== "mix" && !COMP_TIMES.includes(b.timeOfDay as never)) return "Pick a time of day.";
  if (!COMP_WEATHERS.includes(b.weather as never)) return "Pick the weather.";
  if (b.commentary && (typeof b.commentary.sideline !== "boolean" || typeof b.commentary.guest !== "string" || !/^[a-z0-9-]{1,24}$/.test(b.commentary.guest))) return "The commentary is a guest (or none) and the sideline reporter on or off.";
  if (!Array.isArray(b.teams) || b.teams.length !== (b.mode === "each" ? 2 : 1)) return b.mode === "each" ? "Two teams, one for each of you." : "One team.";
  const ids = new Set(db.select({ id: continentalPoolPlayersTable.id }).from(continentalPoolPlayersTable).all().map((p) => p.id));
  const clubs = new Set(db.select({ id: continentalPoolTeamsTable.id }).from(continentalPoolTeamsTable).all().map((t) => t.id));
  const all: number[] = [];
  for (const t of b.teams) {
    if (t.poolTeamId != null && !clubs.has(t.poolTeamId)) return "No such club.";
    if (typeof t.name !== "string" || !t.name.trim() || t.name.length > 30) return "A team needs a name (up to 30 letters).";
    if (!HEX.test(t.primary ?? "") || !HEX.test(t.secondary ?? "")) return "A team's colours are #rrggbb.";
    if (t.swimwear) {
      const why = swimProblem(t.swimwear, CUTS as never); if (why) return why;
      if (t.swimwear.print !== "plain" && !owns(uid, `print-${t.swimwear.print}`)) return "That print is in the Store.";
    }
    if (!Array.isArray(t.squad) || t.squad.length !== 3) return "A squad is two players and a reserve.";
    for (const p of t.squad) {
      if (!ids.has(p?.poolPlayerId)) return "No such player.";
      if (typeof p.name !== "string" || !p.name.trim() || p.name.length > 30) return "A player needs a name (up to 30 letters).";
      all.push(p.poolPlayerId);
    }
  }
  if (new Set(all).size !== all.length) return "Each player is in one squad once.";
  if (b.teams.length === 2 && b.teams[0].poolTeamId != null && b.teams[0].poolTeamId === b.teams[1].poolTeamId) return "Two different clubs.";
  return null;
}

router.post("/competition/start", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const b = req.body as StartInput;
  const why = startProblem(b, profileKey(req.user.id));
  if (why) { res.status(400).json({ error: why }); return; }
  try {
    const row = startCompetition(profileKey(req.user.id), b);
    res.json({ competition: view(profileKey(req.user.id), row.id, row.status, row.comp) });
  } catch (e) { res.status(400).json({ error: (e as Error).message }); }
});

router.post("/competition/squad", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { team, starters } = (req.body ?? {}) as { team?: number; starters?: number[] };
  const row = latestCompetition(profileKey(req.user.id));
  if (!row || row.status !== "running") { res.status(404).json({ error: "No competition running." }); return; }
  const t = row.comp.teams[Number(team)];
  if (!t || t.person == null) { res.status(400).json({ error: "Only your own team's squad." }); return; }
  if (!Array.isArray(starters) || starters.length !== 2 || !starters.every((i) => [0, 1, 2].includes(i)) || starters[0] === starters[1]) { res.status(400).json({ error: "Two of the three start." }); return; }
  t.starters = [starters[0], starters[1]];
  saveCompetition(row.id, row.comp);
  res.json({ competition: view(profileKey(req.user.id), row.id, row.status, row.comp) });
});

/** The next match with a person in it, set up as an Exhibition game for the court. */
router.post("/competition/play", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const uid = profileKey(req.user.id);
  const row = latestCompetition(uid);
  if (!row || row.status !== "running") { res.status(404).json({ error: "No competition running." }); return; }
  const c = row.comp;
  const want = req.body?.fixture != null ? Number(req.body.fixture) : null;
  const list = waiting(c);
  const index = want != null && list.includes(want) ? want : list[0];
  if (index == null) { res.status(409).json({ error: "No match waits for you." }); return; }
  const f = fixtureAt(c, index)!;
  // what the profile wears (the Inventory's "worn"), on every player of the people's teams
  const worn = storeOpen() ? wornFor(uid).filter(onSetUp).flatMap((w) => {
    const item = STORE_ITEMS.find((i) => i.unity === w.unity);
    if (!item) return [];
    const { colour, lens } = splitLens(w.colour);
    return [{ itemId: item.id, colour, ...(lens ? { lens } : {}) }];
  }) : [];
  const team = (ti: number): SetupTeam => {
    const t = c.teams[ti];
    const pair = lineup(c, ti, f.round).map((k): SetupPlayer => ({
      poolPlayerId: t.squad[k].poolPlayerId, name: t.squad[k].name,
      ...(t.poolTeamId == null && t.swimwear ? { swimwear: t.swimwear } : {}),
      ...(t.person != null ? { wear: worn.filter((w) => owns(uid, w.itemId)) } : {}),
    }));
    return { poolTeamId: t.poolTeamId, name: t.name, primary: t.primary, secondary: t.secondary, players: [pair[0], pair[1]] };
  };
  // who plays: one person (seat 0) for a person's team; two on one team (0 and 1); two with a team each: 0 and 1 when
  // they meet, else whoever's team it is takes seat 0 (all the pads work for one person)
  const ph = c.teams[f.home].person, pa = c.teams[f.away].person;
  const seatsFor = (p: number | null, other: number | null): [number, number] => {
    if (p == null) return [-1, -1];
    if (c.mode === "same") return [0, 1];
    return [other != null ? p : 0, -1];
  };
  const seats = [...seatsFor(ph, pa), ...seatsFor(pa, ph)] as [number, number, number, number];
  const setup: ExhibitionSetup = {
    home: team(f.home), away: team(f.away), venue: f.venue, timeOfDay: f.timeOfDay, weather: f.weather, difficulty: c.difficulty, seats,
    ...(c.commentary ? { commentary: c.commentary } : {}),
  };
  const r = startExhibitionGame(setup, uid, { id: row.id, fixture: index });
  if ("error" in r) { res.status(400).json({ error: r.error }); return; }
  c.playing = { exhibitionId: r.id, fixture: index };
  saveCompetition(row.id, c);
  res.json({ exhibitionId: r.id, fixture: index });
});

export default router;
