/**
 * 1.2 section 27 step 3 (Rob, 2 Dec: "online so you can play with a mate, house to house"; section 29: go ahead on
 * Steam's free lobbies and relay only): an Exhibition against a friend in another house. One friend against one friend,
 * each playing a whole pair (control follows the ball, as at home), each wearing what he owns.
 *
 * How it goes:
 *   1. One of them presses "Host a game": Steam makes a friends-only lobby of two (electron/online.js). His friend
 *      joins from Steam's friends list ("Join Game"), or from the invite where Steam's overlay shows it.
 *   2. Each picks his own pair on his own screen; the host also picks the venue, time, weather, difficulty and the
 *      commentary. Each sees the other's choices as they are made.
 *   3. Both press Ready. The host presses Start: the two PCs time a round trip, the host sends the whole game (the
 *      four players' ratings with it, so both courts start from the very same numbers), and both courts open.
 *   4. The courts play in lockstep (Lockstep.cs): only the presses go between the houses, a few hundred bytes a second.
 * Each PC pays its own person into its own Store money, as any Exhibition with a person in it does.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Globe, UserPlus, Check, Play, Wifi } from "lucide-react";
import { TeamPicker, teamFrom, type Options, type PickTeam } from "@/pages/exhibition";
import { getNet, newSeed, delayFor, type OnlineStatus } from "@/lib/online-net";
import { assistsPrefs, readCourtAssists } from "@/lib/court-settings";

const PROTOCOL = 1;
const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type MatchPicks = { venue: string; timeOfDay: string; weather: string; difficulty: string; guest: string; sideline: boolean };
/** A pair as it goes to the friend and to the server: the players' ratings and looks with it. */
type SentTeam = ReturnType<typeof sentTeam>;

function sentTeam(t: PickTeam, o: Options) {
  return {
    poolTeamId: t.poolTeamId, name: t.name, primary: t.primary, secondary: t.secondary,
    players: t.players.map(({ seat: _seat, swimwear, ...p }) => {
      const pl = o.players.find((x) => x.id === p.poolPlayerId) as (Options["players"][number] & { speed: number; power: number; defense: number; serve: number; block: number; stamina: number; age: number }) | undefined;
      return {
        ...p, swimwear: t.poolTeamId == null ? swimwear : undefined,
        stats: pl ? { speed: pl.speed, power: pl.power, defense: pl.defense, serve: pl.serve, block: pl.block, stamina: pl.stamina, nationality: pl.nationality, skinTone: pl.skinTone, age: pl.age } : undefined,
      };
    }),
  };
}

export default function ExhibitionOnlinePage() {
  const [, navigate] = useLocation();
  const net = useMemo(() => getNet(), []);
  const { data: o } = useQuery<Options>({ queryKey: ["exhibition-options"], queryFn: () => fetch("/api/exhibition/options", { credentials: "same-origin" }).then((r) => r.json()) });
  const [status, setStatus] = useState<OnlineStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [friendName, setFriendName] = useState<string | null>(null);
  const [mine, setMine] = useState<PickTeam | null>(null);
  const [theirs, setTheirs] = useState<SentTeam | null>(null);
  const [picks, setPicks] = useState<MatchPicks>({ venue: "oceania", timeOfDay: "sunset", weather: "sunny", difficulty: "medium", guest: "none", sideline: true });
  const [ready, setReady] = useState(false);
  const [theirReady, setTheirReady] = useState<{ on: boolean; aids: string } | null>(null);
  const [starting, setStarting] = useState(false);
  const [rtt, setRtt] = useState<number | null>(null);
  const pings = useRef<number[]>([]);

  const role: "host" | "guest" | null = net?.kind === "local" ? net.localRole ?? null : status?.role ?? null;
  const connected = net?.kind === "local" ? friendName != null : !!status?.friend;
  const myName = net?.kind === "local" ? (role === "host" ? "Host" : "Guest") : status?.me ?? "You";

  // Steam: where the lobby stands, and its changes (the friend joining or leaving; Steam sending us into a lobby)
  useEffect(() => {
    if (net?.kind !== "steam" || !window.vbeOnline) return;
    void window.vbeOnline.status().then(setStatus);
    return window.vbeOnline.onEvent((ev) => {
      setStatus(ev);
      if (ev.error) setError(ev.error);
      if (ev.type === "left") { setFriendName(null); setTheirs(null); setTheirReady(null); setError("Your friend has left the game."); }
    });
  }, [net]);

  // The first pair: what the profile wears on the first player, as on the Exhibition screen
  useEffect(() => {
    if (!o || mine || !role) return;
    const t = teamFrom(o.teams[role === "host" ? 0 : Math.min(1, o.teams.length - 1)], o.players, [0, 0]);
    t.players[0].wear = o.worn.filter((w) => w.itemId).map(({ lens, ...w }) => (lens ? { ...w, lens } : w));
    setMine(t);
  }, [o, mine, role]);

  const send = useCallback((msg: Record<string, unknown>) => net?.sendControl(msg), [net]);
  const myAids = assistsPrefs(readCourtAssists());

  // The friend's messages
  const startRef = useRef<(m: Record<string, unknown>) => void>(() => {});
  useEffect(() => {
    if (!net) return;
    return net.onControl((m) => {
      switch (m.t) {
        case "hello":
          if (m.v !== PROTOCOL) { setError("Your friend's game is a different version: both need the same update."); return; }
          setFriendName(String(m.name ?? "Your friend"));
          if (!m.reply) send({ t: "hello", v: PROTOCOL, name: myName, reply: true });
          break;
        case "team": setTheirs(m.team as SentTeam); setTheirReady(null); break;
        case "match": setPicks(m.picks as MatchPicks); setReady(false); break;
        case "ready": setTheirReady({ on: !!m.on, aids: String(m.aids ?? "") }); break;
        case "ping": send({ t: "pong", at: m.at }); break;
        case "pong": pings.current.push(performance.now() - Number(m.at)); break;
        case "start": startRef.current(m); break;
      }
    });
  }, [net, send, myName]);

  // Say hello once connected (both sides; the answer carries reply so it is not answered again)
  useEffect(() => {
    if (!net) return;
    if (net.kind === "local" || status?.friend) send({ t: "hello", v: PROTOCOL, name: myName });
  }, [net, status?.friend, send, myName]);

  // My pair and (the host's) the match's picks, to the friend whenever they change
  useEffect(() => { if (o && mine && connected) { send({ t: "team", team: sentTeam(mine, o) }); setReady(false); } }, [o, mine, connected, send]);
  useEffect(() => { if (role === "host" && connected) send({ t: "match", picks }); }, [role, connected, picks, send]);
  useEffect(() => { if (connected) send({ t: "ready", on: ready, aids: myAids }); }, [ready, connected, send, myAids]);

  async function begin(setup: Record<string, unknown>, myRole: "host" | "guest") {
    const body = { ...setup, seats: myRole === "host" ? [0, 0, -2, -2] : [-2, -2, 0, 0], online: { ...(setup.online as object), role: myRole, friend: (friendName ?? "Your friend").slice(0, 40) } };
    const r = await fetch("/api/exhibition", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    if (!r.ok) { setError(d.error ?? "Could not start the game."); setStarting(false); return; }
    navigate(`/exhibition/court?exhibitionId=${d.id}&played=1&online=1`);
  }
  startRef.current = (m) => { net?.newMatch(); setStarting(true); void begin(m.setup as Record<string, unknown>, "guest"); };

  async function start() {
    if (!o || !mine || !theirs || !net) return;
    setError(null); setStarting(true);
    // the round trip, three times; the press delay from the slowest
    pings.current = [];
    for (let i = 0; i < 3; i++) { send({ t: "ping", at: performance.now() }); await new Promise((r) => setTimeout(r, 250)); }
    await new Promise((r) => setTimeout(r, 500));
    const trip = pings.current.length ? Math.max(...pings.current) : 200;
    setRtt(Math.round(trip));
    const setup = {
      home: sentTeam(mine, o), away: theirs,
      venue: picks.venue, timeOfDay: picks.timeOfDay, weather: picks.weather, difficulty: picks.difficulty,
      commentary: { sideline: picks.sideline, guest: picks.guest },
      online: { seed: newSeed(), delay: delayFor(trip), aids: [myAids, theirReady?.aids ?? myAids] },
    };
    net.newMatch();
    send({ t: "start", setup });
    await begin(setup, "host");
  }

  async function host() {
    setError(null);
    const s = await window.vbeOnline!.host();
    setStatus(s);
    if (s.error) setError(s.error);
  }
  async function leave() {
    if (net?.kind === "steam") setStatus(await window.vbeOnline!.leave());
    setFriendName(null); setTheirs(null);
    navigate("/exhibition");
  }

  const clash = mine && theirs ? mine.players.some((p) => theirs.players.some((q) => q.poolPlayerId === p.poolPlayerId)) : false;
  const canStart = role === "host" && connected && !!theirs && ready && !!theirReady?.on && !clash && !starting;

  const header = (
    <div>
      <button type="button" className="mb-1 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" onClick={leave}><ArrowLeft className="h-4 w-4" /> Back</button>
      <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight"><Globe className="h-7 w-7" />Play a friend online</h1>
      <p className="text-muted-foreground">One friend against one friend, house to house, each playing a whole pair. Over Steam, free.</p>
    </div>
  );

  if (!net) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-8"><div className="mx-auto max-w-3xl space-y-4">{header}
        <Card><CardContent className="pt-6 text-sm" data-testid="online-no-steam">Online play needs the game started from Steam, and your friend needs the game on Steam too.</CardContent></Card>
      </div></div>
    );
  }
  if (!o || (role && !mine)) return <div className="flex h-screen items-center justify-center text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          {header}
          {role === "host" && (
            <Button size="lg" onClick={start} disabled={!canStart} data-testid="online-start"><Play className="mr-2 h-5 w-5" />{starting ? "Starting…" : "Start"}</Button>
          )}
        </div>
        {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm" data-testid="online-error">{error}</div>}

        {/* Who is here */}
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3 pt-6 text-sm" data-testid="online-who">
            <Wifi className="h-4 w-4" />
            {!role && net.kind === "steam" && (
              <>
                <span>{status?.steam === false ? "Steam is not running, or the game was not started from Steam." : "Host a game, then your friend joins it from Steam's friends list (right-click you, Join Game)."}</span>
                <Button onClick={host} disabled={status?.steam === false} data-testid="online-host">Host a game</Button>
              </>
            )}
            {role && !connected && (
              <>
                <span>{role === "host" ? "Waiting for your friend. In Steam's friends list he right-clicks you and chooses Join Game." : "Joining your friend…"}</span>
                {role === "host" && net.kind === "steam" && <Button variant="outline" onClick={() => void window.vbeOnline!.invite()}><UserPlus className="mr-2 h-4 w-4" />Invite (Steam overlay)</Button>}
              </>
            )}
            {connected && (
              <span data-testid="online-connected">
                {myName} ({role === "host" ? "Home" : "Away"}) against {friendName ?? "your friend"} ({role === "host" ? "Away" : "Home"}).
                {rtt != null && ` Round trip ${rtt} ms.`}
              </span>
            )}
          </CardContent>
        </Card>

        {role && mine && (
          <>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">The game{role === "guest" ? " (your friend picks)" : ""}</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {([["Venue", "venue", o.venues.map((v) => v.key), (k: string) => o.venues.find((v) => v.key === k)?.label ?? k],
                   ["Time of day", "timeOfDay", o.times, cap], ["Weather", "weather", o.weathers, (w: string) => (w === "rain" ? "Light rain" : cap(w))],
                   ["Difficulty", "difficulty", o.difficulties, cap]] as const).map(([label, key, list, show]) => (
                  <div key={key} className="space-y-1">
                    <Label className="text-xs text-muted-foreground">{label}</Label>
                    <select className={selectClass} aria-label={label} value={picks[key]} disabled={role !== "host"}
                      onChange={(e) => { setPicks({ ...picks, [key]: e.target.value }); setReady(false); }}>
                      {list.map((v) => <option key={v} value={v}>{show(v)}</option>)}
                    </select>
                  </div>
                ))}
              </CardContent>
              {o.pay && (() => {
                const pay = o.pay[picks.difficulty] as { win: number; loss: number } | undefined;
                return pay ? <CardDescription className="px-6 pb-4">On {cap(picks.difficulty)}, a win pays you {o.pay.currency}{pay.win.toLocaleString()} and a loss {o.pay.currency}{pay.loss.toLocaleString()} into your Store money.</CardDescription> : null;
              })()}
            </Card>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <TeamPicker o={o} side={`Your pair (${role === "host" ? "Home" : "Away"})`} team={mine} onChange={(t) => setMine(t)} noSeat
                  taken={new Set([...mine.players.map((p) => p.poolPlayerId), ...(theirs?.players.map((p) => p.poolPlayerId) ?? [])])} />
                <Button className="w-full" variant={ready ? "default" : "outline"} disabled={!connected || starting} onClick={() => setReady(!ready)} data-testid="online-ready">
                  <Check className="mr-2 h-4 w-4" />{ready ? "Ready" : "Press when your pair is ready"}
                </Button>
              </div>
              <Card data-testid="online-theirs">
                <CardHeader className="pb-2"><CardTitle className="text-base">{friendName ?? "Your friend"}'s pair ({role === "host" ? "Away" : "Home"})</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {theirs ? (
                    <>
                      <div className="font-medium">{theirs.name}</div>
                      {theirs.players.map((p) => <div key={p.poolPlayerId}>{p.name}{p.wear?.length ? `, wearing ${p.wear.map((w) => o.items.find((i) => i.id === w.itemId)?.name ?? w.itemId).join(", ")}` : ""}</div>)}
                      <div className="text-muted-foreground">{theirReady?.on ? "Ready." : "Still picking."}</div>
                    </>
                  ) : <div className="text-muted-foreground">Not picked yet.</div>}
                  {clash && <div className="text-destructive">You have both picked the same player: one of you changes.</div>}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
