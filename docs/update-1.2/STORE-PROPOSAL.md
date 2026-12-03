# The Store: one-page proposal (section 27 step 2, with sections 23 and 28c)

Wed 2 Dec 2026. Claude's recommended answer to each of section 23's five questions, built as written unless Rob
changes it. Every number below is in one file, `artifacts/api-server/src/data/store-settings.json`: change a number
there and rebuild, no code.

**The money is cash, in dollars**, the profile's own wallet (never a career's money, as Rob ruled on 23 Nov). One
wallet per profile, so two people on one PC share it.

## 1. Free at the start: two items
**Sunglasses** (any frame colour, every lens tint) and the **Bangle**. One you notice on court, one small. Plus
**$2,000** to spend straight away (Rob's 28c figure), enough for three or four items on day one.

## 2. How the money is earned
- **A one-off Exhibition, when a person plays in it** (Manual). A loss still pays a little (Rob's 28c: a win pays a
  lot more, a loss very little):

| Difficulty | Win | Loss |
|---|---|---|
| Easy | $150 | $20 |
| Medium | $250 | $30 |
| Hard | $400 | $50 |

- **Watching the AI play itself pays nothing.** The match is paid once, when it ends; a match left early pays nothing.
- **The Exhibition competition (step 5)** pays more per match, plus the final. The figures are in the same file now
  and are used when step 5 is built: a round won $400, lost $40 (on Medium; Easy 0.6x, Hard 1.6x); champion $2,500,
  runner-up $750.
- **Cash goes back to $2,000 when a new competition starts** (Rob's 28c: "cash resets to starting balance"); what was
  bought is kept for good. The reset waits for the next competition's start, so the final's prize can still be spent.
- The old ideas of a daily income and money taken for a loss are switched off (0).

## 3. Prices, and how long the whole collection takes

| Item | Price | | Item | Price |
|---|---|---|---|---|
| Sun hat | $900 | | Bead necklace (was Pendant; section 36b) | $500 |
| Chain necklace | $600 | | Charm bracelet | $350 |
| Earrings | $400 | | Ankle chain | $300 |
| Each swimwear print (20) | $350 | | Leg band | $250 |
| Sunglasses, Bangle | free at start | | | |

The whole collection costs **$10,300**; after the $2,000 start, **$8,300 to earn**. That is about **60 Medium
matches** winning half (about 6 hours at 6 minutes a match), **32 Hard matches** winning 60%, or **67 Easy matches**
winning 80%; or two to three competitions. Each new item is a few matches away: the cheapest is one Hard win, the
hat about four Medium wins.

## 4. What is in the collection
- **In:** the hat, the necklaces, bracelets, earrings and leg pieces, and the **20 swimwear prints** (a custom team's
  swimwear).
- **Free, not collected:** the six swimwear cuts and plain colours, every accessory's colour, the **lens tints** (they
  come with the sunglasses), and **his own crowd banner** (typed words, not an item).
- **Not sold:** the shoes (players are barefoot since 22f; the models are kept).
- **An Inventory pill** in the side menu beside the Store (28c) lists what he has bought. The Exhibition set-up
  screen offers only what he owns, with a line pointing to the Store.

## 5. The testing switch
`"everythingOpen": false` in the same file. On, every item is his on the set-up screen and in the Inventory, nothing is
charged, and the title screen says **TEST: EVERYTHING OPEN** across the top. It **never ships on**: the demo and the
Steam package builds stop with an error if it is on.

## Built for this step
Store pill opened; the wallet and prices from the file; the two free items given when a wallet is first opened; the
court reports an Exhibition's result and the game pays it once; the result box shows what it paid; the Inventory pill;
the set-up screen limited to what he owns; the testing switch and the build check. The competition's own payouts and
the reset come with step 5.
