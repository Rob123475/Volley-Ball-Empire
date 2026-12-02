/**
 * 1.2 section 27 step 3 (Rob, 2 Dec: "online so you can play with a mate, house to house"): an Exhibition against a
 * friend in another house, over Steam's free services only (docs/update-1.2/ONLINE-STEAM-COST.md): a friends-only
 * lobby of two to find each other, and Steam's player-to-player sends, relayed over Valve's network when the two PCs
 * cannot reach each other directly. No server of ours, nothing rented, nothing billed.
 *
 * This file is the whole of the network. The page asks for a lobby, and sends and receives plain text lines; it never
 * sees Steam. Valve marks the player-to-player calls steamworks.js 0.4.0 has as deprecated (they still work and still
 * use the relay); if Valve removes them, only this file changes (ISteamNetworkingMessages, the same relay).
 *
 * How the friend gets in: the host makes the lobby; Steam's friends list then offers his friend "Join Game" (or the
 * invite, where Steam's overlay shows). Steam tells a running game with GameLobbyJoinRequested, and starts a game
 * that is not running with "+connect_lobby <id>" on its command line. Either way this file joins the lobby and the
 * page is sent to the online screen.
 *
 * The page's side (preload.js, window.vbeOnline):
 *   status()            -> { steam, me, role, lobby, friend }
 *   host()              -> makes the lobby (this PC is the host)
 *   invite()            -> Steam's invite dialog, where the overlay shows it
 *   leave()             -> leaves the lobby
 *   send(text)          -> to the friend, reliable and in order
 *   events: "online:msg" (text from the friend), "online:event" ({ type: "joined" | "friend" | "left" | "status", ... })
 */
const LOBBY_FRIENDS_ONLY = 1;
const SEND_RELIABLE = 2;

function setupOnline({ ipcMain, getClient, getWindow, argv }) {
  let lobby = null;          // the steamworks.js Lobby
  let role = null;           // "host" | "guest"
  let friend = null;         // the friend's Steam id (bigint)
  let poll = null;
  let handles = [];

  const client = () => getClient();
  const me = () => { try { return client().localplayer.getSteamId().steamId64; } catch { return null; } };
  const tell = (channel, payload) => { const w = getWindow(); if (w && !w.isDestroyed()) w.webContents.send(channel, payload); };
  const status = () => ({
    steam: !!client(),
    me: client() ? (() => { try { return client().localplayer.getName(); } catch { return null; } })() : null,
    role, lobby: lobby ? String(lobby.id) : null, friend: friend != null ? String(friend) : null,
  });

  function findFriend() {
    if (!lobby) return;
    const mine = me();
    const other = lobby.getMembers().map((m) => m.steamId64).find((id) => id !== mine);
    if (other !== friend) {
      friend = other ?? null;
      if (friend != null) { try { client().networking.acceptP2PSession(friend); } catch { /* the session opens on the first send anyway */ } }
      tell("online:event", { type: friend != null ? "friend" : "left", ...status() });
      console.log(`[online] ${friend != null ? `friend in the lobby (${friend})` : "the friend left the lobby"}`);
    }
  }

  function startPolling() {
    if (poll) return;
    // The friend's lines, read as soon as they arrive (a step is 8 ms; Steam's callbacks run only 30 times a second).
    poll = setInterval(() => {
      const c = client();
      if (!c) return;
      try {
        let size;
        while ((size = c.networking.isP2PPacketAvailable()) > 0) {
          const pkt = c.networking.readP2PPacket(size);
          if (friend != null && pkt.steamId.steamId64 === friend) tell("online:msg", pkt.data.toString("utf8"));
        }
      } catch (err) { console.warn(`[online] read: ${err && err.message ? err.message : err}`); }
    }, 4);
  }

  function stop() {
    if (poll) { clearInterval(poll); poll = null; }
    if (lobby) { try { lobby.leave(); } catch { /* gone already */ } }
    try { client() && client().localplayer.setRichPresence("status", null); } catch { /* optional */ }
    lobby = null; role = null; friend = null;
  }

  async function join(id, how) {
    if (!client()) return status();
    stop();
    try {
      lobby = await client().matchmaking.joinLobby(BigInt(id));
      role = "guest";
      console.log(`[online] joined lobby ${id} (${how})`);
      findFriend();
      startPolling();
      tell("online:event", { type: "joined", ...status() });
    } catch (err) {
      console.warn(`[online] could not join lobby ${id}: ${err && err.message ? err.message : err}`);
      tell("online:event", { type: "status", error: "Could not join your friend's game.", ...status() });
    }
    return status();
  }

  function register() {
    const c = client();
    if (!c || handles.length) return;
    const cb = c.callback;
    try {
      handles.push(cb.register(cb.SteamCallback?.GameLobbyJoinRequested ?? 8, (v) => { void join(v.lobby_steam_id, "Steam's Join Game or invite"); }));
      handles.push(cb.register(cb.SteamCallback?.LobbyChatUpdate ?? 5, (v) => { if (lobby && v.lobby === lobby.id) findFriend(); }));
      handles.push(cb.register(cb.SteamCallback?.P2PSessionRequest ?? 6, (v) => { if (friend != null && v.remote === friend) c.networking.acceptP2PSession(v.remote); }));
      handles.push(cb.register(cb.SteamCallback?.P2PSessionConnectFail ?? 7, (v) => console.warn(`[online] connection to ${v.remote} failed (${v.error})`)));
    } catch (err) { console.warn(`[online] callbacks: ${err && err.message ? err.message : err}`); }
  }

  ipcMain.handle("online:status", () => { register(); return status(); });
  ipcMain.handle("online:host", async () => {
    if (!client()) return { ...status(), error: "Online play needs the game started from Steam." };
    register();
    stop();
    try {
      lobby = await client().matchmaking.createLobby(LOBBY_FRIENDS_ONLY, 2);
      role = "host";
      try { lobby.setData("vbe", "exhibition-1"); } catch { /* optional */ }
      try { client().localplayer.setRichPresence("status", "Waiting for a friend: Exhibition"); } catch { /* optional */ }
      console.log(`[online] lobby ${lobby.id} made (friends only, 2 places)`);
      startPolling();
      return status();
    } catch (err) {
      lobby = null; role = null;
      return { ...status(), error: `Steam would not make the game (${err && err.message ? err.message : err}).` };
    }
  });
  ipcMain.handle("online:invite", () => {
    if (!client() || !lobby) return false;
    try { client().overlay.activateInviteDialog(lobby.id); return true; } catch { return false; }
  });
  ipcMain.handle("online:leave", () => { stop(); return status(); });
  ipcMain.on("online:send", (_e, text) => {
    const c = client();
    if (!c || friend == null || typeof text !== "string") return;
    try { c.networking.sendP2PPacket(friend, SEND_RELIABLE, Buffer.from(text, "utf8")); }
    catch (err) { console.warn(`[online] send: ${err && err.message ? err.message : err}`); }
  });

  // Started by Steam's Join Game while the game was not running.
  const at = argv.indexOf("+connect_lobby");
  const pending = at >= 0 && argv[at + 1] ? argv[at + 1] : null;

  return {
    /** After Steam is up and the window has loaded: register, and join the lobby Steam started us for. */
    ready() {
      if (!client()) return;
      register();
      if (pending) void join(pending, "+connect_lobby");
    },
    /** A second launch (Steam passing +connect_lobby to a game already running). */
    secondInstance(args) {
      const i = args.indexOf("+connect_lobby");
      if (i >= 0 && args[i + 1]) void join(args[i + 1], "+connect_lobby (second launch)");
    },
    stop,
  };
}

module.exports = { setupOnline };
