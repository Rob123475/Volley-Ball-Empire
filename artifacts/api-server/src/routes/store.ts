/**
 * 1.2 D4: the Store (Rob, 23 Nov), opened in section 27 step 2 (2 Dec; docs/update-1.2/STORE-PROPOSAL.md).
 * data/store-settings.json's "open" is the switch: false, GET /store says only that it is closed (no Store or
 * Inventory pill) and nothing can be bought. Each item is bought once; the two free ones are his from the start.
 *
 * Its money is the profile's own wallet (utils/store.ts): it never reads or writes a career's.
 */
import { Router } from "express";
import { STORE_ITEMS, FOR_SALE, STORE_SETTINGS, storeOpen, everythingOpen, walletFor, ownedBy, buy, wear } from "../utils/store.js";
import { profilesFor, currentProfile, profileKey, maxProfiles, createProfile, renameProfile, deleteProfile, useProfile, saveSetup, markSaved, type ProfileResult } from "../utils/exhibition-profiles.js";

const router = Router();

router.get("/store", (req, res) => {
  if (!storeOpen()) { res.json({ open: false }); return; }
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  // 1.2 sections 39 to 41: the money and items of the Exhibition profile in use
  const key = profileKey(req.user.id), profile = currentProfile(req.user.id);
  const wallet = walletFor(key);
  const all = everythingOpen();
  // the testing switch: every item his (as if owned), nothing sold
  const owned = all ? FOR_SALE.map((i, n) => ({ id: -1 - n, itemId: i.id, colour: i.colour, worn: false })) : ownedBy(key);
  res.json({
    open: true,
    everythingOpen: all,
    profile: { id: profile.id, name: profile.name },
    currency: STORE_SETTINGS.currency,
    balance: wallet.balance,
    free: STORE_SETTINGS.freeAtStart,
    items: FOR_SALE.map((i) => ({ id: i.id, name: i.name, slot: i.slot, price: i.price, picture: i.picture, colour: i.colour, lenses: i.lenses, print: i.print })),
    owned: owned.map((o) => ({ id: o.id, itemId: o.itemId, colour: o.colour, worn: o.worn })),
  });
});

/** Section 27 step 2: the testing switch, for the title screen (before anyone signs in). */
router.get("/store/testing", (_req, res) => { res.json({ everythingOpen: everythingOpen() }); });

router.post("/store/buy", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { itemId, colour } = (req.body ?? {}) as { itemId?: string; colour?: string };
  const key = profileKey(req.user.id);
  const r = buy(key, String(itemId ?? ""), colour);
  if (!r.ok) { res.status(r.status).json({ error: r.error }); return; }
  markSaved(key, "a purchase");   // section 39b: it saves by itself after a purchase
  res.json({ balance: r.balance, saved: true, owned: ownedBy(key).map((o) => ({ id: o.id, itemId: o.itemId, colour: o.colour, worn: o.worn })) });
});

router.post("/store/wear", (req, res) => {
  if (!storeOpen()) { res.status(403).json({ error: "The store is closed." }); return; }
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { ownedId, worn } = (req.body ?? {}) as { ownedId?: number; worn?: boolean };
  const key = profileKey(req.user.id);
  const r = wear(key, Number(ownedId), worn !== false);
  if (!r.ok) { res.status(r.status ?? 400).json({ error: r.error }); return; }
  res.json({ owned: ownedBy(key).map((o) => ({ id: o.id, itemId: o.itemId, colour: o.colour, worn: o.worn })) });
});

/**
 * 1.2 sections 39 to 41 (Rob, 3 Dec): the Exhibition profiles: each its own Store money and items and its last set-up;
 * the one in use is the one used last. Load / Save on the set-up page: the list (every place, the free ones marked),
 * new, rename, delete, load (use), save now.
 */
function profileView(userId: string) {
  const list = profilesFor(userId), cur = currentProfile(userId);
  const forSale = FOR_SALE.length, all = everythingOpen();
  return {
    max: maxProfiles(),
    currency: STORE_SETTINGS.currency,
    current: cur.id,
    profiles: list.map((p) => {
      const w = storeOpen() ? walletFor(p.storeKey) : null;
      return {
        id: p.id, slot: p.slot, name: p.name, balance: w?.balance ?? null,
        owned: all ? forSale : ownedBy(p.storeKey).filter((o) => FOR_SALE.some((i) => i.id === o.itemId)).length, of: forSale,
        setup: p.setup ? JSON.parse(p.setup) : null, savedAt: p.savedAt, savedWhat: p.savedWhat,
      };
    }),
  };
}
const answer = (res: { status(n: number): { json(b: unknown): void }; json(b: unknown): void }, userId: string, r: ProfileResult) => {
  if (!r.ok) { res.status(r.status).json({ error: r.error }); return; }
  res.json(profileView(userId));
};
router.get("/exhibition/profiles", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  res.json(profileView(req.user.id));
});
router.post("/exhibition/profiles", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const b = (req.body ?? {}) as { name?: unknown; slot?: unknown };
  answer(res, req.user.id, createProfile(req.user.id, b.name, b.slot));
});
router.post("/exhibition/profiles/:id/rename", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  answer(res, req.user.id, renameProfile(req.user.id, Number(req.params.id), (req.body ?? {}).name));
});
router.post("/exhibition/profiles/:id/delete", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  answer(res, req.user.id, deleteProfile(req.user.id, Number(req.params.id)));
});
router.post("/exhibition/profiles/:id/use", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  answer(res, req.user.id, useProfile(req.user.id, Number(req.params.id)));
});
router.post("/exhibition/profiles/save", (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const b = (req.body ?? {}) as { setup?: unknown; what?: unknown };
  const what = typeof b.what === "string" && /^[a-z ]{1,20}$/i.test(b.what) ? b.what : "Save now";
  answer(res, req.user.id, saveSetup(req.user.id, b.setup, what));
});

export default router;
