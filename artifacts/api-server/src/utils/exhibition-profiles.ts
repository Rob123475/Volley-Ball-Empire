/**
 * 1.2 sections 39 to 41 (Rob, 3 Dec): Exhibition profiles.
 *
 * A person signed in (users.id) has up to STORE_SETTINGS.maxProfiles (8) Exhibition profiles. Each holds its own Store
 * money and items and its last set-up. The Store keeps a profile's money and items under the profile's storeKey: the
 * first profile's is users.id itself, so whatever was bought before profiles existed (demos 8 and 9) is the first
 * profile's, with nothing moved or lost. The profile in use is the one used last.
 *
 * Kept apart from careers: these rows, the store's tables and the competitions, nothing else. It never reads or writes
 * a career's tables.
 */
import { db, exhibitionProfilesTable, storeWalletsTable, storeOwnedTable, exhibitionCompetitionsTable, usersTable, type ExhibitionProfileRow } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { STORE_SETTINGS } from "./store.js";

export const maxProfiles = () => Math.min(8, Math.max(1, Math.round((STORE_SETTINGS as { maxProfiles?: number }).maxProfiles ?? 8)));
const now = () => new Date().toISOString();

function rows(userId: string): ExhibitionProfileRow[] {
  return db.select().from(exhibitionProfilesTable).where(eq(exhibitionProfilesTable.userId, userId)).all().sort((a, b) => a.slot - b.slot);
}

/** Every profile of this person, in Load-list order; the first is made (named after them) the first time it is asked for. */
export function profilesFor(userId: string): ExhibitionProfileRow[] {
  let list = rows(userId);
  if (list.length === 0) {
    const u = db.select().from(usersTable).where(eq(usersTable.id, userId)).get();
    const name = (u?.firstName ?? "").trim().slice(0, 24) || "Profile 1";
    const at = now();
    db.insert(exhibitionProfilesTable).values({ userId, slot: 1, name, storeKey: userId, setup: null, savedAt: null, savedWhat: null, usedAt: at, createdAt: at }).run();
    list = rows(userId);
  }
  return list;
}

/** The profile in use: the one used last. */
export function currentProfile(userId: string): ExhibitionProfileRow {
  return profilesFor(userId).reduce((a, b) => (b.usedAt > a.usedAt ? b : a));
}

/** The key the Store keeps the profile in use's money and items under. */
export const profileKey = (userId: string) => currentProfile(userId).storeKey;

const own = (userId: string, id: number) => rows(userId).find((p) => p.id === id) ?? null;
const cleanName = (n: unknown) => (typeof n === "string" ? n.replace(/\s+/g, " ").trim().slice(0, 24) : "");

export type ProfileResult = { ok: true; profile: ExhibitionProfileRow } | { ok: false; status: number; error: string };

/** A new profile in the first free place (or the one asked for), the starting money, and in use from now. */
export function createProfile(userId: string, name: unknown, slot?: unknown): ProfileResult {
  const list = profilesFor(userId);
  const n = cleanName(name);
  if (!n) return { ok: false, status: 400, error: "A profile needs a name." };
  if (list.some((p) => p.name.toLowerCase() === n.toLowerCase())) return { ok: false, status: 409, error: `There is already a profile called ${n}.` };
  const taken = new Set(list.map((p) => p.slot));
  const want = Number(slot);
  const free = Number.isInteger(want) && want >= 1 && want <= maxProfiles() && !taken.has(want)
    ? want : Array.from({ length: maxProfiles() }, (_, i) => i + 1).find((s) => !taken.has(s));
  if (!free) return { ok: false, status: 409, error: `All ${maxProfiles()} places are taken: delete one first.` };
  const at = now();
  const r = db.insert(exhibitionProfilesTable).values({ userId, slot: free, name: n, storeKey: "pending", setup: null, savedAt: null, savedWhat: null, usedAt: at, createdAt: at }).returning().get();
  db.update(exhibitionProfilesTable).set({ storeKey: `${userId}:profile:${r.id}` }).where(eq(exhibitionProfilesTable.id, r.id)).run();
  return { ok: true, profile: own(userId, r.id)! };
}

export function renameProfile(userId: string, id: number, name: unknown): ProfileResult {
  const p = own(userId, id);
  if (!p) return { ok: false, status: 404, error: "No such profile." };
  const n = cleanName(name);
  if (!n) return { ok: false, status: 400, error: "A profile needs a name." };
  if (rows(userId).some((q) => q.id !== id && q.name.toLowerCase() === n.toLowerCase())) return { ok: false, status: 409, error: `There is already a profile called ${n}.` };
  db.update(exhibitionProfilesTable).set({ name: n }).where(eq(exhibitionProfilesTable.id, id)).run();
  return { ok: true, profile: own(userId, id)! };
}

/** Deleted with its money, items and competitions. The last one left cannot be deleted. */
export function deleteProfile(userId: string, id: number): ProfileResult {
  const p = own(userId, id);
  if (!p) return { ok: false, status: 404, error: "No such profile." };
  if (rows(userId).length <= 1) return { ok: false, status: 409, error: "The last profile cannot be deleted." };
  db.delete(storeOwnedTable).where(eq(storeOwnedTable.userId, p.storeKey)).run();
  db.delete(storeWalletsTable).where(eq(storeWalletsTable.userId, p.storeKey)).run();
  db.delete(exhibitionCompetitionsTable).where(eq(exhibitionCompetitionsTable.userId, p.storeKey)).run();
  db.delete(exhibitionProfilesTable).where(and(eq(exhibitionProfilesTable.id, id), eq(exhibitionProfilesTable.userId, userId))).run();
  return { ok: true, profile: p };
}

/** Load: this profile is in use from now. */
export function useProfile(userId: string, id: number): ProfileResult {
  const p = own(userId, id);
  if (!p) return { ok: false, status: 404, error: "No such profile." };
  db.update(exhibitionProfilesTable).set({ usedAt: now() }).where(eq(exhibitionProfilesTable.id, id)).run();
  return { ok: true, profile: own(userId, id)! };
}

/** The set-up page's choices into the profile in use (Save now, before the Store, at a match's start). */
export function saveSetup(userId: string, setup: unknown, what: string): ProfileResult {
  const p = currentProfile(userId);
  const json = JSON.stringify(setup ?? null);
  if (json.length > 100_000) return { ok: false, status: 413, error: "The set-up is too big to save." };
  db.update(exhibitionProfilesTable).set({ setup: json, savedAt: now(), savedWhat: what }).where(eq(exhibitionProfilesTable.id, p.id)).run();
  return { ok: true, profile: own(userId, p.id)! };
}

/** The Store's money or items changed (a purchase, a match's pay): the profile with that key says it was saved. */
export function markSaved(storeKey: string, what: string) {
  db.update(exhibitionProfilesTable).set({ savedAt: now(), savedWhat: what }).where(eq(exhibitionProfilesTable.storeKey, storeKey)).run();
}
