/**
 * R-51 — contracts can be renewed, and are warned about and dated on the game clock.
 *
 * ── The gap ─────────────────────────────────────────────────────────────────
 * There was no renew action anywhere: POST /contracts refused a squad player
 * with "use the Contracts page to renew", and that page could only terminate.
 * The "Contract Expiring" warning compared in-game end dates with the
 * computer's clock, and signing dated contracts from it too. Rob's condition
 * for R-48's empty-squad forfeit: it is only fair if the manager was told and
 * could act.
 *
 * ── What this asserts ───────────────────────────────────────────────────────
 *   renew     a starting contract (ends at season end) renews to one year later,
 *             in the contracts table and in career state; Update 1, item 4a
 *             (C-4): at the wage for her rating now, the figure the Contracts
 *             page quotes
 *   limits    a contract already past this season cannot be renewed again (409);
 *             another career's contract is not found (404); unauthenticated is
 *             401
 *   freeze    R-52: a club whose board has frozen spending CAN renew at no
 *             more than her current wage (named, or her ask when that is
 *             lower), CANNOT renew at a raise and CANNOT sign a player
 *   youth     a youth signed off the market renews like anyone else once the
 *             academy has given her academy years, and stays on the academy wage
 *   warning   with the game date at 1 Jan nothing warns; at 10 Dec the two
 *             unrenewed contracts warn orange (21 days) and the renewed one does
 *             not; at 20 Dec they warn red (11 days) — on the machine's clock the
 *             same contracts are months away, so these warnings can only come
 *             from the game clock
 *   signing   a contract signed on game day 20 Dec 2026 starts that day and is
 *             capped a year later, whatever the machine's date
 *   ui        the Contracts page renews and counts days on the game clock
 *
 * Scene-setting writes (game date, the board's spending freeze) go straight to
 * the running server's database and must change exactly one row — a write that
 * silently changes nothing would fake the scenario. The freeze is set directly
 * here; board-review.mjs proves the monthly check sets it for real (R-53).
 *
 * Usage: node harness/contract-renewal.mjs
 */
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

import { requireElectronBinary } from "./electron-binary.mjs";
import { forkServer, stopServer } from "./server-harness.mjs";
import { startCareer } from "./harness-club.mjs";

const REPO = path.join(import.meta.dirname, "..");
const SHIPPED = path.join(REPO, "lib", "db", "volleyball-empire.sqlite");
const SERVER = path.join(REPO, "artifacts", "api-server", "dist", "index.mjs");
const ELECTRON = requireElectronBinary(REPO);
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "vbe-contract-renewal-"));
const PORT = 4720;
const BASE = `http://localhost:${PORT}/api`;

let failures = 0, checks = 0;
function check(label, cond, detail = "") {
  checks++;
  if (cond) console.log(`  PASS  ${label}${detail ? "  " + detail : ""}`);
  else { failures++; console.log(`  FAIL  ${label}${detail ? "  " + detail : ""}`); }
}

if (!fs.existsSync(SERVER)) {
  console.error(`[contract-renewal] FAILED: ${SERVER} not built.`);
  process.exit(1);
}

const dbFile = path.join(WORK, "renewal.sqlite");
fs.copyFileSync(SHIPPED, dbFile);
const out = fs.openSync(path.join(WORK, "server.log"), "w");
const child = forkServer({
  server: SERVER, electron: ELECTRON, out,
  env: {
    ...process.env, ELECTRON_RUN_AS_NODE: "1", DB_PATH: dbFile, PORT: String(PORT),
    NODE_ENV: "development", SESSION_SECRET: "contract-renewal-secret",
  },
});

{
  const deadline = Date.now() + 60000;
  let up = false;
  while (Date.now() < deadline) {
    try { await fetch(`${BASE}/health`); up = true; break; } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  if (!up) {
    console.error("[contract-renewal] server never came up");
    console.error(fs.readFileSync(path.join(WORK, "server.log"), "utf8").slice(-3000));
    process.exit(1);
  }
}

function session() {
  let cookie = "";
  return async function api(method, p, body) {
    const res = await fetch(BASE + p, {
      method,
      headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const sc = res.headers.get("set-cookie");
    if (sc) cookie = sc.split(";")[0];
    const text = await res.text();
    let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    return { status: res.status, data };
  };
}

async function newCareer(api, label) {
  const prof = await api("POST", "/profiles", { name: label });
  await api("POST", `/profiles/${prof.data.id}/select`);
  const c = await startCareer(api, { managerFaceId: 8,
    slotNumber: 1, managerName: label, managerNationality: "Australia",
    clubName: `${label} FC`, originalClubName: `${label} FC`, season: "Season 1",
    budget: "500000", locationId: 1, primaryColor: "#0a0", secondaryColor: "#00a",
  });
  return { careerSaveId: c.data?.id, teamId: c.data?.teamId };
}

/** A scene-setting write that must change exactly one row. */
function writeOne(sqlText, ...args) {
  const d = new DatabaseSync(dbFile);
  const { changes } = d.prepare(sqlText).run(...args);
  d.close();
  if (changes !== 1) throw new Error(`scene write changed ${changes} rows: ${sqlText}`);
}
function read(sqlText, ...args) {
  const d = new DatabaseSync(dbFile, { readOnly: true });
  const rows = d.prepare(sqlText).all(...args);
  d.close();
  return rows;
}
// `current_date` is also SQLite's CURRENT_DATE keyword, so the column is quoted.
const setGameDate = (teamId, date) =>
  writeOne(`UPDATE calendar_state SET "current_date" = ? WHERE team_id = ?`, date, teamId);
const contractItems = (att) => (att.data?.items ?? []).filter((i) => i.category === "Contract");

console.log("=".repeat(72));
console.log("  R-51 CONTRACT RENEWAL, AND EXPIRY ON THE GAME CLOCK");
console.log("=".repeat(72));

try {
  const A = session(), B = session();
  const a = await newCareer(A, "RenewA");
  const b = await newCareer(B, "RenewB");
  // The calendar row (the game clock) is created on first read.
  const cal = await A("GET", "/calendar");
  check("career A's game clock exists", cal.status === 200 && !!cal.data?.currentDate, `game date ${cal.data?.currentDate}`);

  console.log("\n1. RENEWING A CONTRACT");
  const contractsA = (await A("GET", "/contracts")).data ?? [];
  check("career A has its 3 starting contracts, ending at the season's end",
    contractsA.length === 3 && contractsA.every((c) => c.endDate === "2026-12-31"),
    contractsA.map((c) => c.endDate).join(", "));
  // Update 1, item 4a: her renewal asks the wage for her rating now; club A's
  // wages are set low so the renewal fits under the salary cap (salary-cap.mjs
  // tests the cap itself).
  for (const c of contractsA) {
    writeOne(`UPDATE contracts SET salary = 5000 WHERE id = ?`, c.id);
    writeOne(`UPDATE career_player_state SET salary = 5000 WHERE career_save_id = ? AND player_id = ?`, a.careerSaveId, c.playerId);
  }
  const first = ((await A("GET", "/contracts")).data ?? []).find((c) => c.id === contractsA[0]?.id);
  const renew = await A("POST", `/contracts/${first?.id}/renew`);
  check("renewing succeeds", renew.status === 200, `HTTP ${renew.status} ${JSON.stringify(renew.data)}`);
  check("the contract now ends one season later, at the wage for her rating now (the Contracts page's quote)",
    renew.data?.endDate === "2027-12-31" && first?.renewal?.wage > 0 && Number(renew.data?.salary) === first?.renewal?.wage,
    `${first?.endDate} -> ${renew.data?.endDate}, salary ${first?.salary} -> ${renew.data?.salary} (quoted ${first?.renewal?.wage})`);
  const stateRow = read(`SELECT contract_end_date, team_id FROM career_player_state WHERE career_save_id = ? AND player_id = ?`,
    a.careerSaveId, first?.playerId)[0];
  check("career state carries the new end date, and the player is still in the club",
    stateRow?.contract_end_date === "2027-12-31" && stateRow?.team_id === a.teamId, JSON.stringify(stateRow));

  console.log("\n2. WHAT RENEWAL REFUSES");
  const again = await A("POST", `/contracts/${first?.id}/renew`);
  check("a contract already past this season cannot be renewed again (no stacking)",
    again.status === 409, `HTTP ${again.status} ${JSON.stringify(again.data)}`);
  const bContract = ((await B("GET", "/contracts")).data ?? [])[0];
  const cross = await A("POST", `/contracts/${bContract?.id}/renew`);
  check("another career's contract is not found", cross.status === 404, `HTTP ${cross.status}`);
  const noAuth = await fetch(`${BASE}/contracts/${first?.id}/renew`, { method: "POST" });
  check("unauthenticated renewal is refused", noAuth.status === 401, `HTTP ${noAuth.status}`);

  console.log("\n2b. A FROZEN CLUB KEEPS ITS SQUAD AT NO MORE THAN THEIR WAGES, BUT CANNOT SPEND (R-52)");
  // Club B, so club A keeps two unrenewed contracts for the warning checks below.
  writeOne(`UPDATE board_seasons SET spending_frozen = 1 WHERE career_save_id = ? AND season_year = 2026`, b.careerSaveId);
  const frozen = await B("GET", "/board-confidence");
  check("club B's board has frozen spending", frozen.data?.spendingBlocked === true,
    `stage ${frozen.data?.stage}, confidence ${frozen.data?.confidence}`);
  // Update 1, item 4a (C-4): a renewal asks the wage for her rating now. Club B's
  // two are on more than that, so "no more than her current wage" is possible.
  for (const c of ((await B("GET", "/contracts")).data ?? []).slice(0, 2)) {
    writeOne(`UPDATE contracts SET salary = ? WHERE id = ?`, c.renewal.wage + 5000, c.id);
    writeOne(`UPDATE career_player_state SET salary = ? WHERE career_save_id = ? AND player_id = ?`, c.renewal.wage + 5000, b.careerSaveId, c.playerId);
  }
  const contractsB = (await B("GET", "/contracts")).data ?? [];
  const [b1, b2] = contractsB;
  const raise = await B("POST", `/contracts/${b1?.id}/renew`, { salary: Number(b1?.salary) + 1000 });
  check("renewing at a raise is refused: a raise is new spending", raise.status === 403,
    `HTTP ${raise.status} ${JSON.stringify(raise.data)}`);
  const afterRaise = ((await B("GET", "/contracts")).data ?? []).find((c) => c.id === b1?.id);
  check("the refused raise changed nothing", afterRaise?.endDate === b1?.endDate && Number(afterRaise?.salary) === Number(b1?.salary),
    `${afterRaise?.endDate}, ${afterRaise?.salary}`);
  const same = await B("POST", `/contracts/${b1?.id}/renew`, { salary: Number(b1?.salary) });
  check("renewing at her current wage (no raise) goes through the freeze",
    same.status === 200 && same.data?.endDate === "2027-12-31" && Number(same.data?.salary) === Number(b1?.salary),
    `HTTP ${same.status} ${same.data?.endDate} ${same.data?.salary}`);
  const unnamed = await B("POST", `/contracts/${b2?.id}/renew`);
  check("renewing with no salary named means her ask (here below her wage), and goes through too",
    unnamed.status === 200 && unnamed.data?.endDate === "2027-12-31" && Number(unnamed.data?.salary) === b2?.renewal?.wage && b2?.renewal?.wage < Number(b2?.salary),
    `HTTP ${unnamed.status} ${unnamed.data?.endDate} ${unnamed.data?.salary}`);
  const marketB = (await B("GET", "/players/market-all?playerType=senior")).data ?? [];
  const freeAgent = (Array.isArray(marketB) ? marketB : []).find((p) => p.teamId == null && p.age >= 19);
  const signFrozen = await B("POST", "/contracts", { confirm: true,
    playerId: freeAgent?.id, salary: freeAgent?.salary ?? 5000, endDate: "2026-12-31", bonusPerWin: 0, squadRole: "interchange",
  });
  check("signing a player is refused while frozen", signFrozen.status === 403,
    `HTTP ${signFrozen.status} ${JSON.stringify(signFrozen.data)}`);
  writeOne(`UPDATE board_seasons SET spending_frozen = 0 WHERE career_save_id = ? AND season_year = 2026`, b.careerSaveId);

  console.log("\n2c. A YOUTH SIGNED OFF THE MARKET CAN BE RENEWED (BVE update 1, Rob 13 Oct, option A)");
  // She used to be refused ("Academy contracts are managed by the youth
  // academy") once the weekly academy tick had given her academy years, while
  // the calendar still expired her contract at its end date: the club could not
  // keep a youth it had signed and paid for.
  await B("GET", "/calendar");
  const youthPool = (await B("GET", "/players/youth-pool")).data ?? [];
  const youth = (Array.isArray(youthPool) ? youthPool : []).find((p) => p.teamId == null);
  const signYouth = await B("POST", "/contracts", {
    playerId: youth?.id, salary: 0, bonusPerWin: 0, length: "1s",
    squadRole: "reserve", academyRole: "reserve", confirm: true,
  });
  check("club B signs a market youth for 1 season", signYouth.status === 201 && signYouth.data?.endDate === "2026-12-31",
    `HTTP ${signYouth.status} ${signYouth.data?.endDate ?? JSON.stringify(signYouth.data)}`);
  // What the weekly academy tick does after her first match (academyDevelopment.ts).
  writeOne(`UPDATE career_player_state SET academy_contract_years = 1.98 WHERE career_save_id = ? AND player_id = ?`,
    b.careerSaveId, youth?.id);
  const youthRenew = await B("POST", `/contracts/${signYouth.data?.id}/renew`, { salary: Number(signYouth.data?.salary) + 5000 });
  check("renewing her succeeds (it was refused: 'Academy contracts are managed by the youth academy')",
    youthRenew.status === 200 && youthRenew.data?.endDate === "2027-12-31",
    `HTTP ${youthRenew.status} ${youthRenew.data?.endDate ?? JSON.stringify(youthRenew.data)}`);
  check("she stays on the academy wage: a raise named for a youth is not applied",
    Number(youthRenew.data?.salary) === Number(signYouth.data?.salary),
    `${signYouth.data?.salary} -> ${youthRenew.data?.salary}`);
  const youthState = read(`SELECT contract_end_date, team_id, academy_contract_years FROM career_player_state WHERE career_save_id = ? AND player_id = ?`,
    b.careerSaveId, youth?.id)[0];
  check("career state carries her new end date, she is still at the club, and her academy years show the new deal",
    youthState?.contract_end_date === "2027-12-31" && youthState?.team_id === b.teamId && Number(youthState?.academy_contract_years) > 1,
    JSON.stringify(youthState));

  console.log("\n3. THE EXPIRY WARNING RUNS ON THE GAME CLOCK");
  const realToday = new Date().toISOString().slice(0, 10);
  const realDaysToEnd = Math.round((Date.parse("2026-12-31T00:00:00Z") - Date.parse(`${realToday}T00:00:00Z`)) / 86_400_000);
  const att0 = await A("GET", "/attention-items");
  check(`game day ${cal.data?.currentDate}: no contract warning`, contractItems(att0).length === 0, `${contractItems(att0).length} items`);

  setGameDate(a.teamId, "2026-12-10");
  const att1 = await A("GET", "/attention-items");
  const orange = contractItems(att1);
  check("game day 10 Dec: the two unrenewed contracts warn orange, 21 days, pointing at the Contracts page",
    orange.length === 2 && orange.every((i) => i.priority === "orange" && /21 days/.test(i.description) && i.navigateTo === "/contracts"),
    JSON.stringify(orange.map((i) => [i.priority, i.description])));
  check("the renewed contract does not warn", !orange.some((i) => i.id === `contract-${first?.playerId}`));

  setGameDate(a.teamId, "2026-12-20");
  const att2 = await A("GET", "/attention-items");
  const red = contractItems(att2);
  check("game day 20 Dec: they warn red, 11 days, and say to renew",
    red.length === 2 && red.every((i) => i.priority === "red" && /11 days/.test(i.description) && /renew/i.test(i.description)),
    JSON.stringify(red.map((i) => [i.priority, i.description])));
  check(`on the machine's clock (${realToday}) the same contracts are ${realDaysToEnd} days away, so these warnings come from the game clock`,
    // 4 Dec 2026: the real clock is now in December too, so "far away" no longer holds; what proves the game clock
    // is that the real clock would not have given 21 or 11 days.
    realDaysToEnd !== 21 && realDaysToEnd !== 11, `${realDaysToEnd} days on the real clock, not the 21 and 11 the warnings said`);

  console.log("\n4. SIGNING IS DATED ON THE GAME CLOCK");
  const squad = (await A("GET", "/contracts")).data ?? [];
  const release = squad.find((c) => c.id !== first?.id);
  await A("POST", `/players/${release?.playerId}/release`, {});
  const market = (await A("GET", "/players/market-all?playerType=senior")).data ?? [];
  // 1.1.1: a free agent (an AI club's senior is bought with a bid, and joins later).
  const target = (Array.isArray(market) ? market : []).find((p) => p.status === "free_agent" && p.age >= 19);
  const sign = await A("POST", "/contracts", { confirm: true,
    playerId: target?.id, salary: target?.salary ?? 5000, endDate: "2030-12-31", bonusPerWin: 0, squadRole: "starter",
  });
  check("signing on game day 20 Dec 2026 succeeds", sign.status === 201, `HTTP ${sign.status} ${JSON.stringify(sign.data)}`);
  // L-02a: the one-year cap is gone — a deal runs 6 months, 1 season or 2, and
  // a length the client did not name is one season, which ends when the season
  // ends. The endDate posted above is ignored: the server owns that date, which
  // is the whole point of R-51's game-clock rule.
  // 1.1.1: 20 Dec is in the transfer window, and a contract signed in the window runs from the next
  // season, so one season ends at the end of 2027 (it used to end eleven days later, on 31 Dec 2026).
  check("the contract starts on the game date, and (signed in the window) runs one season, to the end of the next one — not a year after signing",
    sign.data?.startDate === "2026-12-20" && sign.data?.endDate === "2027-12-31",
    `start ${sign.data?.startDate}, end ${sign.data?.endDate}`);
  check("the end date the client sent is ignored",
    sign.data?.endDate !== "2030-12-31", `sent 2030-12-31, got ${sign.data?.endDate}`);

  console.log("\n4b. A RENEWAL RUNS FOR ONE OF THE THREE LENGTHS (L-02a)");
  const sixRes = await A("POST", "/contracts", { confirm: true,
    playerId: target?.id, salary: 5000, bonusPerWin: 0, length: "9s",
  });
  check("a length outside the three is refused at signing", sixRes.status === 400,
    `HTTP ${sixRes.status} ${sixRes.data?.error ?? ""}`);
  // Renewal opens in a contract's final season: hers (signed in the window) is set to end this season.
  writeOne(`UPDATE contracts SET end_date = '2026-12-31' WHERE id = ?`, sign.data?.id);
  writeOne(`UPDATE career_player_state SET contract_end_date = '2026-12-31' WHERE player_id = ? AND team_id = ?`, target?.id, a.teamId);
  const renewBad = await A("POST", `/contracts/${sign.data?.id}/renew`, { length: "3y" });
  check("and at renewal", renewBad.status === 400, `HTTP ${renewBad.status} ${renewBad.data?.error ?? ""}`);
  const renew2s = await A("POST", `/contracts/${sign.data?.id}/renew`, { length: "2s" });
  check("a 2-season renewal ends two seasons past the old contract, not one",
    renew2s.status === 200 && renew2s.data?.endDate === "2028-12-31",
    `HTTP ${renew2s.status} 2026-12-31 -> ${renew2s.data?.endDate}`);
} finally {
  await stopServer(child);
  try { fs.closeSync(out); } catch { /* closed */ }
}

console.log("\n5. THE CONTRACTS PAGE");
const page = fs.readFileSync(path.join(REPO, "artifacts", "beach-volleyball", "src", "pages", "contracts.tsx"), "utf8");
check("the page renews through the API (useRenewContract) and offers the three lengths",
  /useRenewContract/.test(page) && /CONTRACT_LENGTHS/.test(page) && !/Renew \+1 season/.test(page));
check("the page counts days from the game date, not the machine's clock",
  /calendar\?\.currentDate/.test(page) && !/new Date\(\)\.getTime\(\)/.test(page));

console.log(`\n=== ${checks - failures}/${checks} passed ===`);
if (failures > 0) console.log(`\nLogs kept: ${WORK}`);
else { try { fs.rmSync(WORK, { recursive: true, force: true }); } catch { /* best effort */ } }
process.exit(failures > 0 ? 1 : 0);
