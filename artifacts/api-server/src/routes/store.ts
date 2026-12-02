/**
 * 1.2 D4: the Store (Rob, 23 Nov), opened in section 27 step 2 (2 Dec; docs/update-1.2/STORE-PROPOSAL.md).
 * data/store-settings.json's "open" is the switch: false, GET /store says only that it is closed (no Store or
 * Inventory pill) and nothing can be bought. Each item is bought once; the two free ones are his from the start.
 *
 * Its money is the profile's own wallet (utils/store.ts): it never reads or writes a career's.
 */
import { Router } from "express";
import { STORE_ITEMS, FOR_SALE, STORE_SETTINGS, storeOpen, everythingOpen, walletFor, ownedBy, buy, wear } from "../utils/store.js";

const router = Router();

router.get("/store", (req, res) => {
  if (!storeOpen()) { res.json({ open: false }); return; }
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const wallet = walletFor(req.user.id);
  const all = everythingOpen();
  // the testing switch: every item his (as if owned), nothing sold
  const owned = all ? FOR_SALE.map((i, n) => ({ id: -1 - n, itemId: i.id, colour: i.colour, worn: false })) : ownedBy(req.user.id);
  res.json({
    open: true,
    everythingOpen: all,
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
  const r = buy(req.user.id, String(itemId ?? ""), colour);
  if (!r.ok) { res.status(r.status).json({ error: r.error }); return; }
  res.json({ balance: r.balance, owned: ownedBy(req.user.id).map((o) => ({ id: o.id, itemId: o.itemId, colour: o.colour, worn: o.worn })) });
});

router.post("/store/wear", (req, res) => {
  if (!storeOpen()) { res.status(403).json({ error: "The store is closed." }); return; }
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { ownedId, worn } = (req.body ?? {}) as { ownedId?: number; worn?: boolean };
  const r = wear(req.user.id, Number(ownedId), worn !== false);
  if (!r.ok) { res.status(r.status ?? 400).json({ error: r.error }); return; }
  res.json({ owned: ownedBy(req.user.id).map((o) => ({ id: o.id, itemId: o.itemId, colour: o.colour, worn: o.worn })) });
});

export default router;
