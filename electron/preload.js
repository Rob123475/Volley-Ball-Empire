/**
 * Update 1, overnight brief part 8: the Settings page's window settings
 * (fullscreen or windowed, the window's size, the zoom), through the main
 * process (electron/main.js, electron/window-settings.js), and since 16 Oct
 * the Exit game button's quit, and since 27 Nov the game's name and version
 * for the title screen (main.js passes them as arguments; see edition.js).
 * And since 3 Dec (1.2 section 27 step 3) the online Exhibition's lobby and messages (electron/online.js).
 * Nothing else is exposed to the page.
 */
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("vbeWindow", {
  get: () => ipcRenderer.invoke("window-settings:get"),
  set: (patch) => ipcRenderer.invoke("window-settings:set", patch),
});

const argValue = (name) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : null;
};

// Rob, 16 Oct: Settings' "Exit game". The main process quits the way closing
// the window does (before-quit: the server checkpoints the save and closes it).
// 27 Nov: the name and version, for the title screen.
contextBridge.exposeInMainWorld("vbeApp", {
  quit: () => ipcRenderer.invoke("app:quit"),
  name: argValue("vbe-name"),
  version: argValue("vbe-version"),
});

// 1.2 section 27 step 3: an Exhibition against a friend over Steam (electron/online.js). The page sends and receives
// plain text lines; Steam stays in the main process. Section 31b: switched off in 1.2 (main.js passes --vbe-online=1
// only when VBE_ONLINE=1), so the page sees no window.vbeOnline.
if (argValue("vbe-online") === "1") contextBridge.exposeInMainWorld("vbeOnline", {
  status: () => ipcRenderer.invoke("online:status"),
  host: () => ipcRenderer.invoke("online:host"),
  invite: () => ipcRenderer.invoke("online:invite"),
  leave: () => ipcRenderer.invoke("online:leave"),
  send: (text) => ipcRenderer.send("online:send", String(text)),
  onMessage: (cb) => {
    const h = (_e, text) => cb(text);
    ipcRenderer.on("online:msg", h);
    return () => ipcRenderer.removeListener("online:msg", h);
  },
  onEvent: (cb) => {
    const h = (_e, ev) => cb(ev);
    ipcRenderer.on("online:event", h);
    return () => ipcRenderer.removeListener("online:event", h);
  },
});
