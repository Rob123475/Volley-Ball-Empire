import { useEffect, useRef, useState } from "react";
import { readControlMode, saveControlMode, courtVolumes, MATCH_VOLUME_EVENT, MATCH_VOLUME_KEY, type ControlMode, readCourtCamera, saveCourtCamera, cameraPrefs, cameraFromCourt, type CourtCamera, readCourtSkips, saveCourtSkips, skipsPrefs, type CourtSkips, readCourtBanner, readCourtGuests, readGraphics, readCourtAssists, assistsPrefs, type CourtAssists } from "@/lib/court-settings";
import { SoundSettings } from "@/components/sound-settings";
import { ControlsSettings } from "@/components/controls-settings";
import { CameraSettings } from "@/components/camera-settings";
import { SkipSettings } from "@/components/skip-settings";
import { ExitGame } from "@/components/exit-game";
import { useMusic } from "@/components/music/music-provider";
import { useLocation } from "wouter";
import { getNet } from "@/lib/online-net";
import { useQueryClient } from "@tanstack/react-query";
import { Monitor, UploadCloud, Loader2, LogOut, Settings as SettingsIcon, X, Pause, Play } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useListCareerSaves,
  getListCareerSavesQueryKey,
} from "@workspace/api-client-react";

type BuildState = "checking" | "available" | "unavailable";

// Final brief 5 Oct, Part C, and Update 1, overnight part 8: Auto or Manual is
// chosen on the Settings page (lib/court-settings.ts, the same stored key). It
// goes to the court in its URL when the court opens; the court can still
// switch it with Tab / View / Share, and tells this page, which stores it.
//
// Rob, 16 Oct: a Pause button above the court, in Auto and Manual. The court's
// own page pauses it (unity-build/index.html, "vbe-pause") and says when it has
// ("unity-paused:1" / ":0"); only Resume starts it again.
//
// Rob, 16 Oct: Settings on the match screen, without leaving the match (which
// forfeits it). The gear above the court opens Sound (master, music, crowd,
// commentary) and Controls (Auto / Manual and the controls) over the court;
// every change goes to the court at once. The court keeps playing, and is
// heard, while the focus is on these settings (unity-build/index.html).

export default function ThreeDCourt() {
  const [buildState, setBuildState] = useState<BuildState>("checking");
  const [unityLoaded, setUnityLoaded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // 1.2 13a: H / D-pad down on the court opens Settings here, at Controls (the court's own controls box is gone).
  const controlsRef = useRef<HTMLHeadingElement>(null);
  const [toControls, setToControls] = useState(0);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  // Overnight brief 30 Sep, item 23: leaving a match in play asks first.
  const [confirmLeave, setConfirmLeave] = useState(false);
  // Part C: the mode the court opened with (in its URL, so set once).
  // 1.2 D6: an exhibition game (the pick screen's id). Played (Manual) when a person plays in it; it reports nothing to a career, and it ends back at the pick screen.
  const exhibitionId = new URLSearchParams(window.location.search).get("exhibitionId");
  const exhibitionPlayed = new URLSearchParams(window.location.search).get("played") === "1";
  // 1.2 section 27 step 3: an online Exhibition against a friend (pages/exhibition-online.tsx): it ends back on the online screen.
  const exhibitionOnline = !!exhibitionId && new URLSearchParams(window.location.search).get("online") === "1";
  // section 27 step 5: a competition's match goes back to the competition
  const exhibitionComp = !!exhibitionId && new URLSearchParams(window.location.search).get("comp") === "1";
  const leaveTo = exhibitionOnline ? "/exhibition/online" : exhibitionComp ? "/exhibition/competition" : exhibitionId ? "/exhibition" : "/";
  // the court's NetBridge.jslib reads window.vbeNet: made before the court loads
  useState(() => (exhibitionOnline ? getNet() : null));
  const [openingMode] = useState<ControlMode>(() => (exhibitionId ? (exhibitionPlayed ? "manual" : "auto") : readControlMode()));
  // The mode now: the opening one, then the court's own switches and the settings over the match.
  const [mode, setMode] = useState<ControlMode>(openingMode);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // 1.2 B1: the camera look for each kind of match (Settings > Camera), and what the court changes.
  const [camera, setCamera] = useState<CourtCamera>(readCourtCamera);
  // 1.2 B5: skip to next serve, skip replays (Settings > Match presentation).
  const [skips, setSkips] = useState<CourtSkips>(readCourtSkips);
  const [paused, setPaused] = useState(false);

  // matchId set by match-day-modal's "Watch Match" button (navigate(`/court?matchId=...`)).
  // Unity reads this from its own iframe location and calls
  // GET /unity/match-state?matchId=<id>.
  const matchId = new URLSearchParams(window.location.search).get("matchId");
  // 1.1.3 (A4b): an Empire Nations Cup match (the schedule's and Dashboard's Watch). Auto only,
  // unless it is the nation the player coaches (nationsManual=1; the court checks it too).
  const nationsMatchId = new URLSearchParams(window.location.search).get("nationsMatchId");
  const manualAllowed = !nationsMatchId || new URLSearchParams(window.location.search).get("nationsManual") === "1";

  // R-38: the build also needs the career id. /unity/match-state is career-scoped
  // and used to read it from the session, which the Unity side never has - the
  // WebGL build runs in an iframe with no app session, and Editor Play mode has no
  // cookie at all. So the id travels in the URL, and Unity reads it back out of
  // its own location.
  const { data: savesData } = useListCareerSaves({
    query: { queryKey: getListCareerSavesQueryKey() },
  });
  const careerSaveId = savesData?.activeCareerSaveId ?? null;

  // Undefined means the query has not settled. Waiting matters: mounting the
  // iframe before the id is known and then adding it would change src and reload
  // the whole Unity build.
  const careerSettled = savesData !== undefined;

  const unityQuery = (() => {
    const p = new URLSearchParams();
    if (careerSaveId != null) p.set("careerSaveId", String(careerSaveId));
    if (matchId) p.set("matchId", matchId);
    if (nationsMatchId) p.set("nationsMatchId", nationsMatchId);
    if (exhibitionId) p.set("exhibitionId", exhibitionId);
    if (!exhibitionId && !readCourtGuests()) p.set("guests", "0");   // 1.2 section 5: the player switched the career guests off
    if (openingMode === "manual" && manualAllowed) p.set("mode", "manual");
    const qs = p.toString();
    return qs ? `?${qs}` : "";
  })();

  useEffect(() => {
    const buildUrl = `${import.meta.env.BASE_URL}unity-build/index.html`;
    fetch(buildUrl, { method: "HEAD" })
      .then((r) => setBuildState(r.ok ? "available" : "unavailable"))
      .catch(() => setBuildState("unavailable"));
  }, []);

  // Listen for a postMessage from the Unity iframe to know it finished loading.
  // Unity calls this automatically when the game is ready if we add the hook.
  // As a fallback we also poll a flag set by the Unity HTML when it finishes.
  // Unity brief item 5, overnight 1 Oct N-29: when the match is over the court
  // shows its result in a box until the player presses Continue (nothing leaves
  // by itself), then says "unity-match-finished": the result is already
  // recorded, so this goes straight back to the dashboard, with every screen's
  // data refreshed.
  // 1.2 6e: the soundtrack plays from the band's stage. The court says how loud the stage is where
  // its camera is ("vbe-stage-audio:G"); the player plays the song at its volume times G. The court
  // is told whether a song is playing, so the band plays or stands idle.
  const music = useMusic();
  const setStageGain = music?.setStageGain;
  const musicSounding = !!music && music.playing && !music.muted && music.volume > 0;
  const soundingRef = useRef(musicSounding);
  soundingRef.current = musicSounding;
  function sendMusic(on: boolean = soundingRef.current) {
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-music", playing: on }, "*");
  }
  useEffect(() => { sendMusic(musicSounding); }, [musicSounding]);
  useEffect(() => {
    function onStage(e: MessageEvent) {
      if (typeof e.data !== "string" || !e.data.startsWith("vbe-stage-audio:")) return;
      const g = Number(e.data.slice("vbe-stage-audio:".length));
      if (Number.isFinite(g)) setStageGain?.(g);
    }
    window.addEventListener("message", onStage);
    return () => window.removeEventListener("message", onStage);
  }, [setStageGain]);

  useEffect(() => {
    function handleMessage(e: MessageEvent) {
      if (e.data === "unity-loaded") {
        setUnityLoaded(true);
        sendMatchVolume();
        sendCamera();
        sendSkips();
        sendAssists();
        sendMusic();
        // 1.2 D5: the player's own banner for the crowd to hold up.
        iframeRef.current?.contentWindow?.postMessage({ type: "vbe-banner", text: readCourtBanner() }, "*");
        // 1.2 11a: Settings > Display, Graphics (High, Medium, Low).
        iframeRef.current?.contentWindow?.postMessage({ type: "vbe-graphics", level: readGraphics() }, "*");
        // Part C: the keyboard goes to the court, so WASD, Tab and the rest work at once.
        iframeRef.current?.focus();
        iframeRef.current?.contentWindow?.focus();
      }
      // Part C: the court switched mode itself (Tab / View / Share).
      if (typeof e.data === "string" && e.data.startsWith("unity-control-mode:")) {
        const m: ControlMode = e.data.endsWith("manual") ? "manual" : "auto";
        saveControlMode(m);
        setMode(m);
      }
      // 1.2 B1: the camera look changed on the court (keys 1-6, V, the pad): remembered for that kind of match.
      if (typeof e.data === "string" && e.data.startsWith("unity-camera:")) {
        const next = cameraFromCourt(e.data);
        if (next) setCamera(next);
      }
      if (e.data === "unity-paused:1" || e.data === "unity-paused:0") setPaused(e.data === "unity-paused:1");
      // 1.2 13a: H / D-pad down on the court: Settings, at Controls.
      if (e.data === "unity-open-settings:controls") {
        setSettingsOpen(true);
        setToControls((n) => n + 1);
      }
      // A Nations Cup match too (1.1.3 rebuild C1: Rob's rule is the dashboard, where the day's other Cup matches have their Watch buttons).
      if (e.data === "unity-match-finished") {
        queryClient.invalidateQueries();
        navigate(leaveTo);
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [navigate, queryClient, leaveTo]);

  // Update 1, O-5: the match sound's volumes (Settings > Sound) go to the
  // court when it has loaded and whenever they change, the way the control
  // mode's message goes (unity-build/index.html passes it to MatchManager).
  function sendMatchVolume() {
    // Each of the court's volumes times the master (Rob, 16 Oct).
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-volume", ...courtVolumes() }, "*");
  }
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === MATCH_VOLUME_KEY) sendMatchVolume(); };
    window.addEventListener(MATCH_VOLUME_EVENT, sendMatchVolume);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(MATCH_VOLUME_EVENT, sendMatchVolume);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // 1.2 B1: both camera choices go to the court when it has loaded and when they change here.
  function sendCamera(c: CourtCamera = readCourtCamera()) {
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-camera", prefs: cameraPrefs(c) }, "*");
  }
  // 1.2 B5: the skip switches go to the court when it has loaded and when they change here.
  function sendSkips(k: CourtSkips = readCourtSkips()) {
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-skips", prefs: skipsPrefs(k) }, "*");
  }
  // 1.2 15d: the assists go to the court when it has loaded and whenever they change in its settings.
  function sendAssists(a: CourtAssists = readCourtAssists()) {
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-assists", prefs: assistsPrefs(a) }, "*");
  }
  function chooseSkips(k: CourtSkips) {
    setSkips(k);
    saveCourtSkips(k);
    sendSkips(k);
  }
  function chooseCamera(c: CourtCamera) {
    setCamera(c);
    saveCourtCamera(c);
    sendCamera(c);
  }

  // The settings over the match: Auto or Manual goes to the court at once (its own page passes it on).
  function chooseMode(m: ControlMode) {
    // 1.1.3 (A4b): a Nations Cup match of a nation he doesn't coach is watched in Auto only.
    if (m === "manual" && !manualAllowed) return;
    setMode(m);
    saveControlMode(m);
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-control-mode", mode: m }, "*");
  }
  function togglePause() {
    iframeRef.current?.contentWindow?.postMessage({ type: "vbe-pause", paused: !paused }, "*");
  }
  // 1.2 13a: once the panel is open, Controls at its top and the keyboard on it (Esc closes it, back to the court).
  useEffect(() => {
    if (toControls === 0) return;
    controlsRef.current?.scrollIntoView({ block: "start" });
    controlsRef.current?.focus();
  }, [toControls]);

  function closeSettings() {
    setSettingsOpen(false);
    // The keyboard goes back to the court.
    iframeRef.current?.focus();
    iframeRef.current?.contentWindow?.focus();
  }

  // Unity brief item 5: the only way out used to be closing the game. Leaving
  // mid-match finishes it from the last score the court sent (item 4) and goes
  // back to the dashboard.
  async function leaveMatch() {
    setLeaving(true);
    setLeaveError(null);
    // section 27 step 3: the friend's court is told at once (Lockstep.cs: "bye"); the AI plays this pair there
    if (exhibitionOnline) getNet()?.sendMatch("bye");
    try {
      if (matchId) {
        const r = await fetch(`/api/matches/${matchId}/leave`, { method: "POST", credentials: "same-origin" });
        if (!r.ok && r.status !== 409) throw new Error(`HTTP ${r.status}`);
      }
      queryClient.invalidateQueries();
      // A Nations Cup match left part-way is finished by the engine at the end of its day, from its last score.
      navigate(leaveTo);
    } catch (err) {
      setLeaveError(err instanceof Error ? err.message : String(err));
      setLeaving(false);
    }
  }

  // N-30: the bar always fits the window: it is the full width of the court
  // page (pinned to the window in App.tsx), the note wraps onto a second line
  // rather than run under the button, and the button never shrinks or wraps.
  const leaveBar = (
    <div
      data-testid="court-leave-bar"
      style={{
        display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "6px 12px",
        padding: "6px 12px", background: "rgba(0,0,0,0.9)", borderBottom: "1px solid rgba(255,255,255,0.1)",
        flexShrink: 0, color: "rgba(255,255,255,0.7)", fontSize: "12px", width: "100%", boxSizing: "border-box",
      }}
    >
      <span style={{ flex: "1 1 160px", minWidth: 0, overflowWrap: "anywhere" }}>
        {leaveError ? `Could not leave: ${leaveError}`
          : matchId ? "Leaving forfeits the match."
          : nationsMatchId ? `Empire Nations Cup${manualAllowed ? " · your nation: Auto or Manual" : " · Auto only"}. Leaving: the rest is played out at the end of the day.`
          : ""}
      </span>
      {unityLoaded && (
        <button
          type="button"
          data-testid="button-court-pause"
          aria-pressed={paused}
          onClick={togglePause}
          style={{
            flexShrink: 0, whiteSpace: "nowrap", marginLeft: "auto",
            display: "flex", alignItems: "center", gap: "6px", padding: "6px 14px", borderRadius: "6px",
            background: paused ? "rgba(245,158,11,0.85)" : "rgba(255,255,255,0.12)", color: paused ? "black" : "white", fontWeight: 700, fontSize: "12px",
            border: "1px solid rgba(255,255,255,0.25)", cursor: "pointer",
          }}
        >
          {paused ? <Play style={{ width: 14, height: 14 }} /> : <Pause style={{ width: 14, height: 14 }} />}
          {paused ? "Resume" : "Pause"}
        </button>
      )}
      <button
        type="button"
        data-testid="button-court-settings"
        aria-label="Settings"
        aria-expanded={settingsOpen}
        onClick={() => (settingsOpen ? closeSettings() : setSettingsOpen(true))}
        style={{
          flexShrink: 0, whiteSpace: "nowrap", marginLeft: unityLoaded ? undefined : "auto",
          display: "flex", alignItems: "center", gap: "6px", padding: "6px 14px", borderRadius: "6px",
          background: settingsOpen ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.12)", color: "white", fontWeight: 700, fontSize: "12px",
          border: "1px solid rgba(255,255,255,0.25)", cursor: "pointer",
        }}
      >
        <SettingsIcon style={{ width: 14, height: 14 }} />
        Settings
      </button>
      <button
        type="button"
        data-testid="button-leave-match"
        onClick={() => (matchId ? setConfirmLeave(true) : leaveMatch())}
        disabled={leaving}
        style={{
          flexShrink: 0, whiteSpace: "nowrap",
          display: "flex", alignItems: "center", gap: "6px", padding: "6px 14px", borderRadius: "6px",
          background: "rgba(255,255,255,0.12)", color: "white", fontWeight: 700, fontSize: "12px",
          border: "1px solid rgba(255,255,255,0.25)", cursor: leaving ? "default" : "pointer", opacity: leaving ? 0.6 : 1,
        }}
      >
        {leaving ? <Loader2 style={{ width: 14, height: 14 }} /> : <LogOut style={{ width: 14, height: 14 }} />}
        {matchId ? "Leave match" : nationsMatchId ? "Leave" : "Back to dashboard"}
      </button>
      <AlertDialog open={confirmLeave} onOpenChange={setConfirmLeave}>
        <AlertDialogContent data-testid="dialog-leave-match">
          <AlertDialogHeader>
            <AlertDialogTitle>Leave the match?</AlertDialogTitle>
            <AlertDialogDescription>
              Leaving forfeits it: it counts as a loss and pays no prize money.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-stay-in-match">Stay</AlertDialogCancel>
            <AlertDialogAction data-testid="button-confirm-leave" onClick={leaveMatch}>
              Leave and forfeit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  if (buildState === "checking" || !careerSettled) {
    return (
      <div
        style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
        className="text-muted-foreground text-sm"
      >
        {buildState === "checking" ? "Checking for Unity build…" : "Loading career…"}
      </div>
    );
  }

  if (buildState === "available") {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
        {leaveBar}
        {paused && (
          <div
            data-testid="court-paused"
            style={{
              position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 40,
              padding: "14px 28px", borderRadius: 12, background: "rgba(0,0,0,0.8)", color: "white",
              fontWeight: 900, fontSize: 28, letterSpacing: 2, pointerEvents: "none",
            }}
          >
            PAUSED
          </div>
        )}
        {settingsOpen && (
          <div
            role="dialog"
            aria-label="Settings"
            data-testid="court-settings-overlay"
            className="bg-background text-foreground border border-border shadow-2xl"
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); closeSettings(); } }}
            style={{
              position: "fixed", top: 52, right: 12, zIndex: 50, width: "min(620px, calc(100% - 24px))",
              maxHeight: "calc(100% - 64px)", overflowY: "auto", borderRadius: 12, padding: 16,
            }}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="text-lg font-black tracking-tight text-primary">Settings</h2>
              <button type="button" onClick={closeSettings} aria-label="Close settings" data-testid="button-close-court-settings"
                className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground mb-3">The match carries on. Every change applies at once.</p>
            <h3 className="text-sm font-bold mb-2">Sound</h3>
            <SoundSettings onCourt />
            <h3 ref={controlsRef} tabIndex={-1} className="text-sm font-bold mt-5 mb-2 outline-none" data-testid="court-settings-controls">Controls</h3>
            <ControlsSettings mode={mode} onChoose={chooseMode} onAssists={sendAssists} />
            <h3 className="text-sm font-bold mt-5 mb-2">Camera</h3>
            <CameraSettings camera={camera} onChange={chooseCamera} />
            <h3 className="text-sm font-bold mt-5 mb-2">Match presentation</h3>
            <SkipSettings skips={skips} onChange={chooseSkips} />
            <div className="mt-5 flex justify-end">
              <ExitGame matchId={matchId} />
            </div>
          </div>
        )}
        <iframe
          ref={iframeRef}
          src={`${import.meta.env.BASE_URL}unity-build/index.html${unityQuery}`}
          title="Beach Volleyball 3D Court"
          allow="fullscreen"
          onLoad={() => {
            // The iframe load fires when the HTML is parsed — not when Unity finishes.
            // We give Unity up to 5 minutes to call postMessage("unity-loaded").
            // If it never arrives, show a subtle hint but keep the iframe visible.
          }}
          style={{
            width: "100%",
            flex: 1,
            border: 0,
            display: "block",
            minWidth: 0,
            minHeight: 0,
          }}
        />
        {!unityLoaded && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 16px",
              background: "rgba(0,0,0,0.85)",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              fontSize: "12px",
              color: "rgba(255,255,255,0.45)",
              flexShrink: 0,
            }}
          >
            <Loader2
              style={{ width: 12, height: 12, animation: "spin 1s linear infinite" }}
            />
            {/* Unity brief item 6: the download size shown here was stale
                and changes with every export, so no number. The court's page
                posts "unity-loaded" when it is ready, which hides this strip. */}
            <span>Loading the 3D court…</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1.5rem", textAlign: "center", padding: "1.5rem" }}
    >
      <div className="rounded-full bg-muted p-5">
        <Monitor className="h-10 w-10 text-muted-foreground" />
      </div>
      <div className="space-y-2 max-w-sm">
        <h2 className="text-lg font-bold tracking-tight">Unity 3D Court not available</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Upload the latest Unity WebGL build to{" "}
          <code className="text-xs bg-muted rounded px-1.5 py-0.5 font-mono">
            public/unity-build/
          </code>{" "}
          to enable the 3D match viewer.
        </p>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground border border-dashed border-border rounded-lg px-4 py-3">
        <UploadCloud className="h-4 w-4 shrink-0" />
        <span>
          Place <code className="font-mono">index.html</code> and Unity build files in{" "}
          <code className="font-mono">public/unity-build/</code>
        </span>
      </div>
    </div>
  );
}
