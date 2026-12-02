/**
 * 1.2 demo 5 (29 Nov 2026): Rob's own demo save kept safe through the install test. The install test needs the
 * demo's folder (AppData\Roaming\Beach Volleyball Empire 1.2 Demo) gone, so that its first run is a first run;
 * Rob plays the demo from that folder.
 *
 *   aside   <backupDir> <outDir>  copies the whole folder to <backupDir> (which must not exist yet), checks every
 *                                 copied file's SHA-1 against the original, writes <outDir>/save-before.json (each
 *                                 file's size and SHA-1), then removes the folder.
 *   restore <backupDir> <outDir>  the install test done: whatever the test left in the folder is moved to
 *                                 <backupDir>-left-by-test, Rob's copy is put back, and every file is checked
 *                                 against save-before.json: the same files, byte for byte. Writes save-after.json.
 *
 * The real game's folder (AppData\Roaming\Beach Volleyball Empire) is never opened.
 *   node scripts/webgl-proof/demo-save-guard.mjs aside|restore <backupDir> <outDir>
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const [mode, backupArg, outArg] = process.argv.slice(2);
if (!["aside", "restore"].includes(mode) || !backupArg || !outArg) { console.error("usage: aside|restore <backupDir> <outDir>"); process.exit(2); }
const DEMO_DIR = path.join(process.env.APPDATA, "Beach Volleyball Empire 1.2 Demo");
const backup = path.resolve(backupArg), outDir = path.resolve(outArg);
fs.mkdirSync(outDir, { recursive: true });

const sha1 = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");
const fingerprint = (dir) => {
  const out = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) out[path.relative(dir, p).split(path.sep).join("/")] = { size: fs.statSync(p).size, sha1: sha1(p) };
    }
  };
  walk(dir);
  return out;
};
const differ = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k]?.sha1 !== b[k]?.sha1);
const running = () => /Beach Volleyball Empire/i.test(spawnSync("tasklist", ["/FO", "CSV"], { encoding: "utf8" }).stdout);

if (mode === "aside") {
  if (!fs.existsSync(DEMO_DIR)) throw new Error(`no demo folder at ${DEMO_DIR}`);
  if (fs.existsSync(backup)) throw new Error(`${backup} exists already: not overwriting a backup`);
  if (running()) throw new Error("the game or the demo is running: close it first");
  const before = fingerprint(DEMO_DIR);
  fs.cpSync(DEMO_DIR, backup, { recursive: true, preserveTimestamps: true });
  const copy = fingerprint(backup);
  const bad = differ(before, copy);
  if (bad.length) throw new Error(`the copy differs in ${bad.length} files: ${bad.slice(0, 5).join(", ")}`);
  const bytes = Object.values(before).reduce((a, f) => a + f.size, 0);
  fs.writeFileSync(path.join(outDir, "save-before.json"), JSON.stringify({ folder: DEMO_DIR, backup, files: Object.keys(before).length, bytes, fingerprint: before }, null, 2));
  // 25a (2 Dec): a removal once left 191 of 342 files behind without an error, and the install test's "first run"
  // then opened them. Retried, and the folder must be gone before the test may start.
  for (let i = 0; i < 5 && fs.existsSync(DEMO_DIR); i++) {
    try { fs.rmSync(DEMO_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch (e) { console.error(`removal try ${i + 1}: ${e.message}`); }
    if (fs.existsSync(DEMO_DIR)) spawnSync("powershell", ["-NoProfile", "-Command", `Start-Sleep 2; Remove-Item -LiteralPath '${DEMO_DIR}' -Recurse -Force -ErrorAction SilentlyContinue`]);
  }
  if (fs.existsSync(DEMO_DIR)) throw new Error(`the demo's folder could not be removed (${DEMO_DIR}); Rob's copy is safe at ${backup}: stop`);
  console.log(`aside: ${Object.keys(before).length} files, ${(bytes / 1048576).toFixed(1)} MB copied to ${backup}, every SHA-1 matched; the demo's folder removed`);
} else {
  const before = JSON.parse(fs.readFileSync(path.join(outDir, "save-before.json"), "utf8")).fingerprint;
  if (!fs.existsSync(backup)) throw new Error(`no backup at ${backup}`);
  if (fs.existsSync(DEMO_DIR)) {
    const left = `${backup}-left-by-test`;
    fs.rmSync(left, { recursive: true, force: true });
    fs.renameSync(DEMO_DIR, left);
    console.log(`what the test left in the demo's folder moved to ${left}`);
  }
  fs.cpSync(backup, DEMO_DIR, { recursive: true, preserveTimestamps: true });
  const after = fingerprint(DEMO_DIR);
  const bad = differ(before, after);
  fs.writeFileSync(path.join(outDir, "save-after.json"), JSON.stringify({ folder: DEMO_DIR, files: Object.keys(after).length, unchanged: bad.length === 0, differing: bad, fingerprint: after }, null, 2));
  if (bad.length) { console.error(`RESTORE DIFFERS in ${bad.length} files: ${bad.slice(0, 10).join(", ")}`); process.exit(1); }
  console.log(`restore: Rob's demo save back, ${Object.keys(after).length} files byte for byte as before (SHA-1 of each)`);
}
