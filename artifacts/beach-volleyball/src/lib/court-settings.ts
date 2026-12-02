/**
 * Update 1, overnight brief part 8 (Rob, 14 Oct, item 8): the court's
 * settings, remembered on this PC (localStorage), and the controls it uses.
 *
 * Auto or Manual (Final brief 5 Oct, Part C): who plays your side on the 3D
 * court. Auto (the AI) is the default; Manual is a choice. It is chosen on the
 * Settings page now (the match screen's button is gone), under the same stored
 * key as before, and goes to the court in its URL when the court opens. The
 * court can still switch it during a match (Tab / View / Share) and tells the
 * court page, which stores it here.
 */
export type ControlMode = "auto" | "manual";
export const CONTROL_MODE_KEY = "vbe-court-control-mode";

export function readControlMode(): ControlMode {
  try { return localStorage.getItem(CONTROL_MODE_KEY) === "manual" ? "manual" : "auto"; } catch { return "auto"; }
}

export function saveControlMode(mode: ControlMode): void {
  try { localStorage.setItem(CONTROL_MODE_KEY, mode); } catch { /* not remembered, still used */ }
}

/**
 * Update 1, 15 Oct (O-5): the court's match sound, two volumes from 0 to 1:
 * the crowd (its murmur, reactions and the buzzer) and the commentary. Chosen
 * on the Settings page and remembered like the music's volume (one JSON object
 * in localStorage); the court page sends them to the court when it has loaded
 * and whenever they change (court.tsx, through the court's own page,
 * unity-build/index.html, to MatchManager.SetCrowdVolume / SetCommentaryVolume).
 *
 * Rob, 16 Oct: a master volume over everything, kept in the same object. It is
 * applied on the page side: the court is sent crowd x master and commentary x
 * master (courtVolumes), and the music plays at its own volume x master
 * (components/music/music-provider.tsx). The music's mute mutes only the songs.
 */
export type MatchVolume = { master: number; crowd: number; commentary: number };
export const MATCH_VOLUME_KEY = "vbe-court-volume";
/** Fired on this window when the volumes are saved (localStorage's own event only reaches other windows). */
export const MATCH_VOLUME_EVENT = "vbe-court-volume-changed";

const clamp01 = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;

export function readMatchVolume(): MatchVolume {
  try {
    const parsed = JSON.parse(localStorage.getItem(MATCH_VOLUME_KEY) ?? "null") as Partial<MatchVolume> | null;
    return { master: clamp01(parsed?.master, 1), crowd: clamp01(parsed?.crowd, 1), commentary: clamp01(parsed?.commentary, 1) };
  } catch {
    return { master: 1, crowd: 1, commentary: 1 };
  }
}

/** What the court plays at: its two volumes, each times the master. */
export function courtVolumes(volume: MatchVolume = readMatchVolume()): { crowd: number; commentary: number } {
  return { crowd: volume.crowd * volume.master, commentary: volume.commentary * volume.master };
}

export function saveMatchVolume(volume: MatchVolume): void {
  try { localStorage.setItem(MATCH_VOLUME_KEY, JSON.stringify(volume)); } catch { /* not remembered, still used */ }
  window.dispatchEvent(new Event(MATCH_VOLUME_EVENT));
}

/**
 * 1.2 B1 (Rob, 23 Nov): the court's two camera looks, chosen at any time in
 * the match and in Settings, and remembered here, one for each kind of match:
 *   - TV: the roaming director (always moving; replays and reactions);
 *   - Game: six fixed views of the court (1 behind your baseline ... 6 low
 *     courtside), the one remembered with it.
 * Defaults (the brief): a played match (Manual) opens on Game, behind your own
 * baseline; a watched match (Auto) on TV. The court page sends both to the court
 * when it has loaded and whenever they change (unity-build/index.html,
 * CourtCamera.SetCameraPrefs); a change made on the court (keys 1-6, V, the pad)
 * comes back as "unity-camera:played:game:3" and is stored here.
 */
export type CameraLook = "tv" | "game";
export type CameraChoice = { look: CameraLook; view: number };
export type CourtCamera = { played: CameraChoice; watched: CameraChoice };
export const COURT_CAMERA_KEY = "vbe-court-camera";
export const COURT_CAMERA_DEFAULTS: CourtCamera = { played: { look: "game", view: 1 }, watched: { look: "tv", view: 1 } };
/** The six Game views, as the court numbers them (CourtCamera.ViewNames). */
export const CAMERA_VIEWS = ["Behind your baseline", "Behind the far baseline", "Side-on at the net", "High sideline", "Overhead", "Low courtside"] as const;

function cameraChoice(v: unknown, fallback: CameraChoice): CameraChoice {
  const c = v as Partial<CameraChoice> | null | undefined;
  const look: CameraLook = c?.look === "tv" || c?.look === "game" ? c.look : fallback.look;
  const view = typeof c?.view === "number" && Number.isInteger(c.view) && c.view >= 1 && c.view <= 6 ? c.view : fallback.view;
  return { look, view };
}

export function readCourtCamera(): CourtCamera {
  try {
    const parsed = JSON.parse(localStorage.getItem(COURT_CAMERA_KEY) ?? "null") as Partial<CourtCamera> | null;
    return { played: cameraChoice(parsed?.played, COURT_CAMERA_DEFAULTS.played), watched: cameraChoice(parsed?.watched, COURT_CAMERA_DEFAULTS.watched) };
  } catch {
    return { ...COURT_CAMERA_DEFAULTS };
  }
}

export function saveCourtCamera(camera: CourtCamera): void {
  try { localStorage.setItem(COURT_CAMERA_KEY, JSON.stringify(camera)); } catch { /* not remembered, still used */ }
}

/** What the court is sent: "played=game:1;watched=tv:1". */
export function cameraPrefs(camera: CourtCamera = readCourtCamera()): string {
  const one = (c: CameraChoice) => `${c.look}:${c.view}`;
  return `played=${one(camera.played)};watched=${one(camera.watched)}`;
}

/** A change made on the court ("unity-camera:played:game:3"), stored; null if the message is not one. */
export function cameraFromCourt(message: string, camera: CourtCamera = readCourtCamera()): CourtCamera | null {
  const m = /^unity-camera:(played|watched):(tv|game):([1-6])$/.exec(message);
  if (!m) return null;
  const next: CourtCamera = { ...camera, [m[1]]: { look: m[2] as CameraLook, view: Number(m[3]) } };
  saveCourtCamera(next);
  return next;
}

/**
 * 1.2 B5 (Rob, 23 Nov): so a long career is never slowed down, two switches, in
 * Settings and in the court's own settings, remembered here:
 *   - skipToServe: straight on to the next serve after a point (the score shows
 *     briefly; no close-ups, no replay), and no walk-on or winners' celebration;
 *   - skipReplays: the between-points sequence plays, without its replays.
 * Both off by default (the full presentation). Sent to the court when it has
 * loaded and whenever they change (unity-build/index.html, PointPresenter.SetSkips).
 * Enter (R3 on a pad) still skips the one that is playing.
 */
export type CourtSkips = { skipToServe: boolean; skipReplays: boolean };
export const COURT_SKIPS_KEY = "vbe-court-skips";
export const COURT_SKIPS_DEFAULTS: CourtSkips = { skipToServe: false, skipReplays: false };

export function readCourtSkips(): CourtSkips {
  try {
    const parsed = JSON.parse(localStorage.getItem(COURT_SKIPS_KEY) ?? "null") as Partial<CourtSkips> | null;
    return { skipToServe: parsed?.skipToServe === true, skipReplays: parsed?.skipReplays === true };
  } catch {
    return { ...COURT_SKIPS_DEFAULTS };
  }
}

export function saveCourtSkips(skips: CourtSkips): void {
  try { localStorage.setItem(COURT_SKIPS_KEY, JSON.stringify(skips)); } catch { /* not remembered, still used */ }
}

/** What the court is sent: "serve=1;replays=0". */
export function skipsPrefs(skips: CourtSkips = readCourtSkips()): string {
  return `serve=${skips.skipToServe ? 1 : 0};replays=${skips.skipReplays ? 1 : 0}`;
}

/**
 * The 3D court's controls in Manual, as the court itself binds them (Unity
 * ManualControl.cs, Input System; proved key by key and button by button on 5
 * Oct, docs/STATUS-05OCT.md item C, and listed for Rob's check on 6 Oct). In
 * Auto the AI plays your pair and only the camera and boost keys apply.
 * 1.2 13a: H / D-pad down opens these settings at Controls (the court's own controls box is gone), in
 * either mode; the boosts are Auto's only.
 */
export const COURT_CONTROLS: ReadonlyArray<{ action: string; keyboard: string; xbox: string; playstation: string }> = [
  { action: "Move",                       keyboard: "W A S D",  xbox: "Left stick", playstation: "Left stick" },
  { action: "Dig",                        keyboard: "J",        xbox: "A",          playstation: "Cross" },
  { action: "Set",                        keyboard: "K",        xbox: "X",          playstation: "Square" },
  { action: "Spike, block or serve",      keyboard: "L",        xbox: "Y",          playstation: "Triangle" },
  { action: "Dive",                       keyboard: "Space",    xbox: "B",          playstation: "Circle" },
  { action: "Switch to your partner",     keyboard: "Q",        xbox: "LB",         playstation: "L1" },
  { action: "Auto / Manual",              keyboard: "Tab",      xbox: "View",       playstation: "Share" },
  { action: "Pause",                      keyboard: "Esc",      xbox: "Menu",       playstation: "Options" },
  { action: "These controls (Settings)",  keyboard: "H",        xbox: "D-pad down", playstation: "D-pad down" },
];

/** In both modes: the camera; in Manual, what the marks on the court mean (1.2 15a); in Auto, the boosts. */
export const COURT_OTHER_CONTROLS: ReadonlyArray<{ action: string; how: string }> = [
  { action: "Camera look", how: "V (L3 on a pad) switches between TV and Game" },
  { action: "Game views", how: "1 to 6 pick a view (and the Game look); on a pad RT / R2 steps to the next view and LT / L2 to the one before, and the D-pad's left and right do the same. A, X, Y and B never move the camera" },
  { action: "Zoom", how: "+ and - (and the mouse wheel when watching) move in and out; the - and + on the camera pill" },
  { action: "On the court (Manual)", how: "a ring under the player you control; a cross on the sand where the ball will land; a diamond over your partner when the next touch is hers" },
  { action: "Skip", how: "Enter (R3 on a pad) skips what is playing between points: the close-ups, the replay, the walk-on, the celebration" },
  { action: "Boosts", how: "Auto only: the A and D keys, or click the boost buttons. Each is on for 3 points, then both rest for 5. A Manual match has none" },
];

// ── 1.2 15d: assists in Manual, as in motorcycle games ──────────────────────
// Six aids, each on or off, with three presets on top (Full, Some, Off). A new player starts on Full and winds
// them off as his timing gets better. Remembered on this PC, sent to the court when it has loaded and whenever
// they change here (pages/court.tsx "vbe-assists" -> MatchManager.SetAssists); changeable during a match.
export type CourtAssists = { positioning: boolean; switching: boolean; passAim: boolean; spikeRunUp: boolean; timing: boolean; serve: boolean };
export type AssistPreset = "full" | "some" | "off";
export const COURT_ASSISTS_KEY = "vbe-court-assists";
export const ASSIST_PRESETS: Record<AssistPreset, CourtAssists> = {
  full: { positioning: true, switching: true, passAim: true, spikeRunUp: true, timing: true, serve: true },
  some: { positioning: true, switching: true, passAim: true, spikeRunUp: false, timing: false, serve: false },
  // 28d (Rob, 2 Dec): Off gives no help with the touches, but control still passes to whichever of his pair plays the
  // next ball, while the ball is in flight ("we just need our player indicator to switch when ball is in flight").
  off: { positioning: false, switching: true, passAim: false, spikeRunUp: false, timing: false, serve: false },
};
export const ASSISTS: ReadonlyArray<{ key: keyof CourtAssists; label: string; what: string }> = [
  { key: "positioning", label: "Positioning", what: "The player you control runs to where the ball will come down by herself; you can still steer her." },
  { key: "switching", label: "Player switching", what: "Control passes to whichever of your pair should play the next ball." },
  { key: "passAim", label: "Pass aim", what: "A dig goes to your setter and a set to the hitting spot. Off: your stick aims them." },
  { key: "spikeRunUp", label: "Spike run-up", what: "She makes the approach and the jump herself; you choose the moment and the direction of the hit." },
  { key: "timing", label: "Timing window", what: "Wider, so a slightly early or late press still makes a good contact." },
  { key: "serve", label: "Serve", what: "The power bar stops itself in the good zone unless you stop it first." },
];

export function readCourtAssists(): CourtAssists {
  try {
    const parsed = JSON.parse(localStorage.getItem(COURT_ASSISTS_KEY) ?? "null") as Partial<CourtAssists> | null;
    if (!parsed) return { ...ASSIST_PRESETS.full };
    const a = { ...ASSIST_PRESETS.full };
    for (const k of Object.keys(a) as Array<keyof CourtAssists>) if (typeof parsed[k] === "boolean") a[k] = parsed[k] as boolean;
    // 28d: every aid off was the Off preset before 2 Dec; it is now Off with Player switching on
    if (ASSISTS.every(({ key }) => !a[key])) return { ...ASSIST_PRESETS.off };
    return a;
  } catch { return { ...ASSIST_PRESETS.full }; }
}

export function saveCourtAssists(a: CourtAssists): void {
  try { localStorage.setItem(COURT_ASSISTS_KEY, JSON.stringify(a)); } catch { /* not remembered, still used */ }
}

/** The preset these aids match, or null when they are a mix of his own. */
export function assistPreset(a: CourtAssists): AssistPreset | null {
  return (Object.keys(ASSIST_PRESETS) as AssistPreset[]).find((p) => ASSISTS.every(({ key }) => ASSIST_PRESETS[p][key] === a[key])) ?? null;
}

/** As the court reads them: "pos=1;sw=1;aim=1;spike=1;time=1;serve=1". */
export function assistsPrefs(a: CourtAssists = readCourtAssists()): string {
  const b = (v: boolean) => (v ? "1" : "0");
  return `pos=${b(a.positioning)};sw=${b(a.switching)};aim=${b(a.passAim)};spike=${b(a.spikeRunUp)};time=${b(a.timing)};serve=${b(a.serve)}`;
}

// ── 1.2 D5: the player's own banner in the crowd ─────────────────────────────
// Typed in Settings > Match presentation, remembered on this PC, sent to the court when it has
// loaded (pages/court.tsx "vbe-banner" -> CrowdBanners.SetCustomBanner). Empty: no banner of his.
export const COURT_BANNER_KEY = "vbe-court-banner";
export const BANNER_MAX = 28;
export function readCourtBanner(): string {
  try { return (localStorage.getItem(COURT_BANNER_KEY) ?? "").slice(0, BANNER_MAX); } catch { return ""; }
}
export function saveCourtBanner(text: string): void {
  try { localStorage.setItem(COURT_BANNER_KEY, text.slice(0, BANNER_MAX)); } catch { /* not remembered */ }
}

// ── 1.2 section 11a: graphics quality ────────────────────────────────────────
// Settings > Display, "Graphics": High (the default, what Rob sees on his PC), Medium or Low for a slower PC.
// Remembered on this PC and sent to the court when it has loaded (pages/court.tsx "vbe-graphics" ->
// GraphicsQuality.SetQuality, a Unity quality level of the same name).
export const GRAPHICS_KEY = "vbe-graphics-quality";
export type GraphicsLevel = "high" | "medium" | "low";
export const GRAPHICS_LEVELS: Array<{ level: GraphicsLevel; label: string; about: string }> = [
  { level: "high", label: "High", about: "Full resolution, smooth edges, sharp shadows and textures. For a strong graphics card." },
  { level: "medium", label: "Medium", about: "Full resolution with lighter edge smoothing and shadows." },
  { level: "low", label: "Low", about: "Draws at a lower resolution, no edge smoothing. For an older or laptop PC." },
];
export function readGraphics(): GraphicsLevel {
  try { const v = localStorage.getItem(GRAPHICS_KEY); return v === "medium" || v === "low" ? v : "high"; } catch { return "high"; }
}
export function saveGraphics(level: GraphicsLevel): void {
  try { localStorage.setItem(GRAPHICS_KEY, level); } catch { /* not remembered, still used */ }
}

// ── 1.2 section 5: guest commentators in career matches ──────────────────────
// Settings > Match presentation, "Guest commentators": on (the default), a celebrity guest joins the two
// residents in the booth for each career match, Roxy or Kai at random; off, the residents alone. Sent to
// the court on its address (?guests=0). An exhibition's guest is the pick screen's own choice.
export const COURT_GUESTS_KEY = "vbe-court-guests";
export function readCourtGuests(): boolean {
  try { return localStorage.getItem(COURT_GUESTS_KEY) !== "off"; } catch { return true; }
}
export function saveCourtGuests(on: boolean): void {
  try { localStorage.setItem(COURT_GUESTS_KEY, on ? "on" : "off"); } catch { /* not remembered */ }
}
