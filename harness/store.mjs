/**
 * 1.2 D4 (Rob, 23 Nov): the Store and its own money, on a copy of the starter DB. Rewritten for section 27 step 2
 * (2 Dec: the Store opened; docs/update-1.2/STORE-PROPOSAL.md): every number from data/store-settings.json, two items
 * free at the start, one of each item, the Exhibition set-up limited to what he owns, an Exhibition's pay (once), the
 * testing switch (and the package builds refusing it on), separate from the career, and the store closed again.
 *
 * Usage: node harness/store.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { requireElectronBinary } from "./electron-binary.mjs";
import { forkServer, stopServer } from "./server-harness.mjs";
import { startCareer } from "./harness-club.mjs";

const REPO = path.join(import.meta.dirname, "..");
const SHIPPED = path.join(REPO, "lib", "db", "volleyball-empire.sqlite");
const SERVER = path.join(REPO, "artifacts", "api-server", "dist", "index.mjs");
const ELECTRON = requireElectronBinary(REPO);
const SETTINGS = JSON.parse(fs.readFileSync(path.join(REPO, "artifacts", "api-server", "src", "data", "store-settings.json"), "utf8"));
const ITEMS = JSON.parse(fs.readFileSync(path.join(REPO, "artifacts", "api-server", "src", "data", "store-items.json"), "utf8")).items;
const PUBLIC = path.join(REPO, "artifacts", "beach-volleyball", "public");
const PRINTS = JSON.parse(fs.readFileSync(path.join(REPO, "artifacts", "api-server", "src", "data", "prints.json"), "utf8")).prints;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "vbe-store-"));
const DB = path.join(WORK, "save.sqlite");
const PORT = 4958;
const BASE = `http://localhost:${PORT}/api`;

let failures = 0, checks = 0;
function check(label, cond, detail = "") {
  checks++;
  if (cond) console.log(`  PASS  ${label}${detail ? "  " + detail : ""}`);
  else { failures++; console.log(`  FAIL  ${label}${detail ? "  " + detail : ""}`); }
}
console.log("=".repeat(72));
console.log("  1.2 D4: THE STORE AND ITS OWN MONEY");
console.log("=".repeat(72));

fs.copyFileSync(SHIPPED, DB);
const out = fs.openSync(path.join(WORK, "server.log"), "w");
const child = forkServer({ server: SERVER, electron: ELECTRON, out,
  env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", DB_PATH: DB, PORT: String(PORT), NODE_ENV: "development", SESSION_SECRET: "store", STARTER_DB_PATH: SHIPPED } });
let cookie = "";
async function call(method, p, body) {
  const r = await fetch(BASE + p, { method, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  let data; const t = await r.text(); try { data = JSON.parse(t); } catch { data = t; }
  return { status: r.status, data };
}
const money = () => {
  const d = new DatabaseSync(DB, { readOnly: true });
  try {
    const t = d.prepare("SELECT COUNT(*) n, COALESCE(SUM(budget), 0) s FROM teams").get();
    const c = d.prepare("SELECT COUNT(*) n, COALESCE(SUM(budget), 0) s FROM career_saves").get();
    return `teams ${t.n} ${t.s}; careers ${c.n} ${c.s}`;
  } finally { d.close(); }
};

try {
  for (let i = 0; i < 360; i++) { try { if ((await fetch(`${BASE}/healthz`)).ok) break; } catch { /* booting */ } await new Promise((r) => setTimeout(r, 250)); }
  const prof = (await call("POST", "/profiles", { name: "Store Proof" })).data;
  await call("POST", `/profiles/${prof.id}/select`);
  // A career with a club and its money, so "separate from the career" has something to keep still.
  const club = (await call("GET", "/club-templates")).data.clubs.find((c) => c.name === "Sydney Riptide");
  await startCareer(call, { managerFaceId: 8, slotNumber: 1, managerName: "Store Proof", managerNationality: "Australia", clubName: club.name, originalClubName: club.name,
    budget: club.startingBudget, difficulty: "established", primaryColor: "#1e3a8a", secondaryColor: "#f59e0b", crestShapeIndex: 0 });
  const before = money();
  check("(set-up) a career with its club's money", !/careers 0 /.test(before), before);

  console.log("\n  AS SHIPPED (section 27 step 2: the Store opened)");
  check("the settings file ships the store open and its testing switch off", SETTINGS.open === true && SETTINGS.everythingOpen === false, `"open": ${SETTINGS.open}, "everythingOpen": ${SETTINGS.everythingOpen}`);
  check("the title screen's testing banner is off", (await call("GET", "/store/testing")).data.everythingOpen === false);
  const sold = ITEMS.filter((i) => typeof SETTINGS.prices[i.id] === "number");
  check("every accessory but the shoes has its price in the settings file, and the items file has no prices", sold.length === ITEMS.length - 2 && ITEMS.filter((i) => i.slot === "shoes").every((i) => SETTINGS.prices[i.id] === undefined) && ITEMS.every((i) => i.price === undefined),
    sold.map((i) => `${i.id} ${SETTINGS.prices[i.id]}`).join(", "));
  let s = await call("GET", "/store");
  check("the wallet opens with the starting balance, in dollars", s.data.open === true && s.data.balance === SETTINGS.startingBalance && s.data.currency === "$", `${s.data.currency}${s.data.balance}`);
  check("the two items free at the start are his", SETTINGS.freeAtStart.length === 2 && SETTINGS.freeAtStart.every((id) => s.data.owned.some((o) => o.itemId === id)) && s.data.owned.length === 2, JSON.stringify(s.data.owned.map((o) => o.itemId)));
  check("for sale: the accessories with a price and every print (no shoes)", s.data.items?.length === sold.length + PRINTS.length && !s.data.items.some((i) => i.slot === "shoes") && s.data.items.filter((i) => i.slot === "print").every((i) => i.price === SETTINGS.prices.print),
    `${s.data.items?.length} = ${sold.length} + ${PRINTS.length}`);
  const missing = s.data.items.filter((i) => !fs.existsSync(path.join(PUBLIC, i.picture)));
  check("every item has its picture", missing.length === 0, missing.length ? missing.map((i) => i.picture).join(", ") : `${s.data.items.length} pictures`);
  const collection = s.data.items.filter((i) => !SETTINGS.freeAtStart.includes(i.id)).reduce((a, i) => a + i.price, 0);
  check("the proposal's figure: the rest of the collection costs $10,300", collection === 10300, `$${collection}`);

  console.log("\n  BUYING");
  const hat = s.data.items.find((i) => i.slot === "hat");
  let b = await call("POST", "/store/buy", { itemId: hat.id });
  check("buying takes the settings file's price off the wallet", b.status === 200 && b.data.balance === SETTINGS.startingBalance - SETTINGS.prices[hat.id], `${b.status}; ${SETTINGS.startingBalance} - ${SETTINGS.prices[hat.id]} = ${b.data.balance}`);
  check("it is in his inventory, once", b.data.owned?.filter((o) => o.itemId === hat.id).length === 1);
  b = await call("POST", "/store/buy", { itemId: hat.id });
  check("buying it again is refused (one of each)", b.status === 409, `${b.status} ${JSON.stringify(b.data)}`);
  check("an item that is not sold (the sandals) is refused, and one not in the file", (await call("POST", "/store/buy", { itemId: "sandals" })).status === 404 && (await call("POST", "/store/buy", { itemId: "no-such-thing" })).status === 404);
  b = await call("POST", "/store/buy", { itemId: "print-gingham" });
  check("a print is bought", b.status === 200 && b.data.owned.some((o) => o.itemId === "print-gingham"), `${b.status} ${JSON.stringify(b.data.error ?? "")}`);
  let bal = (await call("GET", "/store")).data.balance, n = 0;
  for (const i of s.data.items) { if (n > 40) break; if (i.price > bal) continue; const r = await call("POST", "/store/buy", { itemId: i.id }); if (r.status === 200) { bal = r.data.balance; n++; } }
  const mineNow = new Set((await call("GET", "/store")).data.owned.map((x) => x.itemId));
  const dear = s.data.items.find((i) => i.price > bal && !mineNow.has(i.id));
  b = dear ? await call("POST", "/store/buy", { itemId: dear.id }) : { status: 0, data: {} };
  check("not enough money is refused, saying what it costs", b.status === 409 && /costs \$/.test(b.data.error ?? ""), `${b.status} ${JSON.stringify(b.data)} with $${bal} left`);

  console.log("\n  THE EXHIBITION: WHAT HE OWNS, AND WHAT A GAME PAYS");
  let o = (await call("GET", "/exhibition/options")).data;
  const owned = new Set((await call("GET", "/store")).data.owned.map((x) => x.itemId));
  check("the set-up screen offers only what he owns (no shoes)", o.items.length > 0 && o.items.every((i) => owned.has(i.id) && i.slot !== "shoes"), o.items.map((i) => i.id).join(", "));
  check("and only the prints he owns", o.prints.every((x) => owned.has(`print-${x.id}`)) && o.prints.some((x) => x.id === "gingham"), o.prints.map((x) => x.id).join(", "));
  check("and says how many more are in the Store, and what a game pays", o.inStore && o.inStore.items + o.items.length === ITEMS.filter((i) => i.slot !== "shoes").length && o.pay?.medium?.win === SETTINGS.exhibitionPay.medium.win, JSON.stringify(o.inStore) + " " + JSON.stringify(o.pay));
  const T = (t, ids) => ({ poolTeamId: t.id, name: t.name, primary: t.primary, secondary: t.secondary, players: ids.map((id) => ({ poolPlayerId: id, name: o.players.find((x) => x.id === id).name, wear: [] })) });
  const game = (difficulty, seats, wear) => { const h = T(o.teams[0], o.teams[0].players.slice(0, 2)), a = T(o.teams[1], o.teams[1].players.slice(0, 2)); if (wear) h.players[0].wear = [wear];
    return { home: h, away: a, venue: o.venues[0].key, timeOfDay: "midday", weather: "sunny", difficulty, seats }; };
  const notMine = ITEMS.find((i) => i.slot !== "shoes" && !owned.has(i.id));
  let g = notMine ? await call("POST", "/exhibition", game("medium", [0, -1, -1, -1], { itemId: notMine.id, colour: "#ffffff" })) : { status: 0, data: {} };
  check("an accessory he does not own is refused at the set-up", g.status === 400 && /in the Store/.test(g.data.error ?? ""), `${notMine?.id}: ${g.status} ${JSON.stringify(g.data)}`);
  g = await call("POST", "/exhibition", game("medium", [0, -1, -1, -1], { itemId: hat.id, colour: "#ff0000" }));
  check("one he owns, in any colour, is taken", g.status === 200 && !!g.data.id, `${g.status}`);
  const before2 = (await call("GET", "/store")).data.balance;
  let r = await call("POST", "/unity/exhibition-result", { exhibitionId: g.data.id, sets: [{ home: 11, away: 7 }, { home: 11, away: 9 }] });
  check("a Medium win pays the win into the wallet", r.status === 200 && r.data.paid === SETTINGS.exhibitionPay.medium.win && r.data.balance === before2 + SETTINGS.exhibitionPay.medium.win && r.data.won === true, JSON.stringify(r.data));
  r = await call("POST", "/unity/exhibition-result", { exhibitionId: g.data.id, sets: [{ home: 11, away: 7 }, { home: 11, away: 9 }] });
  check("sent again, it pays nothing more", r.data.alreadyPaid === true && (await call("GET", "/store")).data.balance === before2 + SETTINGS.exhibitionPay.medium.win, JSON.stringify(r.data));
  g = await call("POST", "/exhibition", game("hard", [-1, -1, 0, -1]));
  r = await call("POST", "/unity/exhibition-result", { exhibitionId: g.data.id, sets: [{ home: 11, away: 5 }, { home: 9, away: 11 }, { home: 11, away: 8 }] });
  check("person 1 on the away side, the home side wins: a Hard loss pays the loss", r.data.paid === SETTINGS.exhibitionPay.hard.loss && r.data.won === false, JSON.stringify(r.data));
  g = await call("POST", "/exhibition", game("easy", [-1, -1, -1, -1]));
  r = await call("POST", "/unity/exhibition-result", { exhibitionId: g.data.id, sets: [{ home: 11, away: 5 }, { home: 11, away: 8 }] });
  check("the AI playing itself pays nothing", r.status === 200 && r.data.paid === 0, JSON.stringify(r.data));
  r = await call("POST", "/unity/exhibition-result", { exhibitionId: g.data.id, sets: [{ home: 11, away: 10 }] });
  check("a result that is not a legal match is refused", r.status === 400, `${r.status}`);

  console.log("\n  THE TESTING SWITCH");
  await call("POST", "/dev/store/everything", { on: true });
  check("on: the title screen says so", (await call("GET", "/store/testing")).data.everythingOpen === true);
  o = (await call("GET", "/exhibition/options")).data;
  check("on: every accessory and print is on the set-up screen", o.items.length === ITEMS.filter((i) => i.slot !== "shoes").length && o.prints.length === PRINTS.length, `${o.items.length} items, ${o.prints.length} prints`);
  check("on: nothing is sold", (await call("POST", "/store/buy", { itemId: notMine?.id ?? "earrings" })).status === 409);
  await call("POST", "/dev/store/everything", { on: null });
  const verify = (await import("../scripts/verify-store-testing.cjs")).default;
  const onCopy = path.join(WORK, "settings-on.json"); fs.writeFileSync(onCopy, JSON.stringify({ ...SETTINGS, everythingOpen: true }));
  let refused = null; try { await verify(null, onCopy); } catch (e) { refused = e.message; }
  let passes = true; try { await verify(null); } catch { passes = false; }
  check("the package builds stop while it is on (before-pack), and go ahead with the file as it is", !!refused && passes, refused ?? "not refused");

  console.log("\n  SEPARATE FROM THE CAREER");
  const after = money();
  check("no team's or career's money moved", before === after, `before: ${before}; after: ${after}`);

  console.log("\n  CLOSED (the dev switch, as setting the file's \"open\" to false would)");
  await call("POST", "/dev/store/open", { open: false });
  s = await call("GET", "/store");
  check("GET /store says closed and nothing more", s.status === 200 && s.data.open === false && Object.keys(s.data).length === 1, JSON.stringify(s.data));
  check("and buying is refused", (await call("POST", "/store/buy", { itemId: hat.id })).status === 403);
  o = (await call("GET", "/exhibition/options")).data;
  check("and the set-up screen has everything open, as before the Store", o.items.length === ITEMS.filter((i) => i.slot !== "shoes").length && o.inStore === null);
  await call("POST", "/dev/store/open", { open: null });
} catch (e) {
  failures++; console.log(`  FAIL  ${e.stack ?? e}`);
} finally {
  await stopServer(child);
}
console.log(`\n  ${checks - failures}/${checks} checks passed`);
console.log(failures === 0 ? "RESULT: PASS" : "RESULT: FAIL");
process.exit(failures === 0 ? 0 : 1);
