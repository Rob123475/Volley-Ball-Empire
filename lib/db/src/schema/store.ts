/**
 * 1.2 D4 (Rob, 23 Nov): the Store and its own money.
 *
 * Separate from the career: these two tables are keyed by the profile (users.id), never by a
 * career, a team or a club, and nothing here reads or writes a club's bank balance or anything
 * else in a career's finances. The store, its accessories and prints are for the exhibition and
 * (later) online play.
 *
 * ensureSchema creates both tables in an older save at boot, as for every table declared here.
 */
import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

/** One wallet per profile. */
export const storeWalletsTable = sqliteTable("store_wallets", {
  userId: text("user_id").primaryKey(),
  balance: integer("balance").notNull(),
  /** When the steady income was last paid in (ISO time): the dribble pays for whole periods since. */
  incomeAt: text("income_at").notNull(),
  createdAt: text("created_at").notNull(),
});

/** What a profile has bought, in the colour it chose, and whether it is worn. */
export const storeOwnedTable = sqliteTable("store_owned", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  /** The item's id in the store's data file (artifacts/api-server/src/data/store-items.json). */
  itemId: text("item_id").notNull(),
  /** "#rrggbb", or for a print "#rrggbb,#rrggbb" (its two colours). */
  colour: text("colour").notNull(),
  worn: integer("worn", { mode: "boolean" }).notNull().default(false),
  boughtAt: text("bought_at").notNull(),
}, (t) => [index("store_owned_user").on(t.userId)]);

/**
 * 1.2 section 27 step 5 (28c, Rob 2 Dec): the Exhibition competition, one row per competition a profile starts. The
 * whole competition (its twelve teams, squads, fixtures, results, injuries and what it paid) is one JSON block in
 * "data" (artifacts/api-server/src/utils/competition.ts), written after every match: that is its auto save.
 * Nothing here touches a career.
 */
export const exhibitionCompetitionsTable = sqliteTable("exhibition_competitions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  /** "running" or "done". */
  status: text("status").notNull(),
  data: text("data").notNull(),
  startedAt: text("started_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (t) => [index("exhibition_competitions_user").on(t.userId)]);

export type StoreWallet = typeof storeWalletsTable.$inferSelect;
export type ExhibitionCompetitionRow = typeof exhibitionCompetitionsTable.$inferSelect;
export type StoreOwned = typeof storeOwnedTable.$inferSelect;

/**
 * 1.2 sections 39 to 41 (Rob, 3 Dec): an Exhibition profile. Up to "maxProfiles" (data/store-settings.json, 8) per
 * person signed in (users.id). Each has its own Store money and items (store_wallets and store_owned, keyed by its
 * store_key: the first profile's is users.id itself, so everything bought before profiles existed is the first
 * profile's) and its last set-up (teams, colours, the guest, who plays), as one JSON block. The one in use is the one
 * used last (used_at). Nothing here touches a career.
 */
export const exhibitionProfilesTable = sqliteTable("exhibition_profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  /** Its place in the Load list (1 to maxProfiles). */
  slot: integer("slot").notNull(),
  name: text("name").notNull(),
  /** The key its Store money, items and competitions are kept under. */
  storeKey: text("store_key").notNull(),
  /** Its last set-up (pages/exhibition.tsx), JSON; null until one is saved. */
  setup: text("setup"),
  /** When it was last saved, and what by ("a purchase", "a match", "Save now"). */
  savedAt: text("saved_at"),
  savedWhat: text("saved_what"),
  usedAt: text("used_at").notNull(),
  createdAt: text("created_at").notNull(),
}, (t) => [index("exhibition_profiles_user").on(t.userId)]);
export type ExhibitionProfileRow = typeof exhibitionProfilesTable.$inferSelect;
