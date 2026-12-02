// 1.2 section 27 step 2 (2 Dec 2026): the Store's testing switch ("everythingOpen" in
// artifacts/api-server/src/data/store-settings.json: every item open, nothing charged) never ships on.
// Called from before-pack.cjs, so the demo and the Steam package both stop here while it is on: in the
// settings file, or in the built server that is about to be packed (the file is bundled into it).
const fs = require("node:fs");
const path = require("node:path");

module.exports = async function verifyStoreTesting(_context, settingsFile) {
  const repo = path.join(__dirname, "..");
  // settingsFile: harness/store.mjs proves the check on a copy with the switch on
  const settings = JSON.parse(fs.readFileSync(settingsFile ?? path.join(repo, "artifacts", "api-server", "src", "data", "store-settings.json"), "utf8"));
  if (settings.everythingOpen !== false) {
    throw new Error("The Store's testing switch is on (store-settings.json \"everythingOpen\"): it never ships on. Set it to false and rebuild.");
  }
  const dist = path.join(repo, "artifacts", "api-server", "dist", "index.mjs");
  if (!settingsFile && fs.existsSync(dist) && /everythingOpen["']?\s*:\s*(true|!0)\b/.test(fs.readFileSync(dist, "utf8"))) {
    throw new Error("The built server has the Store's testing switch on (artifacts/api-server/dist/index.mjs): rebuild it with \"everythingOpen\": false.");
  }
  console.log("  • the Store's testing switch is off (everythingOpen false)");
};
