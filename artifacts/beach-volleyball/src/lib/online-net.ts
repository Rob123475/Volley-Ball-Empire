/**
 * 1.2 section 27 step 3 (Rob, 2 Dec: "online so you can play with a mate, house to house"): the line between this PC
 * and the friend's, for the online Exhibition. Two kinds of line, the same to everything that uses them:
 *   - Steam (the desktop app, electron/online.js through preload's window.vbeOnline): a friends-only lobby of two,
 *     and Steam's relayed player-to-player sends. Free (docs/update-1.2/ONLINE-STEAM-COST.md).
 *   - Local (the one-PC proof only): two tabs of the same browser joined by a BroadcastChannel, set by the address
 *     "?net=local:<room>:<host|guest>" on the online page. Nothing a player can reach.
 *
 * Two kinds of message go along it, each a line of text:
 *   "c:" + JSON   the set-up screens talking (hello, teams, ready, start, ping)
 *   "m:" + lines  the courts' lockstep (Lockstep.cs: presses, fingerprints, bye), handed to the court as they are
 * The court (unity-build/index.html via NetBridge.jslib) reads window.vbeNet: the match lines that arrive before its
 * court has loaded wait here until it asks for them.
 */

export type OnlineStatus = { steam: boolean; me: string | null; role: "host" | "guest" | null; lobby: string | null; friend: string | null; error?: string };
export type OnlineEvent = OnlineStatus & { type: "joined" | "friend" | "left" | "status" };

type VbeOnline = {
  status(): Promise<OnlineStatus>;
  host(): Promise<OnlineStatus>;
  invite(): Promise<boolean>;
  leave(): Promise<OnlineStatus>;
  send(text: string): void;
  onMessage(cb: (text: string) => void): () => void;
  onEvent(cb: (ev: OnlineEvent) => void): () => void;
};

declare global {
  interface Window { vbeOnline?: VbeOnline; vbeNet?: VbeNet }
}

type Transport = { kind: "steam" | "local"; send(text: string): void; listen(cb: (text: string) => void): void; role?: "host" | "guest" };

export class VbeNet {
  readonly kind: "steam" | "local";
  /** The local line's role (the Steam line's comes from its lobby). */
  readonly localRole?: "host" | "guest";
  private readonly t: Transport;
  private matchQueue: string[] = [];
  private matchSink: ((text: string) => void) | null = null;
  private readonly controls = new Set<(msg: Record<string, unknown>) => void>();
  /** Every line sent and received, counted (the proofs read them). */
  readonly counts = { sent: 0, received: 0, matchSent: 0, matchReceived: 0, bytesSent: 0 };

  constructor(t: Transport) {
    this.t = t; this.kind = t.kind; this.localRole = t.role;
    t.listen((text) => this.arrive(text));
  }

  private arrive(text: string) {
    this.counts.received++;
    if (text.startsWith("m:")) {
      this.counts.matchReceived++;
      const body = text.slice(2);
      if (this.matchSink) this.matchSink(body); else this.matchQueue.push(body);
    } else if (text.startsWith("c:")) {
      let msg: Record<string, unknown>;
      try { msg = JSON.parse(text.slice(2)); } catch { return; }
      for (const cb of [...this.controls]) cb(msg);
    }
  }

  private send(text: string) { this.counts.sent++; this.counts.bytesSent += text.length; this.t.send(text); }
  sendControl(msg: Record<string, unknown>) { this.send("c:" + JSON.stringify(msg)); }
  onControl(cb: (msg: Record<string, unknown>) => void): () => void { this.controls.add(cb); return () => this.controls.delete(cb); }

  /** The court's lockstep lines out (NetBridge.jslib's NetSend). */
  sendMatch(text: string) { this.counts.matchSent++; this.send("m:" + text); }
  /** The court takes the match lines: those that came early first, then each as it comes (NetBridge.jslib's NetListen). */
  takeMatch(cb: (text: string) => void): () => void {
    this.matchSink = cb;
    for (const t of this.matchQueue.splice(0)) cb(t);
    return () => { if (this.matchSink === cb) this.matchSink = null; };
  }
  /** A new match: nothing from an old one is kept. */
  newMatch() { this.matchQueue = []; this.matchSink = null; }
}

let net: VbeNet | null = null;

/** The line for this page, made once: the local test line if the address asks for it, else Steam's in the desktop app, else none. */
export function getNet(): VbeNet | null {
  if (net) return net;
  const local = localSpec();
  if (local) {
    const ch = new BroadcastChannel(`vbe-net-${local.room}`);
    net = new VbeNet({
      kind: "local", role: local.role,
      send: (text) => ch.postMessage({ from: local.role, text }),
      listen: (cb) => { ch.onmessage = (e) => { if (e.data?.from !== local.role) cb(String(e.data?.text ?? "")); }; },
    });
  } else if (typeof window !== "undefined" && window.vbeOnline) {
    const o = window.vbeOnline;
    net = new VbeNet({ kind: "steam", send: (text) => o.send(text), listen: (cb) => { o.onMessage(cb); } });
  }
  if (net) window.vbeNet = net;
  return net;
}

const LOCAL_KEY = "vbe-net-local";
/** The one-PC proof's line: "?net=local:<room>:<host|guest>" on the online page, kept for the tab (the court is the next page). */
function localSpec(): { room: string; role: "host" | "guest" } | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search).get("net");
  if (q) sessionStorage.setItem(LOCAL_KEY, q);
  const v = q ?? sessionStorage.getItem(LOCAL_KEY);
  const m = v ? /^local:([a-z0-9-]{1,40}):(host|guest)$/.exec(v) : null;
  return m ? { room: m[1], role: m[2] as "host" | "guest" } : null;
}

/** A 64-bit seed for the match, as a decimal string (never 0). */
export function newSeed(): string {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  const v = (BigInt(a[0]) << 32n) | BigInt(a[1]);
  return (v === 0n ? 1n : v).toString();
}

/**
 * The press delay for the measured round trip, in engine steps of 1/120 s (Lockstep.cs): half the trip and a margin,
 * never under 6 (50 ms: a perfectly timed press stays Perfect on Medium) and never over 18 (150 ms).
 */
export function delayFor(roundTripMs: number): number {
  const steps = Math.ceil((roundTripMs / 2 + 20) / (1000 / 120));
  return Math.max(6, Math.min(18, steps));
}
