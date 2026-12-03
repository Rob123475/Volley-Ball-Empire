/**
 * Overnight brief 30 Sep, item 21: the 48 commentary clips, voiced through
 * Rob's ElevenLabs account.
 *
 * Voices (read from Rob's history, 30 Sep 2026 02:18 and 02:21 UTC):
 *   A  Kailey                                   h1nUqvAFfvrCaHydX12x
 *   B  Hukum – Sports Commentary: High energy   CSyG9YhQsyznH6ETWS8Q
 * with the model those generations used, eleven_v4.
 *
 * Overnight brief 1 Oct, N-32 ("more animated"): settings for more energy and
 * variation: stability 0.0 (the model's "Creative" end; was 0.5), style 0.8
 * (exaggeration; was the default), similarity 0.75, speaker boost on. Build-up
 * plays are spoken [excited]; the key moments (block, point, rally) [shouting].
 * The tag is not shown in the subtitle. A take outside 0.6-3.9 s (a low
 * stability can wander) is made again, up to 4 times. The 30 Sep clips are
 * kept in Downloads\bve-commentary\clips-01oct as a fallback.
 *
 * The lines and file names come from the game's clip list
 * (public/unity-build/StreamingAssets/commentary/LINES.txt, written with
 * Downloads\bve-commentary\COMMENTARY-SCRIPT.md from one list). Each clip is
 * fetched as 24 kHz PCM, its loudness set to the same level (speech RMS
 * -18 dBFS, measured over the voiced part, peaks held under -1 dBFS) so both
 * voices sit alike under the crowd, then encoded to MP3 by Windows' own media
 * transcoder (scripts/wav-to-mp3.ps1). The MP3s go to the game's commentary
 * folder and a copy to Downloads\bve-commentary\clips.
 *
 * The API key is read from Downloads\11labs api.txt (first line) at run time
 * only; it is never written anywhere or printed.
 *
 * 1.2 section 35 (Rob, 3 Dec 2026): the commentary team's three new voices, found in Rob's account by
 * their names (35a) and checked to match one voice each: S = Nicole Dupont (Emilie - Pro, a French voice
 * speaking English, so her takes are sent with language_code "en"), C = Roxy Calderwood (Lizzie - Cockney
 * Character), D = Kai Brennock (Denzel Authentic Jamaican Gangster). Same model and settings as the 48.
 * Tags: A and B as before, by kind ([shouting] also for ace, match point and match won, as
 * COMMENTARY-NEW-LINES.md says; [excited] otherwise, the hand-overs too). S, C and D: [excited] for the big
 * moments (walk-on or intro, ace, block, comeback, set point, a long rally for Roxy, the band, the deciding
 * set, match won), no tag for the quiet ones (an error, match point, the drinks, a set's end, the weather,
 * the night, a film or the old days). A take's length must fit its words: 0.6 s to the larger of 3.9 s and
 * 1.5 s + 0.45 s a word (the team's lines are longer than the 48).
 * --lines <file>: speak the lines of that file (the same "file<TAB>line" form as LINES.txt) instead of
 * LINES.txt, so LINES.txt names a clip only once it exists. --wavs <dir>: keep each levelled WAV there too.
 * If ElevenLabs refuses for credits, the run stops, keeps what it made, and says how many characters the
 * rest needs. The report goes to stdout and, with --report <file>, to that file.
 *
 * Usage: node scripts/elevenlabs-commentary.mjs [--only A_spike_1,B_rally_3] [--lines list.txt] [--wavs dir] [--report file] [--test]
 *   --test  speaks one short line to a scratch folder and exits
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REPO = path.resolve(import.meta.dirname, "..");
const CLIPS = path.join(REPO, "artifacts", "beach-volleyball", "public", "unity-build", "StreamingAssets", "commentary");
const COPY = path.join(os.homedir(), "Downloads", "bve-commentary", "clips");
const KEY_FILE = path.join(os.homedir(), "Downloads", "11labs api.txt");
/**
 * 1.2 section 45 (Rob, 3 Dec: "i want 5 individual voices so 5 indiviodual settings"): each voice has its own
 * block: the model, the voice settings, the language and its own tags. No voice takes another's; nothing is shared
 * but the levelling (loudness only). Kailey and Hukum keep the first 48's settings. Nicole, Roxy and Kai hold the
 * settings their section 35 clips were made with, which Rob turned down (44); each is replaced by the option Rob picks
 * by ear from the section 44 tests (proof/44/VOICES-44.md), and their 49 lines made again only then.
 */
const BIG_AB = /^[AB]_(block|point|rally|ace|matchpoint|matchwon)_/;
const BIG_GUEST = /_(walkon|intro|ace|block|comeback|setpoint|band|decider|matchwon)_/;
export const VOICES = {
  A: { name: "Kailey", id: "h1nUqvAFfvrCaHydX12x", model: "eleven_v4",
    settings: { stability: 0.0, style: 0.8, similarity_boost: 0.75, use_speaker_boost: true },
    tag: (file) => (BIG_AB.test(file) ? "[shouting]" : "[excited]") },
  B: { name: "Hukum", id: "CSyG9YhQsyznH6ETWS8Q", model: "eleven_v4",
    settings: { stability: 0.0, style: 0.8, similarity_boost: 0.75, use_speaker_boost: true },
    tag: (file) => (BIG_AB.test(file) ? "[shouting]" : "[excited]") },
  // awaiting Rob's pick (44): these are the settings of the clips he turned down
  S: { name: "Nicole Dupont (Emilie - Pro)", id: "i6ke7jvmGEVUyV4zjSaT", model: "eleven_v4", language: "en",
    settings: { stability: 0.0, style: 0.8, similarity_boost: 0.75, use_speaker_boost: true },
    tag: (file) => (BIG_GUEST.test(file) ? "[excited]" : "") },
  C: { name: "Roxy Calderwood (Lizzie - Cockney Character)", id: "EQx6HGDYjkDpcli6vorJ", model: "eleven_v4",
    settings: { stability: 0.0, style: 0.8, similarity_boost: 0.75, use_speaker_boost: true },
    tag: (file) => (BIG_GUEST.test(file) || /^C_rally_/.test(file) ? "[excited]" : "") },
  D: { name: "Kai Brennock (Denzel Authentic Jamaican Gangster)", id: "dhwafD61uVd8h85wAZSE", model: "eleven_v4",
    settings: { stability: 0.0, style: 0.8, similarity_boost: 0.75, use_speaker_boost: true },
    tag: (file) => (BIG_GUEST.test(file) ? "[excited]" : "") },
};
const TAG = (file) => VOICES[file[0]]?.tag(file) ?? "";
const MIN_S = 0.6;
const maxSeconds = (text) => Math.max(3.9, 1.5 + 0.45 * text.split(/\s+/).filter(Boolean).length);
const RATE = 24000;
const TARGET_DB = -18, PEAK_DB = -1;

const args = process.argv.slice(2);
const only = args.includes("--only") ? new Set(args[args.indexOf("--only") + 1].split(",")) : null;
const test = args.includes("--test");
const key = fs.readFileSync(KEY_FILE, "utf8").split(/\r?\n/)[0].trim();

class OutOfCredits extends Error {}
async function speak(v, text) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=pcm_${RATE}`, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json", accept: "audio/pcm" },
      body: JSON.stringify({ text, model_id: v.model, voice_settings: v.settings, ...(v.language ? { language_code: v.language } : {}) }),
    });
    if (r.ok) return { pcm: Buffer.from(await r.arrayBuffer()), cost: Number(r.headers.get("character-cost") ?? text.length) };
    const body = (await r.text()).slice(0, 300);
    if (/quota|credit|insufficient/i.test(body)) throw new OutOfCredits(`HTTP ${r.status}: ${body}`);
    if (attempt >= 3 || (r.status !== 429 && r.status < 500)) throw new Error(`HTTP ${r.status}: ${body}`);
    await new Promise((res) => setTimeout(res, 3000 * attempt));
  }
}

/** Speech loudness: RMS over 20 ms frames louder than -45 dBFS (the voiced part). */
function loudness(samples) {
  const frame = RATE / 50; let sum = 0, n = 0, peak = 0;
  for (let i = 0; i + frame <= samples.length; i += frame) {
    let e = 0; for (let k = 0; k < frame; k++) e += samples[i + k] ** 2;
    const rms = Math.sqrt(e / frame);
    if (rms > 10 ** (-45 / 20)) { sum += e; n += frame; }
  }
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  return { rmsDb: n ? 10 * Math.log10(sum / n) : -99, peakDb: 20 * Math.log10(peak || 1e-9) };
}

function normalise(pcm) {
  const x = new Float64Array(pcm.length / 2);
  for (let i = 0; i < x.length; i++) x[i] = pcm.readInt16LE(i * 2) / 32768;
  const before = loudness(x);
  const gainDb = Math.min(TARGET_DB - before.rmsDb, PEAK_DB - before.peakDb);
  const g = 10 ** (gainDb / 20);
  const out = Buffer.alloc(pcm.length);
  for (let i = 0; i < x.length; i++) out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * g * 32768))), i * 2);
  for (let i = 0; i < x.length; i++) x[i] *= g;
  return { out, before, after: loudness(x), gainDb, seconds: x.length / RATE };
}

function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const lines = fs.readFileSync(opt("--lines") ?? path.join(CLIPS, "LINES.txt"), "utf8").split(/\r?\n/)
  .filter((l) => /\.mp3\t/.test(l)).map((l) => { const [file, text] = l.split("\t"); return { file, text, speaker: file[0] }; })
  .filter((l) => (test ? l.file === "A_point_1.mp3" : !only || only.has(l.file.replace(/\.mp3$/, ""))));
const work = fs.mkdtempSync(path.join(os.tmpdir(), "bve-11labs-"));
const outDir = test ? work : CLIPS;
const wavs = opt("--wavs");
if (wavs) fs.mkdirSync(wavs, { recursive: true });
fs.mkdirSync(COPY, { recursive: true });
let chars = 0, sent = 0, made = 0, stopped = null;
const report = [];
const say = (s) => { report.push(s); console.log(s); };
for (const [i, l] of lines.entries()) {
  const v = VOICES[l.speaker];
  if (!v) throw new Error(`no voice for ${l.file}`);
  const max = maxSeconds(l.text);
  let n, takes = 0;
  try {
    for (;;) {
      const text = `${TAG(l.file)} ${l.text}`.trim();
      const { pcm, cost } = await speak(v, text);
      chars += cost; sent += text.length; takes++;
      n = normalise(pcm);
      if ((n.seconds >= MIN_S && n.seconds <= max) || takes >= 4) break;
      console.log(`  ${l.file}: take ${takes} was ${n.seconds.toFixed(2)} s (${MIN_S}-${max.toFixed(1)} s wanted), again`);
    }
  } catch (e) {
    if (!(e instanceof OutOfCredits)) throw e;
    const rest = lines.slice(i);
    stopped = `STOPPED at ${l.file}: ElevenLabs refused for credits (${e.message.slice(0, 200)}). Made ${made} of ${lines.length}; the other ${rest.length} need about ${rest.reduce((a, x) => a + `${TAG(x.file)} ${x.text}`.trim().length, 0)} characters (more if takes are redone): ${rest.map((x) => x.file).join(", ")}`;
    break;
  }
  const w = path.join(work, l.file.replace(/\.mp3$/, ".wav"));
  fs.writeFileSync(w, wav(n.out));
  if (wavs) fs.copyFileSync(w, path.join(wavs, path.basename(w)));
  execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(REPO, "scripts", "wav-to-mp3.ps1"), w, outDir, l.file], { stdio: "ignore" });
  if (!test) fs.copyFileSync(path.join(outDir, l.file), path.join(COPY, l.file));
  made++;
  say(`${l.file}\t${v.name}\t${n.seconds.toFixed(2)} s (${takes} take${takes > 1 ? "s" : ""}${n.seconds > max || n.seconds < MIN_S ? ", STILL OUTSIDE " + MIN_S + "-" + max.toFixed(1) + " s" : ""})\t${n.before.rmsDb.toFixed(1)} -> ${n.after.rmsDb.toFixed(1)} dBFS (peak ${n.after.peakDb.toFixed(1)})\t${TAG(l.file) || "(no tag)"}\t${l.text}`);
}
if (stopped) say(stopped);
say(`characters used: ${chars} (billed, character-cost header); ${sent} characters of text sent; clips made: ${made} of ${lines.length}; to ${outDir}${test ? "" : ` and ${COPY}`}`);
if (opt("--report")) fs.writeFileSync(opt("--report"), report.join("\n") + "\n");
process.exit(stopped ? 3 : 0);
