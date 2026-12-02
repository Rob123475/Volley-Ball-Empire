/**
 * 1.2 D4: the Store's wallet and items (Rob, 23 Nov).
 *
 * Separate from the career: everything here is keyed by the profile (users.id) and touches only
 * the store's own tables (store_wallets, store_owned). It never reads or writes a club's bank
 * balance or anything else in a career's finances.
 *
 * Every number is in data/store-settings.json (section 27 step 2, 2 Dec: docs/update-1.2/STORE-PROPOSAL.md): the
 * switch, the starting balance, the two items free at the start, every price, what an Exhibition pays, the
 * competition's figures (step 5) and the testing switch "everythingOpen" (never shipped on). The items are in
 * data/store-items.json (adding an item is a line there, and its price in the settings file).
 * An item is bought once; its colour is chosen where it is worn (the Exhibition set-up screen), free.
 * The wallet: the starting balance when a profile's wallet is first opened (walletFor, with the free items);
 * an Exhibition's pay (payExhibition); D4's loss penalty and income dribble are kept, set to 0.
 */
import { db, storeWalletsTable, storeOwnedTable, type StoreWallet } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import settings from "../data/store-settings.json";
import itemsFile from "../data/store-items.json";
import { PRINTS, printById, printOption, cleanPrintColour } from "./prints.js";

export type StoreSlot = "hat" | "sunglasses" | "shoes" | "bracelet" | "earrings" | "necklace" | "legpiece" | "print";
export type StoreItem = {
  id: string; name: string; slot: StoreSlot;
  /** Section 27 step 2: from data/store-settings.json; null for an item not sold (the shoes). */
  price: number | null;
  /** What the court shows for it: a part of the players' model (IdaFaber's SK_BG_*), or "print:ID" (data/prints.json). */
  unity: string;
  picture: string;
  /** The colour it comes in ("#rrggbb"; with lenses "#rrggbb;tint"; a print its colours, a colourway's id, or "" as painted). */
  colour: string;
  /** 1.2 9a: the lens tints it comes in (the sunglasses), chosen beside the frame colour. */
  lenses?: string[];
  /** 1.2 9b, a print: its colours (each the buyer's to change) and its colourways. */
  print?: ReturnType<typeof printOption>;
};

type Pay = { win: number; loss: number };
export const STORE_SETTINGS = settings as {
  open: boolean; everythingOpen: boolean; currency: string; startingBalance: number; freeAtStart: string[];
  prices: Record<string, number>;
  exhibitionPay: Record<"easy" | "medium" | "hard", Pay>;
  competition: { roundPay: Pay; difficultyFactor: Record<"easy" | "medium" | "hard", number>; champion: number; runnerUp: number; resetCashAtStart: boolean };
  lossPenalty: number; income: { amount: number; everyHours: number };
};
/** Section 27 step 2: the testing switch (every item his, nothing charged). The package builds refuse it on. */
let everythingOverride: boolean | null = null;
export const everythingOpen = () => everythingOverride ?? STORE_SETTINGS.everythingOpen === true;
/** The harness only (dev routes, never in a shipped build): the testing switch both ways without a rebuild. */
export const setEverythingOpenOverride = (on: boolean | null) => { everythingOverride = on; };
/** An item's price from the settings file (a print's is "print"); null: not sold (the shoes). */
export const priceOf = (id: string, slot: string): number | null => {
  const v = slot === "print" ? STORE_SETTINGS.prices.print : STORE_SETTINGS.prices[id];
  return typeof v === "number" ? v : null;
};
/**
 * Whether the store is open: the settings file's switch. Only the harness (dev routes, never in a
 * shipped build) can override it, to prove the store both ways without rebuilding.
 */
let openOverride: boolean | null = null;
export const storeOpen = () => openOverride ?? STORE_SETTINGS.open;
export const setStoreOpenOverride = (open: boolean | null) => { openOverride = open; };
/** The accessories from their file, then every print (1.2 9b: Rob's, from data/prints.json). */
export const STORE_ITEMS: readonly StoreItem[] = [
  ...(itemsFile as { items: Omit<StoreItem, "price">[] }).items.map((i): StoreItem => ({ ...i, price: priceOf(i.id, i.slot) })),
  ...PRINTS.map((p): StoreItem => {
    const o = printOption(p);
    return { id: `print-${p.id}`, name: p.name, slot: "print", price: priceOf(`print-${p.id}`, "print"), unity: `print:${p.id}`, picture: o.picture,
      colour: p.colourways ? p.colourways[0].id : p.colours.join(","), print: o };
  }),
];
export const storeItem = (id: string) => STORE_ITEMS.find((i) => i.id === id) ?? null;
/** What the Store sells: every item with a price. */
export const FOR_SALE: readonly StoreItem[] = STORE_ITEMS.filter((i) => i.price !== null);

const HEX = /^#[0-9a-fA-F]{6}$/;
/** 1.2 9a: an item's colour and, for the sunglasses, its lens ("#rrggbb;tint"). */
export function splitLens(colour: string): { colour: string; lens: string | null } {
  const [c, lens] = colour.split(";");
  return { colour: c, lens: lens ?? null };
}

/** A colour as the item takes it: one "#rrggbb", a lens too for the sunglasses, a print's own. Null if it does not fit. */
export function cleanColour(item: StoreItem, colour: unknown): string | null {
  if (typeof colour !== "string") return null;
  if (item.lenses) {
    const { colour: c, lens } = splitLens(colour);
    return HEX.test(c.trim()) && lens !== null && item.lenses.includes(lens) ? `${c.trim().toLowerCase()};${lens}` : null;
  }
  if (item.slot === "print") { const p = printById(item.unity.slice("print:".length)); return p ? cleanPrintColour(p, colour) : null; }
  return HEX.test(colour.trim()) ? colour.trim().toLowerCase() : null;
}

/** The profile's wallet, opened with the starting balance the first time, and the income dribble paid up to now.
 *  Section 27 step 2: the items free at the start are his from the wallet's first opening (and any item added to that
 *  list later, the next time it is opened). */
export function walletFor(userId: string, now: Date = new Date()): StoreWallet {
  let w = db.select().from(storeWalletsTable).where(eq(storeWalletsTable.userId, userId)).get();
  if (!w) {
    const at = now.toISOString();
    db.insert(storeWalletsTable).values({ userId, balance: STORE_SETTINGS.startingBalance, incomeAt: at, createdAt: at }).run();
    w = db.select().from(storeWalletsTable).where(eq(storeWalletsTable.userId, userId)).get()!;
  }
  const have = new Set(ownedBy(userId).map((o) => o.itemId));
  for (const id of STORE_SETTINGS.freeAtStart ?? []) {
    const item = storeItem(id);
    if (item && !have.has(id)) db.insert(storeOwnedTable).values({ userId, itemId: id, colour: item.colour, worn: false, boughtAt: now.toISOString() }).run();
  }
  const periodMs = STORE_SETTINGS.income.everyHours * 3600_000;
  const periods = periodMs > 0 ? Math.floor((now.getTime() - Date.parse(w.incomeAt)) / periodMs) : 0;
  if (periods > 0 && STORE_SETTINGS.income.amount > 0) {
    const incomeAt = new Date(Date.parse(w.incomeAt) + periods * periodMs).toISOString();
    db.update(storeWalletsTable).set({ balance: w.balance + periods * STORE_SETTINGS.income.amount, incomeAt }).where(eq(storeWalletsTable.userId, userId)).run();
    w = db.select().from(storeWalletsTable).where(eq(storeWalletsTable.userId, userId)).get()!;
  }
  return w;
}

/** Money into the wallet (a payout), or out of it (D4's loss penalty, never below zero). */
export function walletAdd(userId: string, amount: number): StoreWallet {
  const w = walletFor(userId);
  const balance = Math.max(0, w.balance + Math.round(amount));
  db.update(storeWalletsTable).set({ balance }).where(eq(storeWalletsTable.userId, userId)).run();
  return { ...w, balance };
}

/** Section 27 step 5 (28c): the cash back to a figure (a new competition: the starting balance; bought items kept). */
export function walletSet(userId: string, balance: number): StoreWallet {
  const w = walletFor(userId);
  db.update(storeWalletsTable).set({ balance: Math.max(0, Math.round(balance)) }).where(eq(storeWalletsTable.userId, userId)).run();
  return { ...w, balance: Math.max(0, Math.round(balance)) };
}

/** Section 27 step 2: what a one-off Exhibition pays the profile whose person played it, by difficulty and result. */
export function exhibitionPayFor(difficulty: string, won: boolean): number {
  const d = (["easy", "medium", "hard"] as const).find((x) => x === difficulty) ?? "medium";
  return won ? STORE_SETTINGS.exhibitionPay[d].win : STORE_SETTINGS.exhibitionPay[d].loss;
}

/** Whether the profile has the item (bought, free at the start, or the testing switch on). */
export function owns(userId: string | null, itemId: string): boolean {
  if (everythingOpen() || !storeOpen()) return true;   // closed: as before the store, everything open in an exhibition
  if (!userId) return false;
  walletFor(userId);   // the free items with it
  return ownedBy(userId).some((o) => o.itemId === itemId);
}

export function ownedBy(userId: string) {
  return db.select().from(storeOwnedTable).where(eq(storeOwnedTable.userId, userId)).all();
}

export type BuyResult = { ok: true; balance: number } | { ok: false; status: number; error: string };

/** Buys an item from the wallet, once (its colour is chosen where it is worn). A store that is closed sells nothing. */
export function buy(userId: string, itemId: string, colour: unknown): BuyResult {
  if (!storeOpen()) return { ok: false, status: 403, error: "The store is closed." };
  const item = storeItem(itemId);
  if (!item || item.price === null) return { ok: false, status: 404, error: "No such item." };
  walletFor(userId);
  if (ownedBy(userId).some((o) => o.itemId === itemId)) return { ok: false, status: 409, error: `You have the ${item.name} already.` };
  if (everythingOpen()) return { ok: false, status: 409, error: "Testing: everything is open, nothing is sold." };
  const c = cleanColour(item, colour ?? item.colour);
  if (c === null) return { ok: false, status: 400, error: item.slot === "print" ? `${item.name} takes ${item.print?.colourways ? "one of its colourways" : item.print?.colours.length ? `${item.print.colours.length} colours, #rrggbb,...` : "no colours: it is shown as painted"}.` : item.lenses ? `A frame colour and a lens, #rrggbb;${item.lenses.join("|")}.` : "A colour is #rrggbb." };
  const w = walletFor(userId);
  if (w.balance < item.price) return { ok: false, status: 409, error: `Not enough money: the ${item.name} costs ${STORE_SETTINGS.currency}${item.price}.` };
  const balance = w.balance - item.price;
  db.transaction((tx) => {
    tx.update(storeWalletsTable).set({ balance }).where(eq(storeWalletsTable.userId, userId)).run();
    tx.insert(storeOwnedTable).values({ userId, itemId, colour: c, worn: false, boughtAt: new Date().toISOString() }).run();
  });
  return { ok: true, balance };
}

/** Wears (or takes off) an owned item; one item per slot is worn at a time. */
export function wear(userId: string, ownedId: number, worn: boolean): { ok: boolean; status?: number; error?: string } {
  const o = db.select().from(storeOwnedTable).where(and(eq(storeOwnedTable.id, ownedId), eq(storeOwnedTable.userId, userId))).get();
  if (!o) return { ok: false, status: 404, error: "Not yours." };
  const item = storeItem(o.itemId);
  if (!item) return { ok: false, status: 404, error: "That item is no longer in the store's file." };
  db.transaction((tx) => {
    if (worn)
      for (const other of tx.select().from(storeOwnedTable).where(and(eq(storeOwnedTable.userId, userId), eq(storeOwnedTable.worn, true))).all())
        if (storeItem(other.itemId)?.slot === item.slot) tx.update(storeOwnedTable).set({ worn: false }).where(eq(storeOwnedTable.id, other.id)).run();
    tx.update(storeOwnedTable).set({ worn }).where(eq(storeOwnedTable.id, ownedId)).run();
  });
  return { ok: true };
}

/** What a profile wears, as the court takes it: the model part (or print) and its colour. */
export function wornFor(userId: string): { slot: StoreSlot; unity: string; colour: string }[] {
  return ownedBy(userId).filter((o) => o.worn).flatMap((o) => {
    const item = storeItem(o.itemId);
    return item ? [{ slot: item.slot, unity: item.unity, colour: o.colour }] : [];
  });
}
