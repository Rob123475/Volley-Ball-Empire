/**
 * 1.2 section 31 (Rob, 3 Dec): what ships as 1.2 is the new court, the Store and two players on one PC.
 *
 * - Online with a mate (section 27 step 3) waits for 1.3 (31b, 31d). Its code stays, switched off: no button, no page.
 * - The round robin competition (28c) goes with 1.3 as well on the checker's reading (31d), for Rob to correct; it is
 *   built and passes its tests, and is switched off the same way until he says.
 *
 * Both are build-time switches (Vite folds them, so a 1.2 build leaves the pages out). A test build turns one on with
 * VITE_VBE_ONLINE=1 or VITE_VBE_COMPETITION=1 in the environment of the build.
 */
export const ONLINE_ON = import.meta.env.VITE_VBE_ONLINE === "1";
export const COMPETITION_ON = import.meta.env.VITE_VBE_COMPETITION === "1";
