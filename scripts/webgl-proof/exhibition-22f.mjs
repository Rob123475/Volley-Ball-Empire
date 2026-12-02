/**
 * 1.2 section 22f / 25b (2 Dec 2026): the Exhibition set-up screen without the Shoes choice. On a package's own
 * server and pages (built-game.mjs, packaged: never the packaged app itself, so no save folder is opened):
 * each player's accessories are Hat, Sunglasses, Bracelet, Earrings, Necklace and Leg piece, two to a row in
 * three even rows, and no Shoes; the shoe models are still in the store's list. One picture.
 *
 * Usage: node scripts/webgl-proof/exhibition-22f.mjs <win-unpacked dir> <outDir>
 */
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const [appDir, outArg] = process.argv.slice(2);
const outDir = path.resolve(outArg ?? "exhibition-22f");
const g = await builtGame({ outDir, packaged: appDir, ports: { api: 4955, web: 4954, cdp: 9363 } });
const { js, shot, go, check } = g;
try {
  await go("/exhibition", 5000);
  await sleep(1500);
  const rows = JSON.parse(await js(`JSON.stringify([...document.querySelectorAll('[data-testid^="ex-player-"]')].map((p) =>
    [...p.querySelectorAll("select")].filter((s) => s.options[0]?.value === "" && / none$/.test(s.options[0].textContent))
      .map((s) => ({ slot: s.getAttribute("aria-label"), top: Math.round(s.getBoundingClientRect().top) }))))`));
  const want = ["hat", "sunglasses", "bracelet", "earrings", "necklace", "legpiece"];
  check("four players on the set-up screen", rows.length === 4, `${rows.length}`);
  check("each player's accessories: Hat, Sunglasses, Bracelet, Earrings, Necklace, Leg piece, and no Shoes",
    rows.every((r) => JSON.stringify(r.map((x) => x.slot)) === JSON.stringify(want)), JSON.stringify(rows[0]?.map((x) => x.slot)));
  const evenRows = rows.every((r) => { const tops = [...new Set(r.map((x) => x.top))]; return tops.length === 3 && tops.every((t) => r.filter((x) => x.top === t).length === 2); });
  const wide = await js("innerWidth");
  check("two to a row, three even rows (window at least 640 px wide)", wide < 640 || evenRows, `${wide} px wide; ${JSON.stringify(rows[0]?.map((x) => x.top))}`);
  const store = await js(`fetch("/api/exhibition/options").then((r) => r.json()).then((d) => JSON.stringify([...new Set(d.items.map((i) => i.slot))]))`);
  check("the options the server sends: no shoes", !/shoes/.test(store), store);
  await js(`document.querySelector('[data-testid="ex-player-0"]').scrollIntoView({ block: "start" })`);
  await shot("22f-exhibition-set-up.png", "the Exhibition set-up screen, the first team's players");
} catch (e) {
  g.fail(e);
} finally {
  await g.close();
}
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
