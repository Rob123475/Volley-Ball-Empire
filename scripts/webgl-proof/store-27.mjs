/**
 * 1.2 section 27 step 2 (2 Dec 2026): the Store opened, in pictures, on the built game (built-game.mjs: the
 * api-server on a copy of the starter DB, the built pages, a career). docs/update-1.2/STORE-PROPOSAL.md.
 *   1. the title screen: no testing banner (the switch is off as shipped);
 *   2. the side menu: the Store and Inventory pills;
 *   3. the Store: $2,000, the Sunglasses and the Bangle already his, the prices in dollars; the Sun hat bought;
 *   4. the Inventory: what he has (3 of 29);
 *   5. the Exhibition set-up screen: only what he owns in the accessory lists, the pay line for the difficulty
 *      and the pointer to the Store;
 *   6. the testing switch on (the harness's): the title screen's banner.
 * Pictures and summary.json in <outDir>. With --packaged <win-unpacked>, on a package's own server and pages.
 *
 * Usage: node scripts/webgl-proof/store-27.mjs <outDir> [--packaged <win-unpacked>]
 */
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(args[0] ?? "store-27");
const pk = args.indexOf("--packaged");
const g = await builtGame({ outDir, ports: { api: 4963, web: 4962, cdp: 9363 }, width: 1600, height: 1000, ...(pk >= 0 ? { packaged: args[pk + 1] } : {}) });
const { call, js, shot, go, check } = g;
const text = (sel) => js(`document.querySelector('${sel}')?.textContent ?? null`);
try {
  await go("/");
  await sleep(1500);
  check("the title screen has no testing banner (the switch is off as shipped)", (await js(`!!document.querySelector('[data-testid="title-testing"]')`)) === false);
  await g.continueTitle();
  await sleep(2000);
  const pills = await js(`JSON.stringify([...document.querySelectorAll("nav a")].map(a => a.getAttribute("href")).filter(h => h === "/store" || h === "/inventory"))`);
  check("the side menu has the Store and Inventory pills", pills === JSON.stringify(["/store", "/inventory"]), pills);

  await go("/store", 3000);
  const bal = await text('[data-testid="store-balance"]');
  const mine = await js(`JSON.stringify([...document.querySelectorAll('[data-testid^="owned-"]')].map(b => b.dataset.testid.slice(6)))`);
  check("the Store: $2,000 to spend, the Sunglasses and the Bangle his from the start", /\$2,000/.test(bal ?? "") && mine === JSON.stringify(["sunglasses", "bangle"]), `${bal}; ${mine}`);
  await shot("27-store.png", "the Store as a new profile finds it");
  await js(`document.querySelector('[data-testid="buy-sun-hat"]').click()`);
  await sleep(2000);
  const after = await text('[data-testid="store-balance"]');
  check("the Sun hat bought: $900 off", /\$1,100/.test(after ?? "") && (await js(`!!document.querySelector('[data-testid="owned-sun-hat"]')`)), after);
  await shot("27-store-hat-bought.png", "the Sun hat bought");

  await go("/inventory", 2500);
  const count = await text('[data-testid="inventory-count"]');
  check("the Inventory: 3 of 29, the hat, the sunglasses and the bangle", /^3 of 29/.test(count ?? "") && (await js(`["sun-hat","sunglasses","bangle"].every(id => !!document.querySelector('[data-testid="inventory-' + id + '"]'))`)), count);
  await shot("27-inventory.png", "the Inventory pill's page");

  await go("/exhibition", 5000);
  const lists = await js(`JSON.stringify([...document.querySelectorAll('[data-testid="ex-player-0"] select')].filter(s => ["hat","sunglasses","bracelet","earrings","necklace","legpiece"].includes(s.getAttribute("aria-label"))).map(s => s.getAttribute("aria-label") + ":" + [...s.options].map(o => o.value).filter(Boolean).join("|")).filter((v, i, all) => all.indexOf(v) === i))`);   // each team's first player: the same lists
  check("the set-up screen offers only what he owns", lists === JSON.stringify(["hat:sun-hat", "sunglasses:sunglasses", "bracelet:bangle"]), lists);
  const pay = await text('[data-testid="exhibition-pay"]');
  check("and says what a game pays and what is in the Store", /a win pays \$250 and a loss \$30/.test(pay ?? "") && /6 more accessories and 20 swimwear prints are in the Store/.test(pay ?? ""), pay);
  await js(`document.querySelector('[data-testid="exhibition-pay"]').scrollIntoView({ block: "center" })`);
  await shot("27-exhibition-set-up.png", "the set-up screen: what he owns, the pay line, the Store");

  const dev = await call("POST", "/dev/store/everything", { on: true });
  if (dev.status === 200) {
    await go("/login", 2500);
    check("the testing switch on: the title screen says TEST: EVERYTHING OPEN", /TEST: EVERYTHING OPEN/.test((await text('[data-testid="title-testing"]')) ?? ""));
    await shot("27-title-testing.png", "the testing switch on (harness only)");
    await call("POST", "/dev/store/everything", { on: null });
  } else check("(the testing switch is the harness's: not in a production server)", true, `${dev.status}`);
} catch (e) {
  check(`no error: ${e.message}`, false);
} finally {
  await g.close();
}
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
