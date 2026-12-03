/**
 * 1.2 section 27 step 5 (28c, Rob 2 Dec; shape agreed 3 Dec, section 29): the Exhibition competition's page.
 *
 * Set-up: who plays (just me, two of us on one team, two of us with a team each: 28b), each person's team (a club or
 * one of his own) with two players and a reserve, the difficulty, where and when. Starting puts the Store money back
 * to the starting balance; what was bought is kept.
 * Running: the next match (or both people's) with Play, each person's squad (who starts, who is hurt), the table, the
 * rounds' results, what it has paid; then the final, and the champion. The server (routes/competition.ts) has the rules
 * and saves after every match; the court plays each match as an Exhibition and comes back here.
 */
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Play, Trophy, ShoppingBag, Package, HeartPulse } from "lucide-react";
import type { Options } from "@/pages/exhibition";

type Sets = { home: number; away: number }[];
type Fx = { index: number; round: number; home: number; away: number; venue: string; venueLabel: string; timeOfDay: string; weather: string; sets: Sets | null; by: "court" | "sim" | null; person: boolean };
type SquadPlayer = { poolPlayerId: number; name: string; imageUrl: string | null; overall: number | null; plays: boolean; injury: { name: string; back: string } | null };
type CTeam = { index: number; name: string; primary: string; secondary: string; person: 0 | 1 | null; poolTeamId: number | null; starters: [number, number]; squad: SquadPlayer[] };
type Row = { team: number; played: number; won: number; lost: number; setsFor: number; setsAgainst: number; pointsFor: number; pointsAgainst: number };
type Comp = {
  id: number; status: "running" | "done"; difficulty: string; mode: "one" | "same" | "each"; rounds: number; round: number;
  teams: CTeam[]; table: Row[]; fixtures: Fx[]; final: Fx | null; next: Fx[];
  earned: { round: number; team: number; what: string; amount: number }[]; earnedTotal: number;
  champion: number | null; runnerUp: number | null; balance: number | null;
};
type Settings = { teams: number; rounds: number; currency: string; startingBalance: number; resetCashAtStart: boolean; champion: number; runnerUp: number; roundPay: Record<string, { win: number; loss: number }>; storeOpen: boolean };

const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const money = (cur: string, n: number) => `${cur}${n.toLocaleString()}`;
const MODES = [
  { key: "one", label: "Just me" },
  { key: "same", label: "Two of us, same team" },
  { key: "each", label: "Two of us, a team each" },
] as const;

type StartTeam = { poolTeamId: number | null; name: string; primary: string; secondary: string; swimwear?: { cut: string; print: string; colours: string[]; colourway?: string }; squad: { poolPlayerId: number; name: string }[] };

function clubTeam(o: Options, id: number, avoid: Set<number>): StartTeam {
  const t = o.teams.find((x) => x.id === id)!;
  const own = t.players.slice(0, 2).map((pid) => o.players.find((p) => p.id === pid)!);
  const reserve = o.players.find((p) => !avoid.has(p.id) && !t.players.includes(p.id))!;
  return { poolTeamId: t.id, name: t.name, primary: t.primary, secondary: t.secondary, squad: [...own, reserve].map((p) => ({ poolPlayerId: p.id, name: p.name })) };
}

function TeamSetUp({ o, label, team, onChange, taken }: { o: Options; label: string; team: StartTeam; onChange: (t: StartTeam) => void; taken: Set<number> }) {
  const own = team.poolTeamId == null;
  const swim = team.swimwear ?? { cut: "bikini-2", print: "plain", colours: [team.primary] };
  const setPrint = (id: string) => {
    const p = o.prints.find((x) => x.id === id);
    onChange({ ...team, swimwear: p ? { cut: swim.cut, print: id, colours: [...p.colours], ...(p.colourways ? { colourway: p.colourways[0].id } : {}) } : { cut: swim.cut, print: "plain", colours: [team.primary] } });
  };
  return (
    <Card data-testid={`comp-team-${label}`}>
      <CardHeader className="pb-2"><CardTitle className="text-lg">{label}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <select className={selectClass} aria-label="Team" value={own ? "own" : String(team.poolTeamId)}
          onChange={(e) => {
            if (e.target.value === "own") onChange({ ...team, poolTeamId: null, name: "My Team", swimwear: { cut: "bikini-2", print: "plain", colours: [team.primary] } });
            else { const t = clubTeam(o, Number(e.target.value), taken); onChange({ ...team, poolTeamId: t.poolTeamId, name: t.name, primary: t.primary, secondary: t.secondary, swimwear: undefined }); }
          }}>
          <option value="own">A team of my own</option>
          {o.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        {own && (
          <div className="grid grid-cols-2 gap-2">
            <Input value={team.name} maxLength={30} aria-label="Team name" onChange={(e) => onChange({ ...team, name: e.target.value })} className="col-span-2" />
            <label className="flex items-center gap-2 text-sm">Colour <input type="color" value={team.primary} onChange={(e) => onChange({ ...team, primary: e.target.value, swimwear: swim.print === "plain" ? { ...swim, colours: [e.target.value] } : swim })} aria-label="First colour" /></label>
            <label className="flex items-center gap-2 text-sm">Second <input type="color" value={team.secondary} onChange={(e) => onChange({ ...team, secondary: e.target.value })} aria-label="Second colour" /></label>
            <select className={selectClass} aria-label="Cut" value={swim.cut} onChange={(e) => onChange({ ...team, swimwear: { ...swim, cut: e.target.value } })}>
              {o.cuts.map((c) => <option key={c} value={c}>{c.replace("-", " ").replace(/^./, (x) => x.toUpperCase())}</option>)}
            </select>
            <select className={selectClass} aria-label="Print" value={swim.print} onChange={(e) => setPrint(e.target.value)}>
              <option value="plain">Plain</option>
              {o.prints.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}
        {(["First player", "Second player", "Reserve"] as const).map((what, i) => (
          <div key={what} className="grid grid-cols-3 items-center gap-2">
            <Label className="text-xs text-muted-foreground">{what}</Label>
            <select className={`${selectClass} col-span-2`} aria-label={what} value={team.squad[i].poolPlayerId}
              onChange={(e) => { const p = o.players.find((x) => x.id === Number(e.target.value))!; onChange({ ...team, squad: team.squad.map((s, k) => (k === i ? { poolPlayerId: p.id, name: p.name } : s)) }); }}>
              {o.players.filter((p) => p.id === team.squad[i].poolPlayerId || !taken.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.overall})</option>)}
            </select>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function SetUp({ settings, onStarted, had }: { settings: Settings; onStarted: () => void; had: boolean }) {
  const { data: o } = useQuery<Options>({ queryKey: ["exhibition-options"], queryFn: () => fetch("/api/exhibition/options", { credentials: "same-origin" }).then((r) => r.json()) });
  const [mode, setMode] = useState<"one" | "same" | "each">("one");
  const [difficulty, setDifficulty] = useState("medium");
  const [venue, setVenue] = useState("tour");
  const [time, setTime] = useState("mix");
  const [weather, setWeather] = useState("sunny");
  const [teams, setTeams] = useState<StartTeam[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!o || teams.length) return;
    const a = clubTeam(o, o.teams[0].id, new Set(o.teams.slice(0, 2).flatMap((t) => t.players)));
    const b = clubTeam(o, o.teams[1].id, new Set([...o.teams.slice(0, 2).flatMap((t) => t.players), ...a.squad.map((p) => p.poolPlayerId)]));
    setTeams([a, b]);
  }, [o, teams.length]);
  if (!o || teams.length < 2) return <div className="p-8 text-muted-foreground">Loading…</div>;
  const used = mode === "each" ? teams : teams.slice(0, 1);
  const taken = new Set(used.flatMap((t) => t.squad.map((p) => p.poolPlayerId)));
  const pay = settings.roundPay[difficulty];
  const pick = (label: string, value: string, set: (v: string) => void, list: { v: string; l: string }[]) => (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <select className={selectClass} value={value} aria-label={label} onChange={(e) => set(e.target.value)}>{list.map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}</select>
    </div>
  );
  async function start() {
    setError(null); setBusy(true);
    const r = await fetch("/api/competition/start", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode, difficulty, venue, timeOfDay: time, weather, teams: used }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setError(d.error ?? "Could not start the competition."); return; }
    onStarted();
  }
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>A new competition</CardTitle>
          <CardDescription>
            {settings.teams} teams. Each plays the other {settings.rounds} once, then the top two play the final.
            {settings.storeOpen && <> On {cap(difficulty)} a match pays {money(settings.currency, pay.win)} for a win and {money(settings.currency, pay.loss)} for a loss; the champion gets {money(settings.currency, settings.champion)} and the runner-up {money(settings.currency, settings.runnerUp)}. It all goes into your Store money.</>}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2" data-testid="comp-who-plays">
            {MODES.map((m) => <Button key={m.key} size="sm" variant={mode === m.key ? "default" : "outline"} onClick={() => setMode(m.key)} data-testid={`comp-mode-${m.key}`}>{m.label}</Button>)}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pick("Difficulty", difficulty, setDifficulty, o.difficulties.map((d) => ({ v: d, l: cap(d) })))}
            {pick("Where", venue, setVenue, [{ v: "tour", l: "Somewhere new each round" }, ...o.venues.map((v) => ({ v: v.key, l: v.label }))])}
            {pick("Time of day", time, setTime, [{ v: "mix", l: "Each in turn" }, ...o.times.map((t) => ({ v: t, l: cap(t) }))])}
            {pick("Weather", weather, setWeather, o.weathers.map((w) => ({ v: w, l: w === "rain" ? "Light rain" : cap(w) })))}
          </div>
          {mode === "same" && <p className="text-sm text-muted-foreground">You each play one of the team's two players (person 1 the white ring, person 2 the orange).</p>}
          {mode === "each" && <p className="text-sm text-muted-foreground">Each of you has a team and plays its matches; you meet once in the rounds, and again if you both reach the final. The AI plays the other teams.</p>}
        </CardContent>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <TeamSetUp o={o} label={mode === "each" ? "Person 1's team" : "Your team"} team={teams[0]} taken={taken} onChange={(t) => setTeams([t, teams[1]])} />
        {mode === "each" && <TeamSetUp o={o} label="Person 2's team" team={teams[1]} taken={taken} onChange={(t) => setTeams([teams[0], t])} />}
      </div>
      {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm">{error}</div>}
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" onClick={start} disabled={busy} data-testid="comp-start"><Trophy className="mr-2 h-5 w-5" />Start the competition</Button>
        {settings.storeOpen && settings.resetCashAtStart && (
          <span className="text-sm text-muted-foreground" data-testid="comp-reset-note">
            Your Store money goes back to {money(settings.currency, settings.startingBalance)}{had ? " (this leaves the competition you have now)" : ""}; everything you have bought stays yours.
          </span>
        )}
      </div>
    </div>
  );
}

function Score({ f, teams }: { f: Fx; teams: CTeam[] }) {
  const won = f.sets ? f.sets.filter((s) => s.home > s.away).length * 2 > f.sets.length : null;
  const name = (t: number, w: boolean | null) => <span className={`${teams[t].person != null ? "font-semibold" : ""} ${w === true ? "" : w === false ? "text-muted-foreground" : ""}`}>{teams[t].name}</span>;
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="truncate">{name(f.home, won)} v {name(f.away, won === null ? null : !won)}</span>
      <span className="shrink-0 tabular-nums text-muted-foreground">{f.sets ? f.sets.map((s) => `${s.home}-${s.away}`).join(", ") : "to play"}</span>
    </div>
  );
}

export default function ExhibitionCompetitionPage() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data, refetch } = useQuery<{ settings: Settings; competition: Comp | null }>({ queryKey: ["competition"], queryFn: () => fetch("/api/competition", { credentials: "same-origin" }).then((r) => r.json()), refetchOnMount: "always" });
  const [newOne, setNewOne] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!data) return <div className="flex h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  const { settings, competition: c } = data;
  const cur = settings.currency;

  async function play(fixture: number) {
    setError(null);
    const r = await fetch("/api/competition/play", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ fixture }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error ?? "Could not start the match."); return; }
    navigate(`/exhibition/court?exhibitionId=${d.exhibitionId}&played=1&comp=1`);
  }
  async function rest(team: CTeam, out: number) {
    const starters = [0, 1, 2].filter((i) => i !== out);
    const r = await fetch("/api/competition/squad", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ team: team.index, starters }) });
    if (r.ok) qc.setQueryData(["competition"], { settings, competition: (await r.json()).competition });
  }

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <button type="button" className="mb-1 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" onClick={() => navigate("/exhibition")}><ArrowLeft className="h-4 w-4" /> Exhibition</button>
        <h1 className="text-3xl font-bold tracking-tight">Exhibition Competition</h1>
        {c && !newOne && <p className="text-muted-foreground" data-testid="comp-stage">
          {c.champion != null ? `Over: ${c.teams[c.champion].name} are the champions.` : c.round > c.rounds ? "The final." : `Round ${c.round} of ${c.rounds}.`} {cap(c.difficulty)}.
        </p>}
      </div>
      {settings.storeOpen && (
        <div className="flex flex-wrap items-center gap-2">
          {c?.balance != null && <span className="rounded-md border px-3 py-1.5 text-sm" data-testid="comp-balance">Store money: <b>{money(cur, c.balance)}</b></span>}
          <Button variant="outline" size="sm" onClick={() => navigate("/exhibition/store")}><ShoppingBag className="mr-1 h-4 w-4" />Store</Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/exhibition/inventory")}><Package className="mr-1 h-4 w-4" />Inventory</Button>
        </div>
      )}
    </div>
  );

  if (!c || newOne) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-8"><div className="mx-auto max-w-6xl space-y-4">
        {header}
        <SetUp settings={settings} had={!!c && c.status === "running"} onStarted={() => { setNewOne(false); refetch(); }} />
        {newOne && <Button variant="ghost" onClick={() => setNewOne(false)}>Back to the competition</Button>}
      </div></div>
    );
  }

  const rounds = Array.from({ length: c.rounds }, (_, r) => c.fixtures.filter((f) => f.round === r + 1));
  const people = c.teams.filter((t) => t.person != null).sort((a, b) => a.person! - b.person!);
  const shown = [...new Set([c.round - 1, Math.min(c.round, c.rounds)])].filter((r) => r >= 1 && r <= c.rounds);
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-4">
        {header}
        {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm">{error}</div>}
        {c.champion != null ? (
          <Card data-testid="comp-over"><CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
            <div className="flex items-center gap-3"><Trophy className="h-8 w-8 text-yellow-500" />
              <div><div className="text-xl font-bold">{c.teams[c.champion].name}: champions</div>
                <div className="text-sm text-muted-foreground">Runner-up: {c.teams[c.runnerUp!].name}. {settings.storeOpen ? `This competition paid you ${money(cur, c.earnedTotal)}.` : ""}</div></div></div>
            <Button onClick={() => setNewOne(true)} data-testid="comp-new">A new competition</Button>
          </CardContent></Card>
        ) : (
          <Card data-testid="comp-next">
            <CardHeader className="pb-2"><CardTitle className="text-lg">{c.round > c.rounds ? "The final" : `Round ${c.round}`}</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {c.next.map((f) => (
                <div key={f.index} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
                  <div><div className="font-semibold">{c.teams[f.home].name} v {c.teams[f.away].name}</div>
                    <div className="text-sm text-muted-foreground">{f.venueLabel}, {f.timeOfDay}{f.weather !== "sunny" ? `, ${f.weather === "rain" ? "light rain" : f.weather}` : ""}</div></div>
                  <Button onClick={() => play(f.index)} data-testid={`comp-play-${f.index}`}><Play className="mr-2 h-4 w-4" />Play</Button>
                </div>
              ))}
              {settings.storeOpen && <p className="text-sm text-muted-foreground">{c.round > c.rounds ? `The champion gets ${money(cur, settings.champion)}, the runner-up ${money(cur, settings.runnerUp)}.` : `A win pays ${money(cur, settings.roundPay[c.difficulty].win)}, a loss ${money(cur, settings.roundPay[c.difficulty].loss)}.`} Saved after every match.</p>}
            </CardContent>
          </Card>
        )}
        {/* the squads and the table down the left, the rounds down the right: no half of the page left empty */}
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="space-y-4">
          {people.map((t) => (
            <Card key={t.index} data-testid={`comp-squad-${t.person}`}>
              <CardHeader className="pb-2"><CardTitle className="text-lg">{c.mode === "each" ? `Person ${t.person! + 1}: ` : ""}{t.name}</CardTitle>
                <CardDescription>Two start, one is the reserve. A hurt starter's place goes to the reserve.</CardDescription></CardHeader>
              <CardContent className="space-y-2">
                {t.squad.map((p, i) => (
                  <div key={p.poolPlayerId} className="flex items-center justify-between gap-2 rounded-md border p-2">
                    <div className="flex items-center gap-2">
                      {p.imageUrl && <img src={p.imageUrl} alt="" className="h-9 w-9 rounded object-cover" />}
                      <div><div className="text-sm font-medium">{p.name} {p.overall != null && <span className="text-muted-foreground">({p.overall})</span>}</div>
                        <div className="text-xs text-muted-foreground">
                          {t.starters.includes(i) ? "Starts" : "Reserve"}{p.plays ? ", plays next" : ""}
                          {p.injury && <span className="ml-1 inline-flex items-center gap-1 text-destructive"><HeartPulse className="h-3 w-3" />{p.injury.name}, back for the {p.injury.back}</span>}
                        </div></div>
                    </div>
                    {c.champion == null && t.starters.includes(i) && <Button size="sm" variant="outline" onClick={() => rest(t, i)} data-testid={`comp-rest-${t.person}-${i}`}>Rest her</Button>}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
          <Card data-testid="comp-table">
            <CardHeader className="pb-2"><CardTitle className="text-lg">The table</CardTitle><CardDescription>The top two after round {c.rounds} play the final.</CardDescription></CardHeader>
            <CardContent>
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">#</th><th>Team</th><th className="text-right">P</th><th className="text-right">W</th><th className="text-right">L</th><th className="text-right">Sets</th><th className="text-right">Pts</th></tr></thead>
                <tbody>{c.table.map((r, i) => (
                  <tr key={r.team} className={`${c.teams[r.team].person != null ? "bg-primary/10 font-semibold" : ""} ${i === 1 ? "border-b-2" : ""}`}>
                    <td className="py-1">{i + 1}</td><td className="truncate">{c.teams[r.team].name}</td><td className="text-right">{r.played}</td><td className="text-right">{r.won}</td><td className="text-right">{r.lost}</td>
                    <td className="text-right">{r.setsFor}-{r.setsAgainst}</td><td className="text-right">{r.pointsFor - r.pointsAgainst > 0 ? "+" : ""}{r.pointsFor - r.pointsAgainst}</td>
                  </tr>))}</tbody>
              </table>
            </CardContent>
          </Card>
          </div>
          <div className="space-y-4">
            {c.final && <Card data-testid="comp-final"><CardHeader className="pb-2"><CardTitle className="text-lg">The final</CardTitle></CardHeader><CardContent><Score f={c.final} teams={c.teams} /></CardContent></Card>}
            {[...shown].reverse().map((r) => (
              <Card key={r}><CardHeader className="pb-2"><CardTitle className="text-lg">Round {r}</CardTitle><CardDescription>{rounds[r - 1][0]?.venueLabel}, {rounds[r - 1][0]?.timeOfDay}</CardDescription></CardHeader>
                <CardContent className="space-y-1">{rounds[r - 1].map((f) => <Score key={f.index} f={f} teams={c.teams} />)}</CardContent></Card>
            ))}
            {settings.storeOpen && c.earned.length > 0 && (
              <Card data-testid="comp-earned"><CardHeader className="pb-2"><CardTitle className="text-lg">Paid so far: {money(cur, c.earnedTotal)}</CardTitle></CardHeader>
                <CardContent className="space-y-1 text-sm">{[...c.earned].reverse().slice(0, 6).map((e, i) => <div key={i} className="flex justify-between"><span>{e.what}</span><span className="tabular-nums">{money(cur, e.amount)}</span></div>)}</CardContent></Card>
            )}
          </div>
        </div>
        {c.champion == null && <Button variant="ghost" onClick={() => setNewOne(true)} data-testid="comp-new">Start a new competition instead</Button>}
      </div>
    </div>
  );
}
