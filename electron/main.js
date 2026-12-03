const { app, BrowserWindow, Menu, dialog, ipcMain } = require("electron");
// Update 1, overnight part 8: the window's settings (Settings > Display), remembered in userData.
const windowSettings = require("./window-settings");
// 1.2 demo: the real game or the demo, kept apart (electron/edition.js).
const edition = require("./edition");
const path = require("path");
const fs = require("fs");
const { fork } = require("child_process");
const http = require("http");

// ── Paths ────────────────────────────────────────────────────────────────────
// process.resourcesPath only points into your packaged app once electron-builder
// has run. In dev (electron:dev, unpackaged) it points inside Electron's own
// install folder instead — so we resolve straight from the repo when unpackaged.
// Must run before any app.getPath("userData") call below: Electron derives the
// userData folder from the app name, which otherwise comes from the monorepo's
// package.json "name" ("workspace") and put every player's save in a folder
// called workspace. migrateLegacyUserData() below moves an existing one across.
const APP_NAME = edition.appName;

// The name this app shipped under immediately before R-23's rename. Kept
// separate from LEGACY_APP_DIRS below: that list is COPY semantics for
// several older, already-historical names, but this one specific hand-off
// (Rob's real live save was under this exact name) gets MOVE semantics —
// see migrateRenamedAppData() in ensureUserDb().
const PREVIOUS_APP_NAME = "Volleyball Empire";

// Electron derives userData from the app name, and the app name differs by how
// the game was started: an unpackaged dev run takes it from the monorepo's root
// package.json "name" ("workspace"), a packaged build takes it from
// electron-builder's productName. Neither is the name we want on disk, so the
// path is set explicitly here and APP_NAME is the only thing that decides it.
//
// The root package.json "name" is deliberately NOT renamed: it is the pnpm
// workspace identifier, and changing it would move the dev save folder as a
// side effect of a packaging change — exactly the kind of coupling this block
// exists to remove.
const defaultUserDataPath = app.getPath("userData");
const appDataRoot = path.dirname(defaultUserDataPath);
app.setName(APP_NAME);
const userDataPath = path.join(appDataRoot, APP_NAME);
app.setPath("userData", userDataPath);

// Every folder name this game's saves have ever lived under, newest first.
// Enumerated rather than derived, because the derived value depends on whether
// the build is packaged and would silently miss the other case.
const LEGACY_APP_DIRS = [
  "Volley-Ball-Empire",   // previous APP_NAME
  "Volley-Ball Empire",   // launcher/shortcut spelling
  "Volleyball-Empire",
  "workspace",            // the pnpm workspace name — where dev saves actually went
];

const isPackaged = app.isPackaged;
const repoRoot = path.join(__dirname, ".."); // electron/ -> repo root

// Bundled starter DB (copied into resources by electron-builder — see package.json extraResources)
const bundledDbPath = isPackaged
  ? path.join(process.resourcesPath, "starter-db", "volleyball-empire.sqlite")
  : path.join(repoRoot, "lib", "db", "volleyball-empire.sqlite");

// Writable per-user location the app actually reads/writes from.
// Copying the starter DB here on first launch means every subsequent launch
// re-uses the player's saved progress instead of resetting to the bundled starter.
const userDbPath = path.join(userDataPath, "volleyball-empire.sqlite");

/**
 * Bring a save forward from any folder the game used to write to.
 *
 * Copies rather than moves, so the original is untouched and a failure costs
 * nothing. Never overwrites an existing save at the new path. The -wal sidecar
 * is copied too and is not optional: SQLite keeps recent writes there until a
 * checkpoint, so copying only the .sqlite silently drops the most recent
 * progress — which is the part a player would notice.
 */
function migrateLegacyUserData() {
  if (fs.existsSync(userDbPath)) return;   // already have a save here

  let best = null;
  for (const dir of LEGACY_APP_DIRS) {
    const candidate = path.join(appDataRoot, dir, "volleyball-empire.sqlite");
    if (candidate === userDbPath) continue;
    if (!fs.existsSync(candidate)) continue;
    // Prefer the most recently written save, counting the WAL: a save whose
    // newest writes are still in the sidecar has a stale .sqlite mtime.
    let mtime = 0;
    for (const suffix of ["", "-wal"]) {
      try {
        const t = fs.statSync(`${candidate}${suffix}`).mtimeMs;
        if (t > mtime) mtime = t;
      } catch { /* sidecar absent — fine */ }
    }
    if (!best || mtime > best.mtime) best = { db: candidate, dir, mtime };
  }

  if (!best) return;

  try {
    fs.mkdirSync(userDataPath, { recursive: true });
    fs.copyFileSync(best.db, userDbPath);
    for (const suffix of ["-wal", "-shm"]) {
      const src = `${best.db}${suffix}`;
      if (fs.existsSync(src)) fs.copyFileSync(src, `${userDbPath}${suffix}`);
    }
    console.log(`Migrated save data from ${best.dir} to ${APP_NAME}`);
  } catch (err) {
    // Non-fatal: the game still starts, just with a fresh save. Say so loudly
    // rather than letting a player think their career vanished silently.
    console.error("Could not migrate legacy save data:", err);
    try {
      dialog.showErrorBox(
        "Could not move your existing save",
        `${APP_NAME} found an earlier save in "${best.dir}" but could not ` +
          `copy it to its new location.

Your old save has NOT been changed — ` +
          `it is still at:
${path.dirname(best.db)}

${err && err.message ? err.message : String(err)}`
      );
    } catch { /* dialog unavailable this early — the log line still stands */ }
  }
}

// The compiled API server (bundled via extraResources: api-server/dist -> server/dist)
const serverEntry = isPackaged
  ? path.join(process.resourcesPath, "server", "dist", "index.mjs")
  : path.join(repoRoot, "artifacts", "api-server", "dist", "index.mjs");

// Built frontend static files. Computed explicitly here (same pattern as
// serverEntry/bundledDbPath above) and passed to the server via env var —
// we stopped relying on the server reading process.resourcesPath itself,
// since that's been observed to resolve inconsistently across launches
// inside a forked (ELECTRON_RUN_AS_NODE) child process.
const publicDir = isPackaged
  ? path.join(process.resourcesPath, "public")
  : path.join(repoRoot, "artifacts", "api-server", "dist", "public");

// R-23: same publicDir resolution as above — this file ships as part of the
// frontend's own public/ folder (synced into publicDir by sync:public in
// dev, and by the "public" extraResource when packaged), so no separate
// packaged/dev branch is needed here.
const windowIconPath = path.join(publicDir, "images", "brand", "bve-icon-256.ico");

const SERVER_PORT = edition.serverPort;

let serverProcess = null;
let mainWindow = null;
let isQuitting = false;

// R-23: renaming productName moves userData to a new folder. migrateLegacyUserData()
// above already handles several older, already-historical names via COPY (it has
// for a while, and there is no reason to disturb those folders further). This one
// hand-off is different on purpose: it is the name the app shipped under until
// today, Rob's real save is under it right now, and Rob asked for it explicitly —
// MOVE the save files into the new folder (so they are not left duplicated across
// two folders going forward), but never delete the old folder itself, so what
// used to be there is still visible on disk as an (empty) breadcrumb.
function migrateRenamedAppData() {
  if (fs.existsSync(userDbPath)) return; // new folder already has a save — never overwrite it

  const oldDir = path.join(appDataRoot, PREVIOUS_APP_NAME);
  if (oldDir === userDataPath) return; // APP_NAME didn't actually change
  const oldDbPath = path.join(oldDir, "volleyball-empire.sqlite");
  if (!fs.existsSync(oldDbPath)) return; // nothing under the old name to move

  try {
    fs.mkdirSync(userDataPath, { recursive: true });
    const moved = [];
    for (const suffix of ["", "-wal", "-shm"]) {
      const src = `${oldDbPath}${suffix}`;
      if (fs.existsSync(src)) {
        fs.renameSync(src, `${userDbPath}${suffix}`);
        moved.push(path.basename(src));
      }
    }
    console.log(
      `Moved save data from "${PREVIOUS_APP_NAME}" to "${APP_NAME}" (${moved.join(", ")}). ` +
        `The old folder is left in place, empty: ${oldDir}`,
    );
  } catch (err) {
    // Non-fatal: ensureUserDb() below falls back to copying the starter DB if
    // nothing ended up at userDbPath, so the game still starts either way.
    console.error(`Could not move save data from "${PREVIOUS_APP_NAME}":`, err);
  }
}

// ── First-launch DB setup ────────────────────────────────────────────────────
// R-65: the bundled starter DB is only ever COPIED. bundledDbPath lives under
// process.resourcesPath in a packaged build — for Steam, a library folder the
// game must not write to — so nothing opens it where it is installed, not even
// read-only: SQLite opening a WAL-mode database creates -wal/-shm files beside
// it. The package carries the single .sqlite file and no sidecars
// (scripts/after-pack.cjs), so a copy of that one file is the whole database.
// (This used to copy -wal/-shm sidecars from beside the bundled file too; the
// server's own read-only reference check had been creating them there.)
function ensureUserDb() {
  // Priority order matters: migrateRenamedAppData() is the specific, most
  // relevant hand-off (the name the app shipped under until today) and must
  // get first refusal, before migrateLegacyUserData()'s broader net gets a
  // chance to claim userDbPath with some older, less relevant folder — R-23
  // found this the hard way: with the call order the other way round,
  // migrateLegacyUserData() reached an unrelated empty "workspace" folder
  // first and copied it in before migrateRenamedAppData() ever got to look
  // at the real save.
  // The 1.2 demo never brings a save forward: it starts from the starter DB.
  if (edition.bringOldSavesForward) {
    migrateRenamedAppData();
    migrateLegacyUserData();
  }
  if (!fs.existsSync(userDbPath)) {
    fs.mkdirSync(path.dirname(userDbPath), { recursive: true });
    fs.copyFileSync(bundledDbPath, userDbPath);
  }
}

// R-65: the server compares every save with the starter DB at boot (R-28/R-33/
// R-34 reference data). It is handed this private copy, refreshed from the
// bundled file on every launch, never the installed file. The .db extension
// keeps it out of Steam Auto-Cloud's *.sqlite pattern — it is not save data —
// and any sidecars the read-only reference check leaves sit beside the copy,
// in userData, where the game may write.
const starterReferencePath = path.join(userDataPath, "starter-reference.db");

function refreshStarterReference() {
  fs.mkdirSync(userDataPath, { recursive: true });
  // A stale -wal left beside an older copy would be replayed into the new one.
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    fs.rmSync(`${starterReferencePath}${suffix}`, { force: true });
  }
  fs.copyFileSync(bundledDbPath, starterReferencePath);
}

// ── Steam ───────────────────────────────────────────────────────────────────
/**
 * ACH: the Steam connection lives here because Steam attaches to the process
 * the player launched — this one — and not to the API server we fork.
 *
 * NO STEAM IS A NORMAL CONDITION. Rob's own launches are `pnpm run
 * electron:dev`, with no Steam client and no app id; so is anybody running the
 * game outside Steam. Every path below is wrapped, `steamClient` stays null,
 * and the game behaves exactly as it did before this existed. One line is
 * logged either way, so a launch that should have connected and did not is
 * something we can see rather than guess at.
 *
 * steamworks.js is a napi-rs prebuild (N-API 9), proven to load under this
 * Electron with no rebuild step — unlike better-sqlite3, which needs one
 * (docs/toolchain-gotchas.md).
 */
const STEAM_APP_ID = 5233750;
let steamClient = null;

function initSteam() {
  // The 1.2 demo runs without Steam, so it can never unlock the real game's achievements.
  if (!edition.steam) { console.log(`[steam] off in ${APP_NAME}`); return; }
  // 1.2 step 4 (3 Dec 2026): a proof run of the real game outside Steam (a copy of a save in a throwaway folder)
  // must not attach to the real app id and move Rob's achievements. Players never set this.
  if (process.env.VBE_STEAM_OFF === "1") { console.log(`[steam] off for this run (VBE_STEAM_OFF=1)`); return; }
  try {
    const steamworks = require("steamworks.js");
    steamClient = steamworks.init(STEAM_APP_ID);
    const who = (() => {
      try { return steamClient.localplayer.getName(); } catch { return "a Steam account"; }
    })();
    console.log(`[steam] connected (app ${STEAM_APP_ID}, ${who})`);
  } catch (err) {
    steamClient = null;
    console.log(
      `[steam] not connected (${err && err.message ? err.message : err}) — ` +
      "the game runs exactly as it does without Steam",
    );
  }
}

/** Unlock one achievement. Silent and harmless when Steam is not there. */
function activateAchievement(key) {
  if (!steamClient || typeof key !== "string" || key.length === 0) return;
  try {
    if (steamClient.achievement.isActivated(key)) return;
    // activate() ANSWERS. It returns false when Steam will not take the key —
    // most often one that has not been created in Steamworks yet. Printing
    // "unlocked" either way meant the one line there is to diagnose a missing
    // pop with could say the opposite of what happened.
    const taken = steamClient.achievement.activate(key);
    console.log(taken
      ? `[steam] achievement unlocked: ${key}`
      : `[steam] Steam would not take ${key} — is it created in Steamworks?`);
  } catch (err) {
    // A key Steam does not know (one added to the game before Rob has created
    // it in Steamworks) must not take a match down with it.
    console.warn(`[steam] could not unlock ${key}: ${err && err.message ? err.message : err}`);
  }
}

/**
 * Everything this save has ever unlocked, given to Steam at boot.
 *
 * Achievements are per STEAM ACCOUNT, not per career: a player who won their
 * first match before the game was on Steam — or in a career they have since
 * deleted — should still have "First Steps". Steam ignores a key it already
 * has, and activateAchievement checks first anyway.
 */
function catchUpAchievements(keys) {
  if (!steamClient || !Array.isArray(keys)) return;
  let given = 0;
  let refused = 0;
  for (const key of keys) {
    try {
      if (steamClient.achievement.isActivated(key)) continue;
      if (steamClient.achievement.activate(key)) given++;
      else refused++;
    } catch { refused++; /* see activateAchievement */ }
  }
  console.log(
    `[steam] catch-up: ${keys.length} unlocked in this save, ${given} new to Steam` +
    (refused > 0 ? `, ${refused} Steam would not take` : ""),
  );
}

// ── Spawn the API server as a child process ─────────────────────────────────
function startServer() {
  return new Promise((resolve, reject) => {
    serverProcess = fork(serverEntry, [], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: String(SERVER_PORT),
        DB_PATH: userDbPath,
        PUBLIC_DIR: publicDir,
        // R-28: lets the server backfill reference rows (locations,
        // club_templates, outfits) that a save made before a row was added
        // to the starter DB never got. Same "resolve it here, pass it down"
        // reason as PUBLIC_DIR above — process.resourcesPath is not reliable
        // inside the forked child. R-65: the per-launch copy in userData,
        // never the installed file (see refreshStarterReference).
        STARTER_DB_PATH: starterReferencePath,
      },
      silent: true,
    });

    // ACH: the server tells us when an achievement unlocks, on the same fork
    // channel the shutdown message already uses. It never calls Steam itself.
    serverProcess.on("message", (msg) => {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "achievement") activateAchievement(msg.key);
      else if (msg.type === "achievements:unlocked") catchUpAchievements(msg.keys);
    });

    serverProcess.stdout?.on("data", (d) => console.log(`[server] ${d}`));
    serverProcess.stderr?.on("data", (d) => console.error(`[server] ${d}`));
    serverProcess.on("error", reject);

    // Without this, a server that dies after a successful startup left the
    // window up with every request failing — the game looked frozen and the
    // player had nothing to report.
    serverProcess.on("exit", (code, signal) => {
      serverProcess = null;
      if (isQuitting) return;
      const detail = signal ? `signal ${signal}` : `exit code ${code}`;
      reject(new Error(`Server process stopped (${detail})`));
      if (mainWindow && !mainWindow.isDestroyed()) {
        dialog.showErrorBox(
          `${APP_NAME} has lost its server`,
          `The game's local server stopped unexpectedly (${detail}).

` +
            `Your save is on disk and unchanged. Please restart the game.`
        );
        app.quit();
      }
    });

    // Poll until the server actually responds, rather than guessing a fixed delay
    const start = Date.now();
    const timeoutMs = 15000;
    const retryOrFail = (reason) => {
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Server did not start within 15s (${reason})`));
      } else {
        setTimeout(poll, 300);
      }
    };

    const poll = () => {
      const req = http.get(`http://localhost:${SERVER_PORT}/api/healthz`, (res) => {
        // Any HTTP answer used to count as success, so an unrelated service
        // already holding port 4173 would make startup "succeed" and the game
        // would load someone else's page. Require a 2xx from our own endpoint.
        const ok = res.statusCode >= 200 && res.statusCode < 300;
        res.resume();
        res.on("end", () => (ok ? resolve() : retryOrFail(`health check returned ${res.statusCode}`)));
      });
      req.setTimeout(2000, () => req.destroy(new Error("health check timed out")));
      req.on("error", (err) => retryOrFail(err.message));
    };
    poll();
  });
}

// ── Window ───────────────────────────────────────────────────────────────────
/** Update 1, overnight part 8: apply the window's settings (fullscreen or a size, and the zoom). */
function applyWindowSettings(win, settings, { atLaunch = false } = {}) {
  if (!win || win.isDestroyed()) return;
  win.setFullScreen(settings.mode === "fullscreen");
  if (settings.mode !== "fullscreen") {
    if (settings.size) {
      if (win.isMaximized()) win.unmaximize();
      const { width, height } = windowSettings.sizeOf(settings.size);
      win.setSize(width, height);
      win.center();
    } else if (atLaunch) {
      win.maximize();
    }
  }
  win.webContents.setZoomFactor(settings.zoom);
}

ipcMain.handle("window-settings:get", () => ({
  ...windowSettings.readWindowSettings(userDataPath),
  sizes: windowSettings.SIZES, defaultSize: windowSettings.DEFAULT_SIZE,
  zoomMin: windowSettings.ZOOM_MIN, zoomMax: windowSettings.ZOOM_MAX,
}));
ipcMain.handle("window-settings:set", (_e, patch) => {
  const next = windowSettings.writeWindowSettings(userDataPath, patch);
  applyWindowSettings(mainWindow, next);
  return next;
});
// Rob, 16 Oct: Settings' "Exit game" quits the app as closing the window does:
// before-quit below asks the server to checkpoint and close the save first.
ipcMain.handle("app:quit", () => { app.quit(); });
// 1.2 section 27 step 3: an Exhibition against a friend in another house, over Steam (electron/online.js).
// Section 31b (Rob, 3 Dec): online is not in 1.2 (it waits for 1.3). It stays in the code, switched off: online.js is
// loaded only when VBE_ONLINE=1 is set (a test run), and the package leaves the file out (package.json build.files).
const ONLINE_ON = process.env.VBE_ONLINE === "1";
const online = ONLINE_ON
  ? require("./online").setupOnline({ ipcMain, getClient: () => steamClient, getWindow: () => mainWindow, argv: process.argv })
  : { ready() {}, secondInstance() {} };

function createWindow() {
  const settings = windowSettings.readWindowSettings(userDataPath);
  const size = windowSettings.sizeOf(settings.size);
  mainWindow = new BrowserWindow({
    width: size.width,
    height: size.height,
    show: false, // avoid a flash of the small unmaximized window before it fills the screen
    title: APP_NAME,
    icon: windowIconPath,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      // R-79: Chromium refuses to start audio until the user has interacted
      // with the page, so the soundtrack would sit silent on the profile
      // picker until the first click. This is a desktop game the player
      // deliberately launched, not a web page that ambushes them, so the
      // policy is lifted here rather than worked around in the app. The
      // provider still has a first-gesture retry for a plain browser run
      // (vite dev), where this setting does not exist.
      autoplayPolicy: "no-user-gesture-required",
      // Update 1, overnight part 8: Settings > Display talks to the window here.
      preload: path.join(__dirname, "preload.js"),
      // The title screen shows the version (preload.js reads it).
      additionalArguments: [`--vbe-version=${edition.version}`, `--vbe-name=${APP_NAME}`, ...(ONLINE_ON ? ["--vbe-online=1"] : [])],
    },
  });

  // Section 34a (Rob, 3 Dec 2026): a test run makes no sound while Rob works. Any run the proofs start (VBE_TEST_WINDOW,
  // or VBE_TEST_MUTE=1 for the overnight full-screen ones) is muted at the window; only a run that has to check sound,
  // overnight, sets VBE_TEST_SOUND=1. Players never set any of these.
  if ((process.env.VBE_TEST_WINDOW || process.env.VBE_TEST_MUTE === "1") && process.env.VBE_TEST_SOUND !== "1") mainWindow.webContents.setAudioMuted(true);
  // Overnight part 8: as the player last set it (a game never set up opens
  // maximised, as it always has).
  mainWindow.once("ready-to-show", () => {
    // Section 16 (Rob, 30 Nov 2026): a test run (the proofs set VBE_TEST_WINDOW=WIDTHxHEIGHT@LEFT,TOP) opens as a
    // small window in a corner, behind whatever the player is doing, and never takes the keyboard. Players never set it.
    const test = /^(\d+)x(\d+)@(-?\d+),(-?\d+)$/.exec(process.env.VBE_TEST_WINDOW || "");
    if (test) {
      const [, w, h, x, y] = test.map(Number);
      mainWindow.setBounds({ x, y, width: w, height: h });
      mainWindow.showInactive();
      return;
    }
    applyWindowSettings(mainWindow, settings, { atLaunch: true });
    mainWindow.show();
  });
  // The zoom is the page's: set again after every load.
  mainWindow.webContents.on("did-finish-load", () => {
    mainWindow.webContents.setZoomFactor(windowSettings.readWindowSettings(userDataPath).zoom);
  });
  // 1.2 section 27 step 3: once the page is up, join the lobby Steam started the game for (Join Game, +connect_lobby).
  mainWindow.webContents.once("did-finish-load", () => online.ready());

  // R-65: with no application menu there are no menu accelerators either, so
  // Ctrl+Shift+I (dev tools) is wired here by hand — and only for an unpackaged
  // run. A shipped build has no dev tools shortcut and no reload shortcut.
  if (!isPackaged) {
    mainWindow.webContents.on("before-input-event", (event, input) => {
      if (input.type === "keyDown" && input.control && input.shift && input.key.toLowerCase() === "i") {
        mainWindow.webContents.toggleDevTools();
        event.preventDefault();
      }
    });
  }

  mainWindow.loadURL(`http://localhost:${SERVER_PORT}/`);
}

// ── App lifecycle ────────────────────────────────────────────────────────────

// Two copies of the game against one SQLite file corrupts saves. Keep one.
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, args) => {
    online.secondInstance(Array.isArray(args) ? args : []);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      ensureUserDb();
      refreshStarterReference();
      // R-65: no application menu. Electron's default File/Edit/View/Window/Help
      // bar is gone from the window in every build.
      Menu.setApplicationMenu(null);
      // Before the server, so the catch-up below has somewhere to go.
      initSteam();
      await startServer();
      // ACH: ask the server for everything this save has ever unlocked. Fire
      // and forget — the reply arrives on the message handler above, and a
      // save with nothing unlocked simply answers with an empty list.
      if (steamClient && serverProcess && serverProcess.connected) {
        try { serverProcess.send({ type: "achievements:list" }); } catch { /* channel gone */ }
      }
      createWindow();
    } catch (err) {
      // A packaged Windows app has no console, so console.error here was an
      // invisible quit: fifteen seconds of nothing, then the process ends.
      // Show the player something they can actually report.
      console.error("Failed to start:", err);
      dialog.showErrorBox(
        `${APP_NAME} could not start`,
        `The game's local server failed to start, so the game has to close.

` +
          `${err && err.message ? err.message : String(err)}

` +
          `Log file: ${path.join(app.getPath("userData"), "startup-error.log")}`
      );
      try {
        fs.writeFileSync(
          path.join(app.getPath("userData"), "startup-error.log"),
          `${new Date().toISOString()}
${(err && err.stack) || String(err)}
`
        );
      } catch { /* nothing more we can do */ }
      app.quit();
    }
  });
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// Shutdown. The old version was one line — `serverProcess.kill()` — which
// fires the signal and then trusts it. It never checked whether the signal
// landed, never waited for the child to actually go, and left the fork's IPC
// channel open. Any one of those failing leaves the main process resident
// after its last window is gone: still holding better_sqlite3.node and still
// bound to SERVER_PORT. The player sees a game that closed fine and then will
// not start again, and nothing short of Task Manager fixes it.
//
// No SIGKILL escalation on the fallback kill, on purpose. Windows is the only
// platform we ship, and there child.kill() ignores the signal and calls
// TerminateProcess either way — escalating would be ceremony, not force.
const SHUTDOWN_GRACE_MS = 2000;
let shuttingDown = false;

app.on("before-quit", (event) => {
  isQuitting = true;

  const child = serverProcess;
  if (shuttingDown || !child) return; // second pass, or nothing to wait for
  shuttingDown = true;

  // Hold the quit open just long enough to reap the child ourselves.
  event.preventDefault();

  let timer = null;
  const finish = (why) => {
    if (timer) clearTimeout(timer);
    console.log(`[shutdown] ${why}`);
    // Unconditional backstop. Whatever handles are still pending — sockets,
    // the fork channel, a wedged child — this line ends the parent.
    app.exit(0);
  };

  child.once("exit", () => finish("server child exited, quitting"));

  // R-31: ask the server to checkpoint its WAL and close the DB handle
  // cleanly before it goes, rather than killing it outright — a WAL-mode
  // database's true state is split across the .sqlite and .sqlite-wal files,
  // and Steam Cloud only syncs whatever it's told to. The server listens for
  // this on the fork's own IPC channel (index.ts) and calls process.exit(0)
  // itself once done, which fires the "exit" handler above.
  const sent = child.connected && child.send({ type: "shutdown" });
  if (!sent) {
    console.warn("[shutdown] IPC channel unavailable, killing directly");
    const signalled = child.kill();
    if (!signalled) console.warn("[shutdown] server handle already gone, nothing to signal");
  }

  // Same grace period as before, now the fallback for a graceful shutdown
  // that never sent, never arrived, or never finished — not the only path.
  timer = setTimeout(() => {
    console.warn(`[shutdown] server child did not exit within ${SHUTDOWN_GRACE_MS}ms of the shutdown message, forcing`);
    // An open IPC channel is a live handle on this process's event loop, so
    // it can keep the parent alive on its own even once the child is dead.
    try { child.disconnect(); } catch { /* never connected, or already gone */ }
    const signalled = child.kill();
    if (!signalled) console.warn("[shutdown] server handle already gone, nothing to signal");
    finish(`server child did not exit within ${SHUTDOWN_GRACE_MS}ms, forcing`);
  }, SHUTDOWN_GRACE_MS);
});
