/**
 * 1.2 D6 (Rob, 23 Nov): the Exhibition Game's pick screen, from the title screen's pill.
 *
 * Two teams (any of the game's 60 continental clubs, or a custom team) and their two players each,
 * names changed at will; who plays each player (the AI, or person 1-4 on this PC: the keyboard and
 * up to three pads); the venue, time of day, weather and difficulty. A custom team has no club's
 * colours, so its swimwear is free: a cut, plain in a colour, or one of Rob's prints (1.2 9b) in
 * colours of the player's own (a print of three colours or fewer) or as he painted it. Every
 * venue, item, cut and print is open and free here. What the profile bought in the Store and wears
 * goes on the home team's first player to start with.
 *
 * The game touches nothing in a career. It goes to the server as one block of data (the same block
 * online play would send to another PC), and the court plays it.
 */
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Play, Users, ShoppingBag, Globe, Trophy, FolderOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useProfiles, profilePost, profileLine, ProfilesPanel, type Profiles } from "@/components/exhibition-profiles";
import { ColourPicker } from "@/components/colour-picker";
import { ONLINE_ON, COMPETITION_ON } from "@/lib/features";

export type Player = { id: number; name: string; nationality: string; skinTone: string; imageUrl: string | null; overall: number };
export type Team = { id: number; name: string; continent: string; primary: string; secondary: string; players: number[] };
type Item = { id: string; name: string; slot: string; picture: string; colour: string; lens: string | null; lenses?: string[] };
/** 1.2 9a: an accessory as worn: its colour, and for the sunglasses the lens tint. */
type Worn = { itemId: string; colour: string; lens?: string };
export type Options = {
  teams: Team[]; players: Player[]; venues: { key: string; label: string }[];
  times: string[]; weathers: string[]; difficulties: string[]; cuts: string[]; prints: PrintOpt[]; items: Item[];
  worn: (Worn & { lens: string | null })[];
  /** Section 27 step 2: how many more accessories and prints are in the Store (null: the store is closed), and what a game pays. */
  inStore: { items: number; prints: number } | null;
  pay: ({ currency: string } & Record<string, { win: number; loss: number } | string>) | null;
};
/** 1.2 9b: one of Rob's prints: its own colours (the player's to change; none: as painted), or its colourways. */
type PrintOpt = { id: string; name: string; picture: string; colours: string[]; colourways?: { id: string; name: string; picture: string }[] };
/** A custom team's swimwear: plain in one colour, or a print in its colours (or a colourway). */
type Swim = { cut: string; print: string; colours: string[]; colourway?: string };
export type PickPlayer = { poolPlayerId: number; name: string; seat: number; swimwear: Swim; wear: Worn[] };
export type PickTeam = { poolTeamId: number | null; name: string; primary: string; secondary: string; players: [PickPlayer, PickPlayer] };

const SEATS = [{ v: -1, label: "AI" }, { v: 0, label: "Person 1 (white ring)" }, { v: 1, label: "Person 2 (orange ring)" }, { v: 2, label: "Person 3 (green ring)" }, { v: 3, label: "Person 4 (pink ring)" }];
/** 1.2 section 28b (Rob, 2 Dec: "2 players 2 controllers 1 pc"): the usual ways to share the court, one click each (seats home 1, home 2, away 1, away 2). */
const WHO_PLAYS: { key: string; label: string; seats: [number, number, number, number] }[] = [
  { key: "one", label: "Just me", seats: [0, -1, -1, -1] },
  { key: "same", label: "Two of us, same team", seats: [0, 1, -1, -1] },
  { key: "each", label: "Two of us, a team each", seats: [0, -1, 1, -1] },
  { key: "watch", label: "Watch the AI", seats: [-1, -1, -1, -1] },
];
const CUT_LABEL: Record<string, string> = { "bikini-1": "Bikini 1 (with wrap)", "bikini-2": "Bikini 2", "bikini-3": "Bikini 3", "swimsuit-1": "Swimsuit 1", "swimsuit-2": "Swimsuit 2", "swimsuit-3": "Swimsuit 3" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const LENS_LABEL: Record<string, string> = { black: "Black lenses", brown: "Brown lenses", "blue-mirror": "Blue mirror", amber: "Amber lenses", rose: "Rose lenses" };
const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";

function playerFor(p: Player, seat: number): PickPlayer {
  return { poolPlayerId: p.id, name: p.name, seat, swimwear: { cut: "bikini-2", print: "plain", colours: ["#1e2a78"] }, wear: [] };
}
/** 1.2 section 39b: a profile's saved team, as far as it still fits (players and clubs there, only items and prints it owns). */
function restoreTeam(t: unknown, o: Options): PickTeam | null {
  const x = t as PickTeam | null;
  if (!x || !Array.isArray(x.players) || x.players.length !== 2 || typeof x.name !== "string") return null;
  if (x.poolTeamId != null && !o.teams.some((y) => y.id === x.poolTeamId)) return null;
  const items = new Set(o.items.map((i) => i.id)), prints = new Set(o.prints.map((p) => p.id));
  const players = x.players.map((p) => {
    if (!p || !o.players.some((y) => y.id === p.poolPlayerId)) return null;
    const sw = p.swimwear && o.cuts.includes(p.swimwear.cut) && (p.swimwear.print === "plain" || prints.has(p.swimwear.print)) && Array.isArray(p.swimwear.colours)
      ? p.swimwear : { cut: o.cuts.includes(p.swimwear?.cut) ? p.swimwear.cut : "bikini-2", print: "plain", colours: [p.swimwear?.colours?.[0] ?? "#1e2a78"] };
    return { ...p, seat: Number.isInteger(p.seat) && p.seat >= -1 && p.seat <= 3 ? p.seat : -1, swimwear: sw, wear: (Array.isArray(p.wear) ? p.wear : []).filter((w) => items.has(w.itemId)) };
  });
  if (players.some((p) => !p)) return null;
  return { ...x, players: players as [PickPlayer, PickPlayer] };
}
type SavedSetup = { home: PickTeam; away: PickTeam; venue: string; time: string; weather: string; difficulty: string; guest: string | null; sideline: boolean };
const SEEN = (id: number) => `vbe-exhibition-saved-seen-${id}`;
const pill = "h-12 min-w-[8.5rem] rounded-full px-7 text-base font-bold text-white shadow-md";

export function teamFrom(t: Team, players: Player[], seats: [number, number]): PickTeam {
  const [a, b] = t.players.map((id) => players.find((p) => p.id === id)!);
  return { poolTeamId: t.id, name: t.name, primary: t.primary, secondary: t.secondary, players: [playerFor(a, seats[0]), playerFor(b, seats[1])] };
}

function PlayerPicker({ o, team, idx, onChange, taken, noSeat }: { o: Options; team: PickTeam; idx: 0 | 1; onChange: (p: PickPlayer) => void; taken: Set<number>; noSeat?: boolean }) {
  const p = team.players[idx];
  const custom = team.poolTeamId == null;
  const bySlot = useMemo(() => o.items.reduce<Record<string, Item[]>>((m, i) => { (m[i.slot] ??= []).push(i); return m; }, {}), [o.items]);
  const worn = (slot: string) => p.wear.find((w) => o.items.find((i) => i.id === w.itemId)?.slot === slot);
  const setWear = (slot: string, itemId: string, colour?: string, lens?: string) => {
    const rest = p.wear.filter((w) => o.items.find((i) => i.id === w.itemId)?.slot !== slot);
    const item = o.items.find((i) => i.id === itemId);
    onChange({ ...p, wear: item ? [...rest, { itemId, colour: colour ?? item.colour, ...(item.lenses ? { lens: lens ?? item.lens ?? item.lenses[0] } : {}) }] : rest });
  };
  const pl = o.players.find((x) => x.id === p.poolPlayerId);
  const print = o.prints.find((x) => x.id === p.swimwear.print);
  const pickPrint = (id: string) => {
    const np = o.prints.find((x) => x.id === id);
    onChange({ ...p, swimwear: np ? { cut: p.swimwear.cut, print: id, colours: [...np.colours], ...(np.colourways ? { colourway: np.colourways[0].id } : {}) }
                                  : { cut: p.swimwear.cut, print: "plain", colours: [p.swimwear.colours[0] ?? "#1e2a78"] } });
  };
  const setColour = (i: number, hex: string) => onChange({ ...p, swimwear: { ...p.swimwear, colours: p.swimwear.colours.map((c, j) => (j === i ? hex : c)) } });
  return (
    <div className="space-y-2 rounded-lg border p-3" data-testid={`ex-player-${idx}`}>
      <div className="flex items-center gap-3">
        {pl?.imageUrl && <img src={pl.imageUrl} alt="" className="h-12 w-12 rounded-md object-cover" />}
        <div className={`grid flex-1 gap-2 ${noSeat ? "grid-cols-1" : "grid-cols-2"}`}>
          <select className={selectClass} value={p.poolPlayerId} aria-label="Player"
            onChange={(e) => { const np = o.players.find((x) => x.id === Number(e.target.value))!; onChange({ ...p, poolPlayerId: np.id, name: np.name }); }}>
            {o.players.filter((x) => x.id === p.poolPlayerId || !taken.has(x.id)).map((x) => <option key={x.id} value={x.id}>{x.name} ({x.overall})</option>)}
          </select>
          {!noSeat && (
            <select className={selectClass} value={p.seat} aria-label="Who plays her" onChange={(e) => onChange({ ...p, seat: Number(e.target.value) })}>
              {SEATS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
            </select>
          )}
        </div>
      </div>
      <Input value={p.name} maxLength={30} aria-label="Her name" onChange={(e) => onChange({ ...p, name: e.target.value })} />
      {custom && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <select className={selectClass} value={p.swimwear.cut} aria-label="Cut" onChange={(e) => onChange({ ...p, swimwear: { ...p.swimwear, cut: e.target.value } })}>
              {o.cuts.map((c) => <option key={c} value={c}>{CUT_LABEL[c] ?? c}</option>)}
            </select>
            <select className={selectClass} value={p.swimwear.print} aria-label="Print" onChange={(e) => pickPrint(e.target.value)}>
              <option value="plain">Plain</option>
              {o.prints.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2" data-testid={`ex-swim-colours-${idx}`}>
            {print && <img src={print.colourways?.find((c) => c.id === p.swimwear.colourway)?.picture ?? print.picture} alt={print.name} className="h-9 w-16 rounded border object-cover" />}
            {p.swimwear.colours.map((c, i) => <ColourPicker key={i} value={c} label={`Swimwear colour ${i + 1}`} onChange={(hex) => setColour(i, hex)} />)}
            {print?.colourways && (
              <select className={`${selectClass} w-auto`} value={p.swimwear.colourway} aria-label="Colourway" onChange={(e) => onChange({ ...p, swimwear: { ...p.swimwear, colourway: e.target.value } })}>
                {print.colourways.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
            {print && print.colours.length === 0 && !print.colourways && <span className="text-xs text-muted-foreground">As Rob painted it</span>}
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Object.entries(bySlot).map(([slot, items]) => {
          const w = worn(slot);
          return (
            <div key={slot} className="flex items-center gap-1">
              <select className={selectClass} value={w?.itemId ?? ""} aria-label={slot} onChange={(e) => setWear(slot, e.target.value)}>
                <option value="">{cap(slot === "legpiece" ? "leg piece" : slot)}: none</option>
                {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
              {w && <ColourPicker value={w.colour} label={`${slot} colour`} onChange={(hex) => setWear(slot, w.itemId, hex, w.lens)} />}
              {w?.lens && (
                <select className={`${selectClass} w-auto shrink-0`} value={w.lens} aria-label={`${slot} lenses`} onChange={(e) => setWear(slot, w.itemId, w.colour, e.target.value)}>
                  {(o.items.find((i) => i.id === w.itemId)?.lenses ?? []).map((l) => <option key={l} value={l}>{LENS_LABEL[l] ?? l}</option>)}
                </select>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Section 27 step 3: noSeat for the online screen, where each person plays his whole pair. */
export function TeamPicker({ o, side, team, onChange, taken, noSeat }: { o: Options; side: string; team: PickTeam; onChange: (t: PickTeam) => void; taken: Set<number>; noSeat?: boolean }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{side}</CardTitle>
        <div className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-2">
          <select className={selectClass} value={team.poolTeamId ?? "custom"} aria-label={`${side} team`}
            onChange={(e) => {
              if (e.target.value === "custom") onChange({ ...team, poolTeamId: null, name: "Custom Team" });
              else onChange(teamFrom(o.teams.find((t) => t.id === Number(e.target.value))!, o.players, [team.players[0].seat, team.players[1].seat]));
            }}>
            <option value="custom">Custom team</option>
            {o.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <Input value={team.name} maxLength={30} aria-label={`${side} team name`} onChange={(e) => onChange({ ...team, name: e.target.value })} />
          <input type="color" aria-label={`${side} colour`} value={team.primary} onChange={(e) => onChange({ ...team, primary: e.target.value })} className="h-9 w-10 rounded border" />
          <input type="color" aria-label={`${side} second colour`} value={team.secondary} onChange={(e) => onChange({ ...team, secondary: e.target.value })} className="h-9 w-10 rounded border" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {([0, 1] as const).map((i) => (
          <PlayerPicker key={i} o={o} team={team} idx={i} taken={taken} noSeat={noSeat}
            onChange={(p) => onChange({ ...team, players: (i === 0 ? [p, team.players[1]] : [team.players[0], p]) as [PickPlayer, PickPlayer] })} />
        ))}
      </CardContent>
    </Card>
  );
}

export default function ExhibitionPage() {
  const [, navigate] = useLocation();
  const { data: o } = useQuery<Options>({ queryKey: ["exhibition-options"], queryFn: () => fetch("/api/exhibition/options", { credentials: "same-origin" }).then((r) => r.json()) });
  const [home, setHome] = useState<PickTeam | null>(null);
  const [away, setAway] = useState<PickTeam | null>(null);
  const [venue, setVenue] = useState("oceania");
  const [time, setTime] = useState("sunset");
  const [weather, setWeather] = useState("sunny");
  const [difficulty, setDifficulty] = useState("medium");
  // 1.2 section 5: the commentary team: the guest in the booth (TEAM.json's guests, the court's own list) and the sideline reporter.
  const { data: crew } = useQuery<{ guests: { key: string; name: string }[]; sideline: { name: string } }>({
    queryKey: ["commentary-team"],
    queryFn: () => fetch("/unity-build/StreamingAssets/commentary/TEAM.json").then((r) => r.json()),
    staleTime: Infinity,
  });
  const [guest, setGuest] = useState<string | null>(null);
  const [sideline, setSideline] = useState(true);
  const guestKey = guest ?? crew?.guests[0]?.key ?? "none";
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  // 1.2 sections 39 to 41: the Exhibition profiles (each its own Store money and items and its last set-up)
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: prof } = useProfiles();
  const cur = prof?.profiles.find((p) => p.id === prof.current) ?? null;
  const [panel, setPanel] = useState(false);
  const [busy, setBusy] = useState(false);

  /** A profile's last set-up onto the page, or the usual start (what the profile bought and wears on home's first player). */
  const apply = (saved: unknown, opts: Options) => {
    const sv = saved as SavedSetup | null;
    const h = sv ? restoreTeam(sv.home, opts) : null, a = sv ? restoreTeam(sv.away, opts) : null;
    if (sv && h && a) {
      setHome(h); setAway(a);
      if (opts.venues.some((v) => v.key === sv.venue)) setVenue(sv.venue);
      if (opts.times.includes(sv.time)) setTime(sv.time);
      if (opts.weathers.includes(sv.weather)) setWeather(sv.weather);
      if (opts.difficulties.includes(sv.difficulty)) setDifficulty(sv.difficulty);
      setGuest(typeof sv.guest === "string" ? sv.guest : null);
      setSideline(sv.sideline !== false);
      return;
    }
    const nh = teamFrom(opts.teams[0], opts.players, [0, -1]);
    nh.players[0].wear = opts.worn.filter((w) => w.itemId).map(({ lens, ...w }) => (lens ? { ...w, lens } : w));   // D4: what the profile bought and wears
    setHome(nh);
    setAway(teamFrom(opts.teams[Math.min(1, opts.teams.length - 1)], opts.players, [-1, -1]));
  };
  useEffect(() => {
    if (!o || home || prof === undefined) return;
    apply(cur?.setup ?? null, o);
  }, [o, home, prof]);   // eslint-disable-line react-hooks/exhaustive-deps

  // 39b: "Saved" after a match (its pay is in the profile's money); a purchase says so in the Store itself
  useEffect(() => {
    if (!cur) return;
    const seen = sessionStorage.getItem(SEEN(cur.id));
    if (cur.savedAt && seen !== null && seen !== cur.savedAt && cur.savedWhat === "a match") {
      toast({ title: "Saved", description: `The match's pay is in ${cur.name}'s Store money: ${profileLine(cur, prof!.currency)}.` });
    }
    sessionStorage.setItem(SEEN(cur.id), cur.savedAt ?? "");
  }, [cur?.id, cur?.savedAt]);   // eslint-disable-line react-hooks/exhaustive-deps

  const setupNow = (): SavedSetup | null => (home && away ? { home, away, venue, time, weather, difficulty, guest, sideline } : null);
  const seenNow = (d: Profiles) => { const c = d.profiles.find((p) => p.id === d.current); if (c) sessionStorage.setItem(SEEN(c.id), c.savedAt ?? ""); };
  /** Into the profile in use; quietly unless Save now. */
  const saveSetupNow = async (what: string, loud: boolean) => {
    if (!prof) return null;
    try {
      const d = await profilePost("/save", { setup: setupNow(), what });
      seenNow(d); qc.setQueryData(["exhibition-profiles"], d);
      if (loud) toast({ title: "Saved", description: `This set-up is saved in ${d.profiles.find((p) => p.id === d.current)?.name}.` });
      return d;
    } catch (e) { if (loud) toast({ title: "Not saved", description: (e as Error).message, variant: "destructive" }); return null; }
  };
  /** Another profile in use: its items, its money, its last set-up. */
  const switched = async (d: Profiles, msg: string) => {
    seenNow(d); qc.setQueryData(["exhibition-profiles"], d);
    qc.invalidateQueries({ queryKey: ["store"] });
    const fresh = await qc.fetchQuery<Options>({ queryKey: ["exhibition-options"], queryFn: () => fetch("/api/exhibition/options", { credentials: "same-origin" }).then((r) => r.json()), staleTime: 0 });
    apply(d.profiles.find((p) => p.id === d.current)?.setup ?? null, fresh);
    toast({ title: msg, description: profileLine(d.profiles.find((p) => p.id === d.current)!, d.currency) });
  };
  const load = async (id: number) => {
    setBusy(true);
    await saveSetupNow("switching", false);   // the one in use keeps this set-up
    try { const d = await profilePost(`/${id}/use`); await switched(d, `Loaded ${d.profiles.find((p) => p.id === id)?.name}`); setPanel(false); }
    catch (e) { toast({ title: "Not loaded", description: (e as Error).message, variant: "destructive" }); }
    setBusy(false);
  };
  const changed = async (d: Profiles, msg: string) => {
    if (d.current !== prof?.current) { setBusy(true); await switched(d, msg); setBusy(false); }
    else { qc.setQueryData(["exhibition-profiles"], d); toast({ title: msg }); }
  };
  const toStore = async () => { await saveSetupNow("Store", false); navigate("/exhibition/store"); };

  if (!o || !home || !away) return <div className="flex h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  const taken = new Set([...home.players, ...away.players].map((p) => p.poolPlayerId));
  const seats = [...home.players, ...away.players].map((p) => p.seat) as [number, number, number, number];
  const people = new Set(seats.filter((s) => s >= 0)).size;
  const setSeats = (to: [number, number, number, number]) => {
    setHome({ ...home, players: [{ ...home.players[0], seat: to[0] }, { ...home.players[1], seat: to[1] }] });
    setAway({ ...away, players: [{ ...away.players[0], seat: to[2] }, { ...away.players[1], seat: to[3] }] });
  };

  async function play() {
    setError(null); setStarting(true);
    await saveSetupNow("Play", false);   // 39b: its last set-up
    const team = (t: PickTeam) => ({ ...t, players: t.players.map(({ seat: _seat, swimwear, ...p }) => ({ ...p, swimwear: t.poolTeamId == null ? swimwear : undefined })) });
    const r = await fetch("/api/exhibition", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ home: team(home!), away: team(away!), venue, timeOfDay: time, weather, difficulty, seats, commentary: { sideline, guest: guestKey } }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error ?? "Could not start the game."); setStarting(false); return; }
    navigate(`/exhibition/court?exhibitionId=${d.id}${people > 0 ? "&played=1" : ""}`);
  }

  const pick = (label: string, value: string, set: (v: string) => void, list: string[], show: (v: string) => string) => (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <select className={selectClass} value={value} aria-label={label} onChange={(e) => set(e.target.value)}>
        {list.map((v) => <option key={v} value={v}>{show(v)}</option>)}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <button type="button" className="mb-1 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" onClick={() => navigate("/")}><ArrowLeft className="h-4 w-4" /> Back</button>
            <h1 className="text-3xl font-bold tracking-tight">Exhibition Game</h1>
            <p className="text-muted-foreground">One game, anyone against anyone, up to four people on this PC. {o.inStore ? "Your players wear what you own; win to buy more in the Store." : "Everything is open,"} {o.inStore ? "Nothing" : "and nothing"} in your career changes.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {/* section 27 step 3: against a friend in another house, over Steam */}
            {/* section 27 step 5: twelve teams, a round robin and a final */}
            {/* section 31: both off in 1.2 (lib/features.ts) */}
            {COMPETITION_ON && <Button size="lg" variant="outline" onClick={() => navigate("/exhibition/competition")} data-testid="exhibition-competition"><Trophy className="mr-2 h-5 w-5" />Competition</Button>}
            {ONLINE_ON && <Button size="lg" variant="outline" onClick={() => navigate("/exhibition/online")} data-testid="exhibition-online"><Globe className="mr-2 h-5 w-5" />Play a friend online</Button>}
            {/* 1.2 section 40 (Rob, 3 Dec): three pills, the same height and shape, each a picture and a word: Play (blue),
                Store (START NEW CAREER's warm orange; the Inventory is reached from the Store), Load / Save (teal); the
                profile in use beside them (39b). */}
            <div className="flex flex-col items-end gap-1">
              <div className="flex flex-wrap items-center gap-2" data-testid="exhibition-pills">
                <Button size="lg" className={`${pill} bg-sky-600 hover:bg-sky-600/90`} onClick={play} disabled={starting || busy} data-testid="exhibition-play"><Play className="mr-2 h-5 w-5 fill-white" />Play</Button>
                {o.inStore && <Button size="lg" className={`${pill} bg-secondary hover:bg-secondary/90`} onClick={toStore} disabled={busy} data-testid="exhibition-store"><ShoppingBag className="mr-2 h-5 w-5" />Store</Button>}
                {prof && <Button size="lg" className={`${pill} bg-teal-600 hover:bg-teal-600/90`} onClick={() => setPanel(true)} disabled={busy} data-testid="exhibition-load-save"><FolderOpen className="mr-2 h-5 w-5" />Load / Save</Button>}
              </div>
              {prof && cur && <div className="pr-2 text-sm font-semibold text-muted-foreground" data-testid="exhibition-profile">{profileLine(cur, prof.currency)}</div>}
            </div>
          </div>
        </div>
        {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm">{error}</div>}
        <Card>
          <CardContent className="grid grid-cols-2 gap-3 pt-6 sm:grid-cols-4">
            {pick("Venue", venue, setVenue, o.venues.map((v) => v.key), (k) => o.venues.find((v) => v.key === k)?.label ?? k)}
            {pick("Time of day", time, setTime, o.times, cap)}
            {pick("Weather", weather, setWeather, o.weathers, (w) => (w === "rain" ? "Light rain" : cap(w)))}
            {pick("Difficulty", difficulty, setDifficulty, o.difficulties, cap)}
          </CardContent>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pick("Guest in the booth", guestKey, setGuest, ["none", ...(crew?.guests.map((g) => g.key) ?? [])], (k) => (k === "none" ? "No guest" : crew?.guests.find((g) => g.key === k)?.name ?? k))}
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input type="checkbox" checked={sideline} onChange={(e) => setSideline(e.target.checked)} aria-label="Sideline reporter" className="h-4 w-4" />
              {crew?.sideline.name ?? "The sideline reporter"} on the sand
            </label>
          </CardContent>
          <CardContent className="flex flex-wrap gap-2" data-testid="exhibition-who-plays">
            {WHO_PLAYS.map((w) => (
              <Button key={w.key} size="sm" variant={w.seats.every((v, i) => v === seats[i]) ? "default" : "outline"} onClick={() => setSeats(w.seats)} data-testid={`who-${w.key}`}>{w.label}</Button>
            ))}
          </CardContent>
          <CardDescription className="flex items-center gap-2 px-6 pb-4"><Users className="h-4 w-4" />
            {people === 0 ? "Nobody plays: you watch the AI." : `${people} ${people === 1 ? "person plays" : "people play"}. ${people === 1 ? "You have the keyboard and any pad." : "With a pad for each of you, person 1 has pad 1 (and the keyboard), person 2 pad 2; with one pad fewer, person 1 has the keyboard and the others a pad each."} Each person's player has a ring in that person's colour; whoever has a whole team, control follows the ball for her.`}
          </CardDescription>
          {o.pay && (() => {
            const pay = o.pay[difficulty] as { win: number; loss: number } | undefined;
            const more = o.inStore ? [o.inStore.items ? `${o.inStore.items} more ${o.inStore.items === 1 ? "accessory" : "accessories"}` : "", o.inStore.prints ? `${o.inStore.prints} swimwear prints` : ""].filter(Boolean).join(" and ") : "";
            return (
              <CardDescription className="flex flex-wrap items-center gap-2 px-6 pb-4" data-testid="exhibition-pay">
                <ShoppingBag className="h-4 w-4" />
                {people > 0 && pay ? `On ${cap(difficulty)}, a win pays ${o.pay.currency}${pay.win.toLocaleString()} and a loss ${o.pay.currency}${pay.loss.toLocaleString()} into ${cur ? `${cur.name}'s` : "your"} Store money (person 1's team).` : "Watching the AI pays nothing into your Store money."}
                {more && <button type="button" className="underline hover:text-foreground" onClick={toStore} data-testid="exhibition-to-store">{more} are in the Store.</button>}
              </CardDescription>
            );
          })()}
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <TeamPicker o={o} side="Home" team={home} onChange={setHome} taken={taken} />
          <TeamPicker o={o} side="Away" team={away} onChange={setAway} taken={taken} />
        </div>
        {prof && <ProfilesPanel open={panel} onOpenChange={setPanel} data={prof} busy={busy} onSaveNow={() => saveSetupNow("Save now", true)} onLoad={load} onChanged={changed} />}
      </div>
    </div>
  );
}
