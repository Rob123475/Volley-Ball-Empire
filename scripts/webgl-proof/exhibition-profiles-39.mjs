/**
 * 1.2 sections 37 to 41 (Rob, 3 Dec 2026): the Store from the Exhibition with no career, and the Exhibition profiles,
 * from the title screen (38e), on the built game or a package (--packaged <win-unpacked>), a profile with NO career.
 *   38: the title screen's EXHIBITION GAME, then the Store pill: the Store opens (not the title screen); a purchase;
 *       the Inventory from the Store; back to the set-up with its choices still set.
 *   40: Play, Store, Load / Save: three pills on one line, the same height and shape, in blue, orange, teal; the
 *       profile line beside them.
 *   39: the profile saves by itself (the purchase); a fresh session (the page closed and opened again) finds the item
 *       and the money; a second profile with its own money and items; switched back, the first's set-up restored;
 *       rename; delete asks first.
 *   41: the Load list shows all eight places, the free ones marked, with no scrolling, at 2560x1440 and 1280x720.
 * Pictures and summary.json in <outDir>.
 *
 * Usage: node scripts/webgl-proof/exhibition-profiles-39.mjs <outDir> [--packaged <win-unpacked>] [--ports a,w,c]
 */
import fs from "node:fs";
import path from "node:path";
import { builtGame, sleep } from "./built-game.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(args[0] ?? "profiles-39");
const pk = args.indexOf("--packaged");
const pp = args.indexOf("--ports");
const [api, web, cdp] = pp >= 0 ? args[pp + 1].split(",").map(Number) : [4966, 4965, 9366];
const g = await builtGame({ outDir, ports: { api, web, cdp }, width: 1600, height: 1000, career: false, managerName: "Rob", ...(pk >= 0 ? { packaged: args[pk + 1] } : {}) });
const { call, js, shot, go, check, send } = g;
const text = (sel) => js(`document.querySelector('${sel}')?.textContent ?? null`);
const click = (sel) => js(`(() => { const e = document.querySelector('${sel}'); if (!e) return false; e.click(); return true; })()`);
const clickText = (re) => js(`(() => { const b = [...document.querySelectorAll("button")].find(b => ${re}.test(b.textContent.trim())); if (!b) return false; b.click(); return true; })()`);
const path_ = () => js("location.pathname");
const setInput = (sel, v) => js(`(() => { const e = document.querySelector('${sel}'); const set = Object.getOwnPropertyDescriptor(e.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype, "value").set; set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return e.value; })()`);
const toasts = () => js(`[...document.querySelectorAll('li[role="status"], [data-state="open"][role="status"], ol li')].map(t => t.textContent).join(" | ")`);
const size = async (w, h) => { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await sleep(700); };
try {
  // 38e: from the title screen
  await go("/", 4000);
  check("the title screen (a profile with no career): START NEW CAREER and EXHIBITION GAME", /START NEW CAREER/.test(await js("document.body.innerText")) && /EXHIBITION GAME/.test(await js("document.body.innerText")));
  await shot("38-1-title.png", "the title screen, no career loaded");
  await clickText("/EXHIBITION GAME/");
  await sleep(4000);
  check("EXHIBITION GAME opens the set-up page", (await path_()) === "/exhibition", await path_());

  // 40: the three pills
  const pills = JSON.parse(await js(`JSON.stringify([...document.querySelectorAll('[data-testid="exhibition-pills"] button')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), h: Math.round(r.height), top: Math.round(r.top), radius: getComputedStyle(b).borderRadius, bg: getComputedStyle(b).backgroundColor, svg: !!b.querySelector("svg") }; }))`));
  check("40: Play, Store, Load / Save, in that order, on one line", pills.map((p) => p.t).join(",") === "Play,Store,Load / Save" && new Set(pills.map((p) => p.top)).size === 1, JSON.stringify(pills.map((p) => [p.t, p.top])));
  check("40: the same height and shape, each with a picture and a word", new Set(pills.map((p) => p.h)).size === 1 && new Set(pills.map((p) => p.radius)).size === 1 && pills.every((p) => p.svg), JSON.stringify(pills.map((p) => [p.h, p.radius])));
  check("40: three colours (blue, warm orange, teal)", new Set(pills.map((p) => p.bg)).size === 3, pills.map((p) => p.bg).join(" "));
  const line0 = await text('[data-testid="exhibition-profile"]');
  check("39b: the profile in use beside the pills (name · money · items)", /^Rob · \$2,000 · 2 of 29$/.test(line0 ?? ""), line0);
  await shot("40-set-up-pills.png", "the set-up page: Play, Store, Load / Save and the profile line");

  // a choice to keep: the venue and the home team's name
  await setInput('select[aria-label="Venue"]', "europe");
  await setInput('input[aria-label="Home team name"]', "Rob's Sharks");
  await sleep(500);

  // 38: the Store from here, with no career
  await click('[data-testid="exhibition-store"]');
  await sleep(3000);
  check("38: the Store pill opens the Store (not the title screen)", (await path_()) === "/exhibition/store" && !!(await js(`!!document.querySelector('[data-testid="store-page"]')`)), await path_());
  const bal = await text('[data-testid="store-balance"]');
  check("the Store: Rob's $2,000", /\$2,000/.test(bal ?? ""), bal);
  await click('[data-testid="buy-sun-hat"]');
  await sleep(2500);
  const after = await text('[data-testid="store-balance"]');
  const t1 = await toasts();
  check("38b: bought with no career: the Sun hat, $900 off; and it says Saved (39b)", /\$1,100/.test(after ?? "") && !!(await js(`!!document.querySelector('[data-testid="owned-sun-hat"]')`)) && /Saved/.test(t1 ?? ""), `${after}; ${t1}`);
  await shot("38-2-store-bought.png", "the Store from the Exhibition, no career: the Sun hat bought");
  await click('[data-testid="store-to-inventory"]');
  await sleep(2500);
  const inv = await text('[data-testid="inventory-count"]');
  check("38b: the Inventory from the Store: 3 of 29, the hat there", (await path_()) === "/exhibition/inventory" && /^3 of 29/.test(inv ?? "") && !!(await js(`!!document.querySelector('[data-testid="inventory-sun-hat"]')`)), `${await path_()}; ${inv}`);
  await shot("38-3-inventory.png", "the Inventory, from the Store");
  await click('[data-testid="store-back-to-exhibition"]');
  await sleep(4000);
  const kept = await js(`JSON.stringify([document.querySelector('select[aria-label="Venue"]').value, document.querySelector('input[aria-label="Home team name"]').value])`);
  check("38: back on the set-up page with its choices still set", (await path_()) === "/exhibition" && kept === JSON.stringify(["europe", "Rob's Sharks"]), kept);
  const hatOffered = await js(`[...document.querySelectorAll('[data-testid="ex-player-0"] select[aria-label="hat"] option')].some(o => o.value === "sun-hat")`);
  check("38b: the hat on offer on the set-up page", hatOffered === true);
  check("39b: the profile line says so", /^Rob · \$1,100 · 3 of 29$/.test((await text('[data-testid="exhibition-profile"]')) ?? ""), await text('[data-testid="exhibition-profile"]'));

  // 39: closed and opened again (a new session: the page reloaded with its session storage cleared, as a fresh start of the game)
  await js("sessionStorage.clear()");
  await go("/", 4000);
  await clickText("/EXHIBITION GAME/");
  await sleep(4000);
  const reopened = await js(`JSON.stringify([document.querySelector('[data-testid="exhibition-profile"]')?.textContent, document.querySelector('select[aria-label="Venue"]').value, document.querySelector('input[aria-label="Home team name"]').value])`);
  check("39: opened again from the title screen: the money, the hat and the last set-up are there", reopened === JSON.stringify(["Rob · $1,100 · 3 of 29", "europe", "Rob's Sharks"]), reopened);

  // 41: the Load / Save panel: eight places, the free ones marked, no scrolling
  await click('[data-testid="exhibition-load-save"]');
  await sleep(1200);
  const places = JSON.parse(await js(`JSON.stringify([...document.querySelectorAll('[data-testid^="profile-place-"]')].map(p => p.textContent.trim().slice(0, 40)))`));
  check("41: all eight places shown, one in use, seven free", places.length === 8 && places.filter((p) => /Free/.test(p)).length === 7 && /In use/.test(places[0]), JSON.stringify(places));
  for (const [w, h] of [[2560, 1440], [1280, 720]]) {
    await size(w, h);
    const fit = JSON.parse(await js(`(() => { const d = document.querySelector('[data-testid="profiles-panel"]'); const r = d.getBoundingClientRect(); return JSON.stringify({ top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, scroll: d.scrollHeight > d.clientHeight + 1, last: Math.round(document.querySelector('[data-testid="profile-place-8"]').getBoundingClientRect().bottom) }); })()`));
    check(`41: no scrolling at ${w}x${h}: the panel and all eight places inside the window`, fit.top >= 0 && fit.bottom <= fit.vh && !fit.scroll && fit.last <= fit.bottom, JSON.stringify(fit));
    await shot(`41-load-save-${w}x${h}.png`, `the Load / Save panel at ${w}x${h}`);
  }
  await size(1600, 1000);

  // 39b: a second profile in place 2
  await click('[data-testid="profile-new-2"]');
  await sleep(400);
  await setInput('[data-testid="profile-name-2"]', "Garry");
  await click('[data-testid="profile-ok-2"]');
  await sleep(3500);
  const line2 = await text('[data-testid="exhibition-profile"]');
  check("39b: a new profile, in use: its own money and items", /^Garry · \$2,000 · 2 of 29$/.test(line2 ?? ""), line2);
  check("and the hat is not Garry's on the set-up page", (await js(`[...document.querySelectorAll('[data-testid="ex-player-0"] select[aria-label="hat"] option')].some(o => o.value === "sun-hat")`)) === false);
  await shot("39-second-profile.png", "the second profile in use");
  await js(`document.querySelector('[data-testid="profiles-panel"]') && document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))`);
  await sleep(600);
  await click('[data-testid="exhibition-store"]');
  await sleep(3000);
  const gStore = JSON.stringify([await text('[data-testid="store-balance"]'), await text('[data-testid="store-profile"]'), await js(`!!document.querySelector('[data-testid="buy-sun-hat"]')`)]);
  check("Garry's Store: $2,000, his name, the hat for sale", /\$2,000/.test(gStore) && /Garry/.test(gStore) && /true\]$/.test(gStore), gStore);
  await click('[data-testid="store-back-to-exhibition"]');
  await sleep(4000);

  // switched back
  await click('[data-testid="exhibition-load-save"]');
  await sleep(1200);
  await click('[data-testid="profile-load-1"]');
  await sleep(4000);
  const back = await js(`JSON.stringify([document.querySelector('[data-testid="exhibition-profile"]')?.textContent, document.querySelector('select[aria-label="Venue"]').value, document.querySelector('input[aria-label="Home team name"]').value])`);
  check("39: switched back to Rob: his money, his hat, his set-up", back === JSON.stringify(["Rob · $1,100 · 3 of 29", "europe", "Rob's Sharks"]), back);

  // rename and delete (delete asks first)
  await click('[data-testid="exhibition-load-save"]');
  await sleep(1200);
  await click('[data-testid="profile-rename-2"]');
  await sleep(400);
  await setInput('[data-testid="profile-name-2"]', "Garry B");
  await click('[data-testid="profile-ok-2"]');
  await sleep(2000);
  check("rename: place 2 is Garry B", /Garry B/.test((await text('[data-testid="profile-line-2"]')) ?? ""), await text('[data-testid="profile-line-2"]'));
  await click('[data-testid="profile-delete-2"]');
  await sleep(600);
  const asked = await text('[data-testid="profile-place-2"]');
  const stillThere = (await call("GET", "/exhibition/profiles")).data.profiles.length;
  check("delete asks first (nothing deleted yet)", /Delete Garry B, its money and its items\?/.test(asked ?? "") && stillThere === 2, `${asked}; ${stillThere} profiles`);
  await shot("39-delete-asks.png", "delete asks first");
  await click('[data-testid="profile-delete-yes-2"]');
  await sleep(2000);
  const left = (await call("GET", "/exhibition/profiles")).data;
  check("deleted: place 2 free again, Rob still in use with his money", left.profiles.length === 1 && /Free/.test((await text('[data-testid="profile-place-2"]')) ?? "") && left.profiles[0].balance === 1100, JSON.stringify(left.profiles.map((p) => [p.name, p.balance])));
  check("the last profile has no Delete", (await js(`!!document.querySelector('[data-testid="profile-delete-1"]')`)) === false);

  // the server refuses a ninth
  for (const n of ["B", "C", "D", "E", "F", "G", "H"]) await call("POST", "/exhibition/profiles", { name: `P${n}` });
  const ninth = await call("POST", "/exhibition/profiles", { name: "Ninth" });
  check("41: eight at most (the settings file's maxProfiles): a ninth is refused", ninth.status === 409 && /All 8 places are taken/.test(ninth.data?.error ?? ""), `${ninth.status} ${ninth.data?.error}`);
} catch (e) { g.fail(e); } finally { await g.close(); }
fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(g.summary, null, 2));
console.log(JSON.stringify({ ok: g.ok, checks: g.summary.checks.map((c) => `${c.pass ? "PASS" : "FAIL"} ${c.label}`) }));
process.exit(g.ok ? 0 : 1);
