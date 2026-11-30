# 13a: what a boost does in an Auto match (30 Nov 2026)

Rob, 30 Nov: "Let's lose boost on Manual, leave only for Auto, and measure boost. There needs to be a noticeable
difference or there is no point having them." Measured here; nothing retuned (the win rates are off limits).

## What the code changes, and for how long

- **The clock** (Unity `BoostClock.cs`): a press waits for the next serve, then the boost is on for **3 points**;
  after it both boosts rest for **5 points**. One at a time.
- **The odds** (`PointModel.HomeChance`): while a boost is on, the player's pair's chance of winning each point
  goes up by a fixed amount: **Attack +6 points in 100, Defence +5.5**. That is the whole effect on the result.
- **What is seen** (`MatchManager`, Auto only, the point already decided at the serve): under Attack the pair's
  serves fly 15% faster and spikes 40% faster, and a point it loses is more often its own attack hit out; under
  Defence it moves 30% faster, wins more points by a block and plays longer rallies. Rings in the boost's colour
  at the pair's feet.
- **Manual (a played match): none now.** The buttons and the A / D keys are gone in Manual (A and D move the
  player). The clock waits while Manual is played and goes on where it was when Auto takes over. The played
  engine's rating bonus (+8 to power and serve, or defence, speed and block) is gone with them.

## What it does to the next point and the match

Unity's own `BoostClock.cs` and `PointModel.cs`, compiled as they are by `harness/unity-point-model`
(`dotnet run -- boost-effect 40000 30 0.06,0.10,0.15,0.20 <chances>`), **40,000 matches a line** (each match
rate is good to about ±0.5 points). The chances are the game's own for its three usual match-ups
(`pointProbability`, the player's club at home). "Points the boost won" is exact: the point's draw fell inside the
boost's shift, so it was lost without it and won with it. Raw numbers: `boost-effect.json`.

- **The next point:** at today's strength an Attack boost takes an even point from 50.3% to 56.3% (Defence 55.8%).
- **One press** (3 points): **0.18 points won by the boost**, so the player sees a boost win a point about **once in
  every 5 or 6 presses**; the match's chance up **1 to 2 points** (even match 51.8% to 53.7%).
- **Every time it is ready** (about 6 presses, 18 boosted points a match): **1.1 points won by the boost a match**;
  the match **+12 to 13 points** (even 51.8% to 65.0%; 10 weaker 39.6% to 52.5%).

So the effect over a match is real, but **a single press is hard to notice**: five times in six nothing it did
can be seen. By Rob's rule ("enough to see and feel, not enough to decide a match") it is not noticeable per use,
so it is **not retuned**: the strengths below are for Rob to pick from.

| Match | Won with no boost |
|---|---|
| Even match (70 v 70) | 51.8% |
| 10 rating points weaker (65 v 75) | 39.6% |
| 10 rating points stronger (75 v 65) | 64.0% |

| Match | Per-point shift | Way used | Match won | Change | Boosted points a match | Points the boost won a match |
|---|---|---|---|---|---|---|
| Even match (70 v 70) | +6 | once | 53.7% | +2.1 | 3.0 | 0.18 |
| Even match (70 v 70) | +6 | every time ready | 65.0% | +13.4 | 18.4 | 1.10 |
| Even match (70 v 70) | +6 | once a set | 56.5% | +4.9 | 7.5 | 0.45 |
| Even match (70 v 70) | +10 | once | 54.1% | +2.4 | 3.0 | 0.30 |
| Even match (70 v 70) | +10 | every time ready | 73.3% | +21.6 | 18.0 | 1.80 |
| Even match (70 v 70) | +10 | once a set | 59.4% | +7.8 | 7.5 | 0.75 |
| Even match (70 v 70) | +15 | once | 56.2% | +4.0 | 3.0 | 0.45 |
| Even match (70 v 70) | +15 | every time ready | 81.8% | +29.7 | 17.5 | 2.61 |
| Even match (70 v 70) | +15 | once a set | 63.7% | +11.6 | 7.5 | 1.12 |
| Even match (70 v 70) | +20 | once | 57.0% | +5.2 | 3.0 | 0.60 |
| Even match (70 v 70) | +20 | every time ready | 88.8% | +37.1 | 16.8 | 3.37 |
| Even match (70 v 70) | +20 | once a set | 66.9% | +15.2 | 7.4 | 1.48 |
| 10 rating points weaker (65 v 75) | +6 | once | 41.2% | +1.6 | 3.0 | 0.18 |
| 10 rating points weaker (65 v 75) | +6 | every time ready | 52.5% | +12.9 | 18.6 | 1.12 |
| 10 rating points weaker (65 v 75) | +6 | once a set | 44.2% | +4.6 | 7.5 | 0.45 |
| 10 rating points weaker (65 v 75) | +10 | once | 42.1% | +2.7 | 3.0 | 0.30 |
| 10 rating points weaker (65 v 75) | +10 | every time ready | 61.9% | +22.5 | 18.4 | 1.83 |
| 10 rating points weaker (65 v 75) | +10 | once a set | 47.3% | +7.8 | 7.5 | 0.75 |
| 10 rating points weaker (65 v 75) | +15 | once | 43.5% | +3.9 | 3.0 | 0.45 |
| 10 rating points weaker (65 v 75) | +15 | every time ready | 72.2% | +32.5 | 18.1 | 2.71 |
| 10 rating points weaker (65 v 75) | +15 | once a set | 50.9% | +11.3 | 7.5 | 1.12 |
| 10 rating points weaker (65 v 75) | +20 | once | 45.0% | +5.5 | 3.0 | 0.60 |
| 10 rating points weaker (65 v 75) | +20 | every time ready | 81.4% | +41.9 | 17.6 | 3.52 |
| 10 rating points weaker (65 v 75) | +20 | once a set | 55.3% | +15.7 | 7.5 | 1.49 |
| 10 rating points stronger (75 v 65) | +6 | once | 65.7% | +1.7 | 3.0 | 0.18 |
| 10 rating points stronger (75 v 65) | +6 | every time ready | 75.9% | +11.9 | 17.9 | 1.07 |
| 10 rating points stronger (75 v 65) | +6 | once a set | 68.3% | +4.3 | 7.4 | 0.45 |
| 10 rating points stronger (75 v 65) | +10 | once | 66.6% | +2.6 | 3.0 | 0.30 |
| 10 rating points stronger (75 v 65) | +10 | every time ready | 82.6% | +18.5 | 17.4 | 1.73 |
| 10 rating points stronger (75 v 65) | +10 | once a set | 70.7% | +6.6 | 7.4 | 0.73 |
| 10 rating points stronger (75 v 65) | +15 | once | 67.7% | +4.0 | 3.0 | 0.45 |
| 10 rating points stronger (75 v 65) | +15 | every time ready | 89.0% | +25.2 | 16.8 | 2.51 |
| 10 rating points stronger (75 v 65) | +15 | once a set | 74.5% | +10.7 | 7.3 | 1.09 |
| 10 rating points stronger (75 v 65) | +20 | once | 68.9% | +4.7 | 3.0 | 0.59 |
| 10 rating points stronger (75 v 65) | +20 | every time ready | 93.6% | +29.5 | 16.0 | 3.21 |
| 10 rating points stronger (75 v 65) | +20 | once a set | 77.7% | +13.5 | 7.3 | 1.45 |

## Three strengths for Rob to pick from (nothing changed)

| | Per point | How often | One press: points it wins | Even match, used as allowed | 10 weaker, used as allowed |
|---|---|---|---|---|---|
| **A. As now** | +6 (+5.5 Defence) | 3 on, 5 off | 0.18 (1 press in 5 or 6) | 51.8% to 65.0% | 39.6% to 52.5% |
| **B. Stronger, rationed** | +15 | once a set (3 points) | 0.45 (about 1 press in 2) | 51.8% to 63.7% | 39.5% to 50.9% |
| **C. Stronger, as often** | +10 | 3 on, 5 off | 0.30 (about 1 press in 3) | 52.1% to 73.3% | 39.6% to 61.9% |

- **B** is my suggestion for "a little control": each press visibly wins a point about every other time, and the
  rationing keeps the whole match's gain where it is now (+12 points for an even match). Changing it means
  BoostClock's shift (0.15) and a once-a-set rule in place of the 5-point rest.
- **C** makes each press easier to see but decides more matches (+21 points for an even match).

## Seeing it work (built, in Auto)

- **When a boost is pressed:** "ATTACK BOOST" (or "DEFENCE BOOST") in the action-word banner under the score, in
  the boost's colour, and a line in the commentary box: "Attack boost on for the next 3 points".
- **When the boost wins a point** (exactly as above: it would have been lost without it): "BOOST POINT" in the
  banner and "The attack boost won that point" in the commentary box; `[Boost]` in the log.
- **When it ends:** "Attack boost over: 2 of 3 points won, 1 by the boost" in the commentary box.
- The rings at the pair's feet, as before.
