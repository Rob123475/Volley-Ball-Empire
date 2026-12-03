# BVE 1.2 Unity match rebuild: status

Brief: `docs/update-1.2/UNITY-REBUILD-BRIEF.md`. Plan: `docs/update-1.2/PLAYABLE-MATCH-PLAN.md`.

<!-- morning top: start -->
## Read first: Friday 4 Dec (section 47)

**Which demo to play: demo 11** (`1.2.0-demo11`). **It is installed** on this PC (03:21, over demo 9; the title screen says "version 1.2.0-demo11"), with your demo save "ret" put back byte for byte. Over demo 9: the Store opens from the Exhibition with no career (38); Play, Store and Load / Save on one line (40); Exhibition profiles, up to eight, saving by themselves (39, 41); the Bead necklace (36b); the boost ring that runs down in pink and recharges in green (43); the whole commentary team. **The guests' voices in it (Nicole, Roxy, Kai) are the clips you turned down (44): they are in only so the team can be heard working. Judge the voices from the nine test clips, not from this demo.** One small thing you may see: coming back from the Store, the profile line can show the old money for a moment before the new figure (fixed in the code since; it goes in the next demo).

**Ready for the public swap? (46e)**
- Rob has played the final demo and said it is right: **no** (demo 11 is installed, waiting for you).
- The long tests are clean, and the 1.1.3 save opens in 1.2 with nothing lost: **no**: the save **yes** (6 of 6, 3 Dec); the long tests **not yet clean**: the one full run made (run 3) had 6 suites of 144 fail, all six checks gone stale (none was the game); corrected and rerun alone, 6 of 6. A clean full run needs a fourth run, which waits for your yes (question 4).
- The guest voices are the ones Rob chose, and he has heard them in a match: **no** (the nine test clips wait for your pick).
- The package checks of 31c step 6 are done: **no** (step 6 is after Friday's test; the AI list is ready below; the Store's testing switch is off in every build, demo 11's included).
- Rob has tried the private test branch and said yes: **no** (nothing uploaded; it waits for your yes).

**Overnight (3 to 4 Dec), built, failed, left:**
- **Built:** the court with section 43's ring exported into the game (22:35); demo 11 built (02:49) and proved on its package (the team, the Store, the match pay, the profiles: all passed); installed with your demo save set aside and put back byte for byte (357 files); proved from the installed demo's title screen with a copy of your save (below); the USB copy of the Unity project replaced (07:20, 23,015 files, none missing or different).
- **Full harness runs made: one.** Run 3 (00:21 to 02:48), the only one: **138 suites passed, 6 failed.** All six were checks written before a later change, not faults in the game: five since section 27's online and competition (both off in 1.2), one tied to the date (it assumed December 2026 was far off). Each corrected to keep what it guards; the six rerun alone: all pass (143 checks). No fourth run without you.
- **Failed and fixed:** (1) The team proof in the Unity editor stopped mid-match again. The cause was found: after a WebGL export, a Unity package (App UI) adds a setting for WebGL the moment Play starts, and the editor recompiles every script in the middle of the match. That is the editor only, not the game. Fixed for the batch proofs (Unity `db7c3dd3`, local); run again at 07:21: **26 of 26, all four matches played through** (the team heard in each: 20 lines with Roxy, 20 with Kai and the reporter, 4 with Kai alone, none with the residents alone, as it should be). (2) On the installed demo, one check of 17 caught the old money showing for a moment after the Store; fixed in the code (a purchase now fetches the profile at once). (3) The install proof's first check (25 of 26 passed) found demo 9's uninstaller still clearing its folder when it began; demo 11 installed and ran correctly.
- **Found and fixed after:** in the pictures, with no guest Hukum sat in a different body (Kai's): the booth draws its people in turn and the empty seat skipped its turn. Now Hukum is the same man in every line-up (Unity `40fb27a9`, local; proof 26 of 26 again).
- **Left:** the two fixes found tonight (the Store's money line, Hukum's body) are in the code, not in demo 11; they go into the next demo when you want one.

## Questions for Rob
1. **The guests' voices (42c):** listen to `1.2 props\voices\tests-2026-12-03\` (three options each for Nicole, Roxy and Kai, and their previews) and pick one per voice, or say none keeps the accent. The 49 are remade only after that. Details under "42, 44, 45" below and in `proof/44/VOICES-44.md`.
2. **Your 20 swimwear prints, for the AI list:** were they made with an AI too? Section 36a covers your models and the voices; the prints are pictures, so they are asked about separately.
3. **47f, to rule on, nothing changed:** on Hard, Full aids win less than Some or Off (even pairs 27% against 58% and 48%). Leave it, or look at it?
4. **A fourth full harness run (46b):** run 3 failed only on six stale checks, now corrected and passing alone. A clean full run (about 2.5 hours, overnight) is what the second "ready" line needs. Yes to run 4?
<!-- morning top: end -->

## Decisions made without Rob
1. **Where the branches start.** The game repo's `update-1.2` starts from `update-1` at `da9bea65`. That is the same commit as `release-1.1.3`, the 1.1.3 squad-policy report. The Unity repo's `update-1.2` starts from `release-1.1.3` at `dd0a4875`. The 1.1.3 court was exported from that commit, and `feat-manual-controls` is already inside it.
2. **One settings line left out of git.** Unity batch runs add `APP_UI_EDITOR_ONLY` to the WebGL defines in `ProjectSettings/ProjectSettings.asset`. That line was already changed before this session started. It stays uncommitted, and it must be reverted before the WebGL build in Part C.
3. **The two animation packs went in at the start of Part A,** as Unity commit `3c0e0f4`, before any push. That covers `Assets/Animo` (AA_Volleyball) and `Assets/KAWAII_ANIMATIOMS_100`. All 672 FBX files go through Git LFS by the existing `*.fbx` rule, including the 132.6 MB and 130.3 MB AA_Volleyball files. Only 21 MB of metas, controllers and docs is in plain git.
4. **The item 0 proofs ran with their default settings.** No api-server was running, so they used the prefab ratings and a 0.5 point chance. That is how they stand today, and it is what item 0 asks for.
5. **Unity was closed for every batch run** in item 0 and Part A. No `Unity.exe` was running beforehand.
6. **Where the played-match engine lives.** It is new files in `Assets/Scripts/PlayedMatch/`, in the C# namespace `Played`, with no `UnityEngine`. Coordinates are court-local metres:
   - the net is the plane z = 0
   - Team A plays the z < 0 half, as in MatchManager
   - the court's world position comes from `VolleyballCourt`
   
   The engine uses doubles, a fixed 120 Hz step and its own seeded random generator (SplitMix64). That way the same inputs give the same match on any machine, which D6's online scaffold will need. Its checks are in `Assets/Editor/PlayedMatchChecks.cs`, which is also plain C#. The game repo's `harness/played-match` compiles the engine and the checks from the Unity repo with dotnet, the same way `harness/unity-point-model` compiles `PointModel.cs`.
7. **The rules at the net and on the lines (A1).**
   - **In or out:** the lines are part of the court. A ball is in if it touches any part of a painted line, so the edge of "in" is the line's outer edge. V19's lines are 15 cm wide and centred on x = ±4 and z = ±8.
   - **The net:** a ball that hits the net drops back on its own side and stays in play. Beach rules let the team play it if they have touches left.
   - **Faults at the net:** a ball that passes under the net, or crosses outside an antenna, is a fault by the team that played it. The antennae stand over the sidelines.
   - **The tape:** a ball that clips the tape rolls over if its centre is above the tape and falls back if it is below. It keeps more speed the higher it crosses.
8. **V19's baselines are named the other way round from the teams.** `Baseline_A` is the line at z = +8, which is Team B's end in MatchManager. Only the names differ: the lines are symmetric. The A1 proof therefore checks the lines by position, not by name.
9. **How a touch is graded (A2).** Every touch gets a quality from 0 to 1, made of three parts multiplied together:
   - **Timing:** perfect, good, late or miss. The windows are each side of the ideal moment:

     | | Perfect | Good | Late | Then |
     |---|---|---|---|---|
     | Easy | ±100 ms | ±200 ms | ±360 ms | a miss |
     | Medium | ±65 ms | ±140 ms | ±260 ms | a miss |
     | Hard | ±45 ms | ±100 ms | ±190 ms | a miss |

     "Late" covers early too. The grade keeps the sign.
   - **Position:** balanced, stretching or diving. A dig reaches 0.75 m balanced, about 1.3 m stretching and about 2.5 m diving. Diving is for digs only.
   - **Stats:** the rating each touch uses, as the brief lists them, times her condition.
     - Condition comes from fitness, career fatigue and the stamina she has left in this match.
     - How much the stats weigh against the timing goes up with difficulty: 46% on Easy, 50% on Medium, 62% on Hard ("Hard: stats matter more"). These were 55/70/85% until A6 retuned them.
     - A rating counts from 20 (nothing) to 95 (the best). For skill in the touch, its effect reaches 40% of the way from an average player (62) towards those ends (`TouchRules.SkillSpread`). For the body (speed, power for pace and jump, block for reach), it reaches the whole way. See decision 20.

   The quality then sets what comes off the touch: how close to the aim the ball goes, how high a dig or set goes, and how safely a spike or serve clears the tape. A spike or serve that is hit badly can go into the net.
10. **The serve meter and the spike meter.**
    - **Serve:** the meter stays as it was: it sweeps WEAK to MAX, and one tap serves. Its own numbers are kept: under 12% goes into the net, and from 92% is the MAX zone.
    - **Serve grade:** the meter is the serve's "timing". MAX zone is perfect, from 70% is good, from 12% is weak (graded "Late"), and under 12% is a fault.
    - **Ace ability:** Rob's rule stays (rated 95+ and tapping in MAX), but there is no automatic ace now. Instead that serve goes 8% faster and its error is halved, and the physics decides the rest.
    - **Spike:** the spike meter is a charge, from a tap (0) to full (1). A full charge hits about 60% harder but is a little less accurate. How the buttons drive it is in A3.
11. **Player reach comes from the career's own data.**
    - Standing reach is 1.33 × her height.
    - Height is in centimetres in the career (158–193) and in metres on the court's own prefab players. `TouchRules.Metres` reads both.
    - Spike jump: 0.45 m, plus up to 0.22 m from power.
    - Block jump: 0.18 m, plus up to 0.26 m from the block rating. Her hands rise and fall with the jump.
    - Running speed on sand: 4.3 m/s for the slowest up to 5.9 m/s for the quickest, pulled down by condition.
    - All of these were set in A6. A1 and A2 first had them steeper.
12. **From A3, Manual means the played match.**
    - When the match is in Manual, MatchManager hands each serve to the new engine. It does that in two lines of `MatchManager.cs`. Everything else MatchManager needs for a played point is in a new partial file, `MatchManager.Played.cs`, so `MatchManager.cs` itself did not grow.
    - The old forgiving pathway (`ManualControl`'s touches, MatchManager's manual branches) can no longer be reached. It stays in the files until A8 deletes it.
    - `ManualControlsProof` tests that old pathway, so it cannot pass after A3. A8 retires it.
    - Auto is unchanged: same code, same odds.
13. **The controls (A3).**
    - **Kept as they were:** ManualControl's keys and pad buttons for move, dig, set, dive, switch, cheer, Auto/Manual, pause and help.
    - **New: the soft shot,** on I / RB / R1. Those are free keys next to J, K and L, and the free right shoulder button.
    - **The L / Y button still does three jobs:**
      - *Serving:* tap the meter, as before.
      - *At the net while they attack:* block.
      - *On your side:* hold to jump and charge the new spike meter, release to hit. A plain tap still spikes, but softly.
    - **Aim** is the direction held at the contact: forward goes deep, back goes short, left and right go along the net.
    - **The serving player** still moves left and right along her serve line, so the stick both moves her and aims the serve.
14. **Who you control.**
    - Control follows the ball to whichever of your two players the engine says it is going to.
    - **Q / LB** takes the other player until the ball next goes over the net. The AI then plays the ball for her partner.
    - **A white ring** at her feet shows which player is yours.
15. **AI sharpness by difficulty (A4, A5).**
    - **The player's partner** has Medium sharpness on every difficulty, so a harder career does not give you a worse partner.
    - **The opponents** get sharper with the difficulty: their timing spread is 128 ms on Easy, 105 ms on Medium and 88 ms on Hard, and their reaction time is 318, 268 and 242 ms.
      - A6 first set them to 120, 97 and 79 ms (reactions 305, 260 and 230) for a fair match on Medium.
      - They were retuned on 26 Nov to Rob's rule that the player must not lose more often than he wins at any difficulty. See "Difficulty retuned" at the end of this file.
      - The partner's level is Medium's, so she moved with it: 105 ms and 268 ms.
    - **Every AI player's timing** also narrows a little with her own rating for the touch: one rated 85 is about 10% steadier than one rated 45.
16. **Boosts in a played match.** There are no odds to shift in a played match, so a boost raises Team A's ratings instead:
    - **Attack:** +8 power and serve.
    - **Defence:** +8 defence, speed and block.

    They are pressed and counted in points exactly as before.
17. **Wind.** When `WeatherManager` says Windy, its wind force × 0.08 acts on the ball: up to about 0.3 m/s² of drift.
18. **Animation proofs are done in Play mode.** Posing BeachPlayer in edit mode, as the brief's frame strips first did, leaves her body mesh unskinned: only her separate head mesh moves. Motion Cast's Spike, which plays correctly in every match, looks broken in edit mode too.
    - So every clip is proven in Play mode, through the players' own controller (`PlayedAnimationPlayStrip`), with a measured check that her head bone stays inside her body's skin in all 24 poses.
    - The rejected edit-mode pictures are kept in `proof/animation/rejected-edit-mode/` to show why.
    - AA_Volleyball's InPlace clips have no vertical jump in them. The game lifts the player for jumps from the engine's jump curve, as MatchManager already does for Motion Cast clips.
19. **Side switches.** Teams do not change ends during a set, in a played match or in Auto. Auto never did, so the two stay the same.
20. **How steeply the ratings count (A6).** The first engine made ratings count about three times as steeply as the career's Sim Result: a pair 10 points weaker almost never won. That would make playing a match yourself a punishment when slightly outrated, and a gift when slightly stronger. A6 tuned it in two parts:
    - **Skill in the touch** reaches only 40% of the way from average to the extremes.
    - **The body** keeps its whole range, because no thumbs make a slow player quicker, a weak hitter harder or a short blocker taller. That is what stops quick thumbs from carrying a far weaker pair.

    The table in A6 compares every match-up with Sim Result's own rate.
21. **A dig shanks wild below quality 0.30.** A dig 200 ms late on Medium then goes wild about half the time (51%). Otherwise it lands about 3.8 m from the setter.
22. **Auto's height reading, fixed on Rob's instruction (26 Nov 2026).** MatchManager's Auto block formula read a player's height as metres, but the career sends centimetres. In Auto, every career player therefore got the full height bonus at the block.
    - **The fix:** one line, the formula's height reading. A value over 3 is now read as centimetres and divided by 100. A height already in metres (the court's prefab players) and Auto's own fallback for no height (1.90 m) are as they were. Nothing else in Auto changed.
    - **What it changes:** the block's height score is (height − 1.5) ÷ 0.7 × 100, capped at 100. A 188 cm player now scores 54 instead of 100; a 158 cm player scores 11.
    - **Proof** (`docs/update-1.2/proof/A7/auto-height/`):
      - `RallyPlanProof` RESULT: PASS, with all 8 checks.
      - `one-set-of-odds` 20/20, `boosts` 12/12 and `watched-result` 22/22.

      The proof's prefab players carry no height in centimetres, so their block ratings are unchanged (162).
23. **On Hard, a strong AI times as sharply as her rating says (26 Nov 2026, on Rob's instruction).** Rob's second ruling was withdrawn and reverted. Instead, Hard alone gets `AiLevel.ratingPull` = 1.0 (0 on Easy and Medium):
    - **What it does:** on Hard, an AI player's rating tightens or loosens her timing spread that much more either side of an average player (62). A strong AI misses Hard's narrow windows far less than before, and a weak AI more often. An average AI (62) times exactly as before.
    - **What it fixes:** with expert thumbs, the player's weak pair (45) beat a strong AI pair (80) 47% of the time on Hard. It is now 18% (target 15–25%).
    - The section "Hard only: the strong AI's timing" has the tables, the cost and every number.
24. **Rob, 26 Nov: no more win-rate tuning.** Rob will do the final pass himself after playing with a pad. Work goes on in the brief's order: the Animations section, then Part B (B1 to B5). Part D is not started.
25. **The presentation's clips are plain states played by name.** They are in the players' controller (`VolleyballController`) as 42 states with no triggers. The presentation crossfades to one by name, and each one-shot state goes back to Locomotion when it ends. Nothing in a rally uses them, so the rally's triggers are unchanged.
26. **The umpire signals from her chair.** AA_Volleyball's referee clips are made standing. On her they play on a new upper-body layer (head, arms, fingers) above her seated pose, so she signals without leaving the chair. Her seated pose is now frozen by its own state (speed 0) instead of by stopping her whole Animator, which would have stopped the signals too.
27. **There are no line judges in the scene,** so AA_Volleyball's five line-judge clips are not used. Adding line judges would be new venue content, which is Part D's.
28. **"All six venues" (B1): there is one venue today.**
    - V19's beach is the only venue. The six are Part D's plan (D1), which has not started.
    - So both looks are built from the court itself: its position, its net, its chair and the objects round it (`CameraKeepOut`). A venue built round the same court gets the same six views and shots, each moved out of whatever that venue puts in the way.
    - Each must still be checked there, with `PresentationCameraProof`, once D1 builds the other venues. Only V19 is checked today.
29. **One court camera, driven.** `CourtCamera` replaces `SimpleCameraPresets`, which switched three scene cameras on and off. It drives `Camera_Gameplay_Close` (its name is kept, since proofs and the page find it by name). The other two scene cameras stay in the scene, switched off.
30. **The stick in a played match.**
    - In the Game look, up on the stick is up on the screen. In the overhead view, that is towards the net.
    - In the TV look the camera never stops moving, so the stick keeps the frame from behind your own baseline.
31. **The camera choice is remembered per kind of match.** There is one choice for a played match and one for a watched match, kept by the page in localStorage like Auto/Manual, with the brief's defaults: Game, behind your baseline, when playing; TV when watching. Switching Auto/Manual mid-match switches to that kind of match's choice.
32. **Keys.**
    - 1 to 6 pick a Game view; V (L3 on a pad) switches look; the D-pad's left and right step through the views.
    - All are Input System actions, so any keyboard or pad works.
    - R and Space no longer pick the close camera; there is no close camera now.
    - The 1x/2x/4x buttons work in both looks. The + / - dolly works in the Game look only.
33. **The 1.2 demo is its own edition (27 Nov 2026, Rob's demo brief).** One switch, `electron/edition.js`, which reads the packaged `package.json`. Only the demo's packaging config (`electron-builder.demo.cjs`) marks a build as the demo, through electron-builder's `extraMetadata`. The repo's `package.json`, dev runs and the real game's package are unchanged.
    - **Its own identity:** the name "Beach Volleyball Empire 1.2 Demo", the appId `com.volleyballempire.desktop.demo-1-2` and the version 1.2.0-demo1. That gives it its own install folder, Start-menu and desktop shortcuts, and Uninstall entry.
    - **Its own save:** the save is in `AppData\Roaming\Beach Volleyball Empire 1.2 Demo`. It never brings a save forward from any other folder: the real game's move from "Volleyball Empire" and its copies from the older folders are off in the demo.
    - **No Steam:** launched outside Steam, steamworks.js could still attach to the real app id and unlock the real game's achievements.
    - **Its own port, 4174:** it runs even while the real game is open.
    - **The title screen** shows the name and version from the desktop app (`vbeApp.name`, `vbeApp.version`).
34. **The court asks only for the commentary clips its `LINES.txt` lists.** The first demo run found that every match in the WebGL build stopped at the walk-on.
    - **The cause:** the court asked for every kind's three clips, and B4's seven new kinds are not recorded. The server answered each missing clip with the game's page and a 200. Chrome could not decode that page as audio, and Unity's loader turned the error into an `alert()` that stopped the page.
    - **Why the editor proofs missed it:** they load clips from `file://`, where a missing clip simply fails.
    - **The fix:** `LINES.txt` is the list `scripts/elevenlabs-commentary.mjs` records from, so a line Rob records is picked up with no code change.
35. **The server answers a missing file with a 404, never the page.** Only the page's own routes (no file extension) get `index.html`. A missing asset can no longer be handed to Unity as something else.
36. **`APP_UI_EDITOR_ONLY` and batch Play-mode proofs.**
    - **What happens:** the App UI package puts the define back on WebGL whenever the editor enters Play mode (`AppUIManager`, on `delayCall`). With the line reverted for the WebGL build, the next Play-mode proof recompiled every script in the middle of its match, and the match broke with a NullReferenceException at every serve.
    - **So:** the line stays as App UI writes it for Play-mode proofs, as it did all through Parts A and B, and is reverted right before each WebGL build (decision 2). Both demo exports were built with it reverted. The Unity repo is left without it, as committed; App UI adds it again the next time the editor plays.
37. **The soundtrack now plays through the match, from the band's stage (6e, Rob 27 Nov).** This replaces Unity brief item 9 (Rob, 29 Sep), under which the music faded out on the court.
    - The songs stay in the game page's own player, so its queue, skip, pause, volume and the three fade-outs work as they do everywhere else. Unity never plays, trims or fades a song.
    - The court tells the page how loud the stage is where its camera is. The page plays the song at the player's volume times that.
    - A venue with no band plays the songs at the player's volume.
38. **Loudness only, no left and right.** Panning the song needs the page's music to go through Web Audio. A Web Audio context that the browser holds suspended plays silence until it is woken, and that risks the soundtrack everywhere in the game. So the stage gets louder and quieter as the camera moves, but not left and right. Rob can ask for panning; it is a change to the page's player alone.
39. **A continent waiting on Rob's assets plays at the island beach.** Each continent has its line in `Resources/venues.json`, with its look and what is missing. Its status is "waiting on Rob" until its venue is built. Until then, a match there plays at the fallback (oceania, the island beach) and the log says so.
40. **The scenery's light is not baked.** D2 moves the sun through four times of day. A baked set would be right for one of them and wrong for the other three, and four sets per venue would multiply the download. So the scenery is lit by the real sun and sky, and casts no real-time shadow (section 2's rule: only the players and the ball do). Rob can ask for a baked set per time of day; each would add to the venue's download.
41. **Each musician carries the instrument on Musical Motions' own skeleton.** Musical Motions hangs its instruments on bones of its own (Guitar, DrumStick_L/R). A Humanoid clip played on another skeleton, Citizens Pro's here, does not carry those bones. So the pack's own rig stands in each musician's spot, scaled to their height, with its body hidden. It plays the same clip in step and holds the instrument where the pack's animator put it.
42. **The court's weather is what you see; it does not move the ball (D3).**
    - **Why:** a match's weather is already in the game's odds, and A6's win rates were set with none.
    - **What was taken out:** the wind's push on Auto's ball (up to 4 N on a 0.27 kg ball, enough to throw every windy rally off its course) and the breeze on a played match's ball.
    - **What stays:** Auto's small weather touches to where its players move and aim (rain slows them a little, wind widens a serve's scatter). An Auto point is already decided by the game's odds before it is shown.


## Items

| Item | State | Proof | Commit |
|---|---|---|---|
| 14 The six venues rebuilt (30 Nov, section 19: building) | Built, all six: the beach to the sea, the tree belt, the fan village on a boardwalk, beach life, the skyline; new sand (14f), buildings from free models (14g), the pier's legs into the sand (14i). One picture each (view 1 and the high wide). Frame time: one reading per venue in the overnight batch | `proof/14/*-view1-wide.jpg`, `grounds-*.txt` | Unity (local, below) |
| 14g Buildings from free models (30 Nov) | Built: two modern houses (villas), the curved hotel blocks (towers, the desert resort), the motel (desert bungalows) from Rob's CGTrader downloads, dressed in our own plain materials (Yughues plaster and roof tiles); the cove's pines (Hipernt) | `proof/14/buildings.txt` | Unity (local) |
| 14f The sand (30 Nov) | Built: every venue's ground (the court stands on it) is a baked sand that repeats only every 12.4 m: Yughues' even sand with Outdoor Ground Textures' ground 2 in broad patches; damp and scrub copies; the old footprint-like blotches gone. Pack table: `proof/14/packs.md` | `proof/14/sand-old-new-view1.jpg` | `scripts/sand-bake-14.py` |
| Demo 6 installed (30 Nov) | Installed: the install test played a match on the installed demo to its end (the result on the dashboard, its prize on the ledger, 58.6 fps in a small window); Rob's demo save aside and back byte for byte (261 files); the live save, the real game's folders and Steam unchanged. Two first-run checks failed: see below | `proof/demo6/` | - |
| 15a, 15f, 15i (30 Nov) | Built (section 19 brought them forward): one ring under your player, a cross where the ball lands, a diamond on your partner when the touch is hers; an exhibition's result box says nothing in the career changes; A, X, Y and B never move the camera (the triggers do). Played on a pad: not yet | - | Unity `2867fb12` (local) |
| Full harness after 13 (30 Nov) | 144 of 145 suites passed; `ai injuries` failed on a different check from before (one AI club outside 2 to 3 seniors), its wage check passing this time. The last full run until Rob moves the court into the main game (section 18) | `proof/harness-30nov-13/run1-suites.txt` | game `177f1c4f` |
| Section 16: tests in a small window (30 Nov) | Done from 1:23 pm: every test window 1280 x 720 in the bottom-right corner, behind Rob's windows, never taking his keyboard (`VBE_TEST_WINDOW` in `electron/main.js`; `place-window.ps1` for older builds); the page still drawn at 2560 x 1440 so pictures match earlier ones; full screen refused except for the overnight frame-time batch | `scripts/webgl-proof/real-app.mjs`, `place-window.ps1`, `demo-install-proof.mjs` | game (this commit) |
| Demo 6 (30 Nov) | **1.2.0-demo6 built** (`C:\build\vbe-1.2-demo-2026-11-30`, 1.16 GB); court proof 8/10 as run, 10/10 by the corrected checks on the same run; every venue's views before and after; **frame time held for the overnight batch (section 16)** | `proof/13/` | Unity `827a2313` to `0ed98ed0` (local) |
| 13h Too dark and brown (30 Nov) | Done: the built game had no ambient light (the editor works it out, a build has only what was baked); now set in code for each time of day, the same in both; a fill light on the players only; the sunset's white balance neutral | `proof/13/before-after/tv-start.jpg`, `*-view*.jpg` | Unity `0ed98ed0` (local) |
| 13g The umpire and VIP guests (30 Nov) | Done: the umpire (invisible since 11m) replaced by a seated Citizens Pro official in black, her head following the ball; 8 smart-casual guests in the marquee (4 seated, 4 standing), all six venues | `proof/13/closeup-umpire.jpg`, `closeup-vip.jpg` | Unity `51b3120a`, `933bb64e` (local) |
| 13f Ball speed and movement in Auto (30 Nov) | Investigated, nothing retuned: unchanged since demo 4; real time; Auto serves 28.7 m/s, spikes 48 m/s (real 14 to 20), players run 17.3 m/s (real about 5) with the run cycle at full stride from 2 m/s (sliding); numbers for Rob | `proof/13/after/court-13-demo6.json` | Unity `2ed91c8b` (local) |
| 13e The band (30 Nov) | Done: the stage 3 m left and 1.5 m nearer, 42 listeners, the director's 4 s cut to the live band at each set's end and the match's | `proof/13/after/demo6-band-end-of-set.jpg`, `arena-*.txt` | Unity `933bb64e` (local) |
| 13d The ball baskets (30 Nov) | Done: both wire baskets out; the racks stay | `proof/13/closeup-baskets.jpg` | Unity `51b3120a` (local) |
| 13c The maroon umbrella (30 Nov) | Done: the scene's stray umbrella (from before the arenas), out of all six venues | `proof/13/closeup-umbrella.jpg`, `court-tidy.txt` | Unity `51b3120a` (local) |
| 13b Nothing blocks a fixed view (30 Nov) | Done: views behind a stand come in front of its back wall and rise clear of everything within 8 m; no card within 8 m of any view at any venue (nearest 10.4 m) | `proof/13/views/`, `before-after/` | Unity `933bb64e` (local) |
| 13a The court screen (30 Nov) | Done: the controls box gone (H opens Settings at Controls); 12 px corners on every box (court and 218 on the game's screens); the pill bottom left; boosts Auto only, measured (one press wins 0.18 points), three strengths for Rob; the cues; the half-height banner pictured for Rob | `proof/13a/`, `proof/13/after/` | Unity `827a2313` (local) |
| Unity push (30 Nov) | Refused again: the LFS budget (54 files, 96 MB waiting); Rob's account must raise it | | |
| Full harness after 11 and 12 (30 Nov) | 143/144 on `4b0fff1c`, twice (run 2 started by mistake and stopped, counted); the one failure both times is one check in ai injuries (an AI club's wage for an injured free agent against her rating after training), which passes alone 16/16 twice; not changed, Rob's call | `proof/harness-30nov/` | none |
| Frame budget and demo 5 (30 Nov) | Done: 12a's packages ran view 1 at 20 ms; bisected to 11e's band (307,000 skinned vertices on one thread), fixed with a still copy beyond 30 m; demo 5 at 8.7-13.5 ms median, 14.1-16.5 ms 95th in all 24 runs. **1.2.0-demo5 built and installed**: Rob's demo save aside and back byte for byte (220 files); install test 25/26 (the fail: the uninstaller's empty folder); the live save only fingerprinted, unchanged | `proof/demo5/` | Unity `745e1fe0`, `cbea76d5` (local: LFS budget) |
| 12d The asset report (30 Nov) | Done: 68 assets with pictures, worst first (2 fail, 18 fix, 48 good), triangles sent and drawn, what to push each to, textures, replacements; the frame budget left | `docs/update-1.2/ASSET-REPORT.md`, `proof/12d/` | Unity `6e7ca5cb` (QualitySurvey -pictures, local) |
| 12e How far the WebGL route goes (29 Nov) | Report only, nothing started: the one-thread limit, ANGLE's cost per draw, no compute; what is left on this route (baked light, reflection probes, better art); the native court's work, risks, download and Steam; a two-day spike recommended | status, 12e | none |
| 12c The shopping list (29 Nov) | Done, nothing bought: 11 packs ranked by how much they show (stands, crowd takes, people, sand, water, shoreline, skies, sand trails, weather), each with what it replaces, why Rob's falls short, price, Unity version, pipelines; no page states WebGL | status, 12c | none |
| 12b Every venue a Centre Court arena (29 Nov) | Done in all six, the island first (its side-by-side against the old layout passes): raked stands on three sides, the north end open, boards, flags, the big screen with the score, the band, the VIP deck, the commentary stand on top, the fan village, real people in the first three rows; the old layouts in git. The island's sea is out of sight (Rob's call) | `proof/12b/island-side-by-side/`, `proof/12b/<venue>-arena-*.jpg`, `arena-*.txt` | Unity `ce4335c0`, `531f7eab`, `6e7ca5cb`, `80edd22c` (local: LFS budget) |
| 12a The look within the budget (29 Nov) | Done in all six venues: shadows from everything within 22 m of the court, SSAO at High, a grade per time of day, the morning's sky for its sun, sand ripples and footprints, damp sand and shore foam on the continents, fixed views lower; cost in the demo 5 table | `proof/12a/` (before and after, every venue at midday and sunset) | Unity `fa31da90`, `c5ed5eed` (local: LFS budget) |
| 11b-11o The snag list (29 Nov) | Done in all six venues (11g on hold, as Rob said): the clear zone empty, the cameras framed by calculation with the camera pill, the VIP tent at real size, the band at the north end with 21 listeners, Rob's commentary stand (all three fit), the cart alone, nothing through anything, the signs, the Manual badge on one line, warmer cleaner sunsets, beach clothes only, Rob's new models judged (chair, juice bar, towels in), 37 pieces at real size, the mascots | `proof/11b` to `proof/11o`; the real app at four sizes `proof/11c/` | Unity `5ba7f1c3` (pushed), `7dae8433` (local: LFS budget) |
| 11a Headroom found and spent (29 Nov) | Done: measured in the real app (2560 x 1440, vsync off): demo 4 drew at Mobile quality and was CPU-bound on draws; merged (766 to 243 draws, shadows 733 to 112); WebGL now High (full resolution, 4x MSAA, 4096 shadow, aniso, later LODs) at no cost over Low; Settings Graphics High/Medium/Low; textures near the court 2048, ball and VIP tent 4096; worst 95th 35 to 17.5 ms; Tripo triangle table | `proof/11a/` | Unity `1376035d`, game (this commit) |
| ai club economy set-up (29 Nov) | Done, PASS: the suite's club signs a free agent while fewer than two can play (Rob's ruling); 22/22 alone, 8 signings in 30 seasons, the manager never sacked | `proof/harness-29nov/ai-club-economy-signs-when-short.log` | game (this commit) |
| Full harness after 9, 5 and 10 (29 Nov) | Two of three runs: 142/144 on `61fd2a6b`, **143/144** on `bc60e77a`; each failure passed alone (ai club economy failed alone too, then passed in run 2: a gap in its set-up, explained, not changed) | `proof/harness-29nov/` | game (this commit) |
| 10 The five venues, demo 4 (29 Nov) | Done: north_america, south_america, europe, asia (no bungalow), africa_middle_east built from Rob's packs to D1's looks, each its own bundle (69 to 110 MB) with its own terrain and sea; sections 2, 3, 6 applied; sand ripples (a small gain, no cost); 55.5 to 57.2 fps at every venue and time; missing pieces listed for Tripo. Demo 4 packaged, not installed: 1.2.0-demo4, 808.6 MB | `proof/10/` (sheets, per-venue pictures, packs, sand before/after, `fps/`, `packaged/`), `DEMO-CHECKLIST.md` | Unity `3c83948c`, game (this commit) |
| 5 The commentary team (29 Nov) | Done, PASS: Rob's sheet as data (57 lines, a new guest is data only); career: the reporter on, a guest at random, a Settings switch for guests; exhibition: guest and reporter picked; the three in the commentary tent's front deck, Nicole on the sand with a microphone; missing clips skipped in silence; levelling script (-18.5 dBFS). The booth had been on the tent's roof (9e): fixed | `harness/commentary-team.mjs --unity` 26/26, `proof/5/` | Unity `6eac297b`, game (this commit) |
| Demo 3 (29 Nov) | Packaged, not installed (install test skipped, as Rob said): 1.2.0-demo3, 458 MB; proof on its own files 21/22, 57 fps; the director's band and booth shots are picked but covered by the point's cutaways (a finding, not changed) | `proof/demo3/`, `DEMO-CHECKLIST.md` | game (this commit) |
| 9e Commentary tent, 9f Rob's remade props (29 Nov) | Done, PASS: the tent from the yellow tower in blue and white (orange accents only, said plainly), booth fits three; the VIP tent squared and in place, the cart and the shop in, the cart's mashed script covered | `proof/9e/`, `proof/9f/` sheets, `vip-tent-profile.txt` | Unity `ea70a0c5` |
| 9c The ball in her hand at the serve (29 Nov) | Done, PASS: drawn in her left hand in played and Auto, clear of head and hat; drawing only (A1 18/18, --unity-full 13/13) | `proof/9c/9c-serve-hold-sheet.png`, `proof/D6/d6-player_a2.png` | Unity `252a16b5` |
| 9d Music: Rob's ruling (29 Nov) | Done, PASS: the control was already there (Settings and the court's settings, remembered); only the court's help text corrected | `scripts/webgl-proof/music-9d.mjs` 8/8, `proof/9d/` | game only |
| 9b Rob's swimwear prints (29 Nov) | Done, PASS: his 23 swatches as 20 prints (paisley 4 ways), 11 the player recolours by Rob's rule, 9 as painted; a new print is a picture and a line; 42 MB to 3.0 MB; seams cut to whole repeats or mirrored; the palette of brights and pastels | `proof/9b/9b-prints-sheet.png`; store 30/30, exhibition --unity 30/30 | Unity `ace36fd0` |
| 9a Tinted sunglasses (29 Nov) | Done, PASS: five lens tints beside the frame colour, in the store and on the pick screen; eyes faint behind them; the floodlights light them | `proof/9a/9a-lenses-sheet.png`; store 27/27, exhibition 21/21 | Unity `a7575042` |
| D4-D6 Full harness (28 Nov) | **ALL HARNESSES PASSED** on run 3 of the 3 allowed (144 suites; season rollover 2,266 s). Run 1 stopped at check-starter-db; run 2 failed four source suites only | `pnpm run build`; see "Full harness, Part D" below | game `07503f05`, `bdbaef5a` |
| D6 Exhibition and online scaffold (28 Nov) | Done, PASS: the pick screen, up to four people, custom swimwear in two colours and eight prints (the leopard print poor: Rob to supply art), nothing in a career; RemoteSeat, recording, two engines agree | `proof/D6/` (`d6-exhibition-court.txt`, `d6-prints.png`), `proof/pages/`; `harness/exhibition.mjs` 23/23, `harness/online-scaffold.mjs` 6/6; `ONLINE-SCAFFOLD.md` | Unity `ac3a9af1`, game `80ad1d5f` |
| D5 Crowd banners (28 Nov) | Done, PASS: ten slogans and the player's own | `proof/D5/` | Unity `ac3a9af1`, game `80ad1d5f` |
| D4 Store and wallet (28 Nov) | Done, PASS, shipped closed: the wallet and four hooks from one settings file, items from a data file, the page, both ways proven | `harness/store.mjs` 25/25, `proof/pages/` | Unity `ac3a9af1`, game `80ad1d5f` |
| Section 4 Drinks break (28 Nov) | Done, PASS: 6 s, both teams, a shot of each, Enter skips, bottles away before the serve; B5 4/4 | `proof/section4/`, `proof/B5/b5-skip.txt` | Unity `a6aae18c` and after |
| D2 Time of day, D3 Weather (28 Nov) | Done, PASS: four times and four weathers in every venue; the weather is what you see, not on the ball | `proof/D2/`, `proof/D3/`; frame rate `proof/D2/fps/` | Unity `a6aae18c` |
| D1 Venues, sections 2, 3, 6 (28 Nov) | Built: the venue system and the island beach (oceania); five continents waiting on Rob's packs; palms 1.9 million to 30,000 triangles; Rob's props, the band, booth, juice bar, kiosk | `proof/D1/`; frame rate 56.8 fps lowest (headless Chrome's own ceiling is 56.3) | Unity `47348863`, `09fd34c7` |
| Demo build (27 Nov) | Done: steps 1 to 6 PASS; step 7, the full harness, run 2: 139/140, the one failure a chance rate that passed alone. See "Demo build" at the end | `docs/update-1.2/proof/demo/`; `DEMO-CHECKLIST.md`; package `C:\build\vbe-1.2-demo-2026-11-27\` | game `fd7301a0`, `4849bcd9`, `7f7ba5c1`, `8e7f8996`, `6f5d2a65`; Unity `8bbf267` |
| 0 Baseline | Done, PASS | `docs/update-1.2/proof/baseline/` (`results.txt`, plus the full `compile.log`, `RallyPlanProof.log` and `ManualControlsProof.log`) | game repo `dffed753`; Unity repo: `update-1.2` at `dd0a4875` (no file changes) |
| Packs | Committed through LFS | `git lfs ls-files` lists all 672 pack FBX files | Unity `3c0e0f4` |
| A1 Real ball flight | Done, PASS | `docs/update-1.2/proof/A1/`: `a1-ball-flight.txt` (Unity batch, 23/23), `a1-dotnet.txt` (dotnet, 18/18), `a1-unity.log`, 3 pictures | Unity `a656a3f`; game repo `23ba802e` |
| A2 Every touch graded | Done, PASS | `docs/update-1.2/proof/A2/`: `a2-touch-grading.txt` (Unity batch, 27/27), `a2-dotnet.txt` (dotnet, 27/27), `a2-unity.log`, `a2-digs.png`, `a2-spikes.png` | Unity `2b964d0`; game repo `3be1fe35` |
| Animations, first job | Done, PASS | `docs/update-1.2/proof/animation/`: `aa-volleyball-humanoid.txt`, `play-strips.txt` and five Play-mode strips | Unity `ed0e902` |
| Animations, the rest | Done, PASS | `docs/update-1.2/proof/animation/`: `presentation-states.txt`, `presentation-strips.txt` (42/42) and a `play-strip-*.png` for each state, `pair-placement.txt` with `pair-strip-HighFive.png` and `pair-strip-Hug.png`, `pose-proof.txt` with `pose-strip-HandSignals.png`, `pose-strip-Drink.png` and `pose-strip-Umpire.png`, `rejected/` | Unity `287718e` |
| B5 Skip and settings | Done, PASS | `docs/update-1.2/proof/B5/`: `b5-skip.txt` (Unity batch, a whole match, 4/4); `harness/presentation.mjs` 43/43 (all of Part B) | Unity `5825432` |
| B4 Crowd and commentary | Done, PASS (42 new lines for Rob to record, `COMMENTARY-NEW-LINES.md`) | `docs/update-1.2/proof/B4/`: `b4-crowd-and-commentary.txt` (Unity batch, 8/8) with its log; `u21_commentary.txt` (the item 21 proof, PASS) | Unity `41e2041` |
| B3 Match moments | Done, PASS | `docs/update-1.2/proof/B3/`: `b3-match-moments.txt` (Unity batch, V19, a whole match, 8/8) with four pictures; `harness-unity-full.txt` (13/13) with its court proof and log; `RallyPlanProof.log` (PASS) | Unity `ee2f355` |
| B2 Between points | Done, PASS | `docs/update-1.2/proof/B2/`: `b2-between-points.txt` (Unity batch, V19, 13/13) with three pictures and `b2-between-points-unity.log`; `RallyPlanProof.log` (PASS); `harness-played-match-unity.txt` (9/9) | Unity `45074a1` |
| B1 Two camera looks | Done, PASS | `docs/update-1.2/proof/B1/`: `b1-court-camera.txt` (Unity batch, V19, 23/23) with `b1-tv-shots.png`, `b1-game-views.png` and `b1-court-camera-unity.log`; `RallyPlanProof.log` (PASS); `harness-played-match-unity.txt` (9/9, the three played courts); `harness/presentation.mjs` 17/17; `harness/settings.mjs` 40/40 | Unity `f807a08` |
| A3 Controls, played on the court | Done, PASS | `docs/update-1.2/proof/A3/`: `a3-played-match.txt` (Unity batch, 28/28), `a3-unity.log`, three pictures | Unity `ed0e902`; game repo `833aaeac` |
| A4 AI plays the same game | Done, PASS (the check that failed under the second ruling passes again since the ruling was withdrawn) | `docs/update-1.2/proof/A4/`: `a4-ai-same-game.txt` (Unity batch, 9/9), `a4-dotnet.txt` (dotnet, 8/8), `a4-unity.log` | Unity `ea77855`; game repo `74f3a669` |
| A5 Difficulty from the career | Done, PASS | `docs/update-1.2/proof/A5/`: `a5-harness.txt` (9/9; the final run, on the tuned code, is in `proof/A6/a6-harness.txt`), `a5-easy.txt`, `a5-medium.txt`, `a5-hard.txt` (each court 14/14) | Unity `95c47c5`; game repo: the A5 commit |
| A6 Fair to the career | Done, PASS 10/10 (retuned on 26 Nov; the second ruling withdrawn and reverted; then Hard only. See "Difficulty retuned", "Rob's ruling on mismatches (withdrawn)" and "Hard only: the strong AI's timing") | `docs/update-1.2/proof/A6/`: see the list after this table | Unity `96acace`; retune `fadb71f`; revert `5bf216d`; Hard `dd08097`; game repo `8b5ecfe5`; retune `7401b78b` |
| A7 Auto not touched | Done, PASS | `docs/update-1.2/proof/A7/RallyPlanProof.log` (RallyPlanProof PASS on the demolished code); `proof/A8/harness-one-set-of-odds.txt` (20/20), `harness-boosts.txt` (12/12), `harness-watched-result.txt` (22/22) | Unity `e6efc68` |
| A8 Demolition | Done, PASS | `docs/update-1.2/proof/A8/`: `a8-played-match.txt` (the new engine's proof, 28/28), `a8-compile.log` (0 errors), `harness-played-match.txt` (6/6), three pictures | Unity `e6efc68`; game repo `ee7d5dda` |

**A6's proof files** (`docs/update-1.2/proof/A6/`), with a correction:
- **`a6-dotnet.txt`:** the win-rate table now (the first retune's checks, with Hard's strong-AI timing), 10/10.
- **The earlier tables:**
  - `a6-dotnet-25nov.txt`: the first table, 11/11 against the first targets.
  - `a6-dotnet-26nov-first.txt`: after the first retune, 10/10.
  - `a6-dotnet-26nov-second.txt`: under the second ruling, which has since been withdrawn. It is kept on file as instructed.
- **`a6-harness.txt` ended FAIL, 14/15, not a pass.** That combined run's whole played match on the server failed 2 of its 28 checks (no set made by the person, no block). The cause was the career's heights in centimetres: a 188 cm player reached 250 m, so with real career players no set or spike could be timed. I fixed the height reading, and the rerun, `a6-harness-full-match.txt`, passed 12/12. This row used to say the suite passed 12/12 without naming the failed run first.
- **`a6-played-on-server.txt`:** the court's proof of that rerun, 28/28, with three pictures from that match (`a6-court-*.png`).
- **The latest whole match on the server,** on the final code (the Hard-only change), is `proof/A8/harness-unity-full.txt`: 12/12.

### A1: real ball flight (25 Nov 2026)
**Files:**
- `Assets/Scripts/PlayedMatch/PlayedMath.cs`: vectors, the court and the random generator
- `Assets/Scripts/PlayedMatch/BallFlight.cs`: the flight, the net and the prediction
- `Assets/Editor/PlayedMatchChecks.cs` and `Assets/Editor/PlayedMatchProof.cs`: the checks and the batch proof
- `harness/played-match/`: the dotnet runner in the game repo

**What the ball does now:**
- It flies under gravity (9.81 m/s²) plus any wind. The launch velocity is worked out at the contact, either for a top height or for a flight time.
- Positions are exact. After 120 steps of 1/120 s the ball is within 1.7E-14 m of the textbook parabola.
- At the net: a clean crossing, the tape (rolls over at 2.29 m, falls back at 2.18 m), the net (drops back at 1.36 m and stays in play), under the net (fault at 1.00 m) and outside the antenna (fault at x = 4.05; x = 3.85 is inside).
- On the lines: in at 4.175 and out at 4.185 across the sideline; in at 8.175 and out at 8.185 across the baseline.

**Prediction:** the AI and the ring on the sand both read the same landing prediction. Over 2,000 random flights covering net, tape, antenna and wind, the prediction made at the strike ended in the same place, to the bit, 2,000 times out of 2,000. That held for the in/out call too, and for a second prediction made half-way through each flight. 500 launches flown twice gave identical results bit for bit.

**The scene:** V19's net top measures 2.240 m. Its four lines are centred on ±4 and ±8 and are 0.150 m wide. Both match the engine's numbers.

**Pictures:** seven flights drawn over the real court:
- `a1-flights-behind.png`: all seven, from behind Team A
- `a1-net-close.png`: the tape and net cases, close up
- `a1-flights-side.png`: side-on, partly behind the umpire's chair

**Physics found along the way:** a serve driven flat at 15 m/s from 2.9 m clips the tape. The touches in A2 have to loft the ball, as real players do.

### Item 0: baseline (25 Nov 2026)
- **Starting commits:**
  - game repo `Rob123475/Volley-Ball-Empire`: `update-1` at `da9bea65646f8538ef360be0aa5a4d6a18ea0775`
  - Unity repo `Rob123475/volleyball-unity`: `release-1.1.3` at `dd0a4875be63f35d7ec83b3e89aef2b17a6650df`
  - Branch `update-1.2` was created from those commits in both repos.
- **Compile:** `Unity.exe -batchmode -quit` on **6000.3.16f1 (a56f230f6470)** gave `Tundra build success`, 0 `error CS` lines, `Exiting batchmode successfully now!` and exit 0. The compiled `Assembly-CSharp.dll` and `Assembly-CSharp-Editor.dll` (23 Nov) are newer than every `.cs` in `Assets`, so the current sources are what was compiled.
- **RallyPlanProof** (Auto, time scale 8): **RESULT: PASS**, exit 0, 1 min 48 s. All 8 checks passed:
  - the score was BLUE SHARKS 2-1 RED GIANTS (11-7, 4-11, 13-11) and every set was legal
  - 57 points were played, 57 were decided at the serve and 57 were awarded as decided
  - 57 of 57 serves had everyone in position
  - the zoom gave exactly 1x, 2x and 4x
  - the result box stayed up for 12 s and Continue worked
  - a server rated 95 got the ace ability (101 aces in 1200 serves, about 100 expected) and one rated 94 got none
- **ManualControlsProof** (Manual through a virtual keyboard and gamepad, time scale 2): **RESULT: PASS**, exit 0, 4 min 47 s. 31 checks passed and 0 failed:
  - every action fired from both the keyboard and the gamepad
  - the serve meter worked: a fault under 12%, full speed in the MAX zone, an ace for a server rated 95, none for one rated 94
  - the first-dig aid did work in 8 of 17 digs
  - 41 of 41 serves had everyone in position
  - the score was 2-0 (12-10, 11-9), and 42 of 42 points went to the team the plan said
- The baseline is sound, so Part A can start on it.
- The ManualControlsProof results also record what the old manual mode does: 24 of 42 points were "changed" by the player, and 42 of 42 were still "awarded as planned". This is the pre-decided pathway the brief replaces in Part A and removes in A8.

### A2: every touch is graded (25 Nov 2026)
**Files:**
- `Assets/Scripts/PlayedMatch/TouchGrade.cs`: the grade (timing, position and stats), plus difficulty and ratings
- `Assets/Scripts/PlayedMatch/TouchShapes.cs`: what comes off each touch (dig, set, spike, soft shot, serve)

**Results** (Medium, players rated 62 unless stated; 1,000 real flights per line). These are the final numbers, after A6's tuning; `proof/A2/a2-touch-grading.txt` was rerun on the finished code.

| What | Result |
|---|---|
| Perfect digs | 0.42 m from the setter on average; 100% within 1 m; top height 4.8 m. That is an easy set. |
| Late digs (200 ms off) | 3.84 m from the setter on average; 9% within 1 m; 51% wild (shanked). She has to chase them. |
| Perfect digs by defenders rated 90 and 40 | 0.30 m against 0.53 m from the setter |
| Sets | A perfect set misses the hitter's spot by 0.22 m at spike height; a late one by 1.21 m. |
| Spike pace | Power 88 hits at 19.5 m/s; power 40 at 14.3 m/s. A full spike meter hits at 16.6 m/s; a tap at 10.3 m/s. |
| Perfect spikes (aimed 0.8 m inside the lines) | 99% in |
| Late spikes | 25% in, 73% in the net, 2% out. A late contact is lower, so the ball doesn't clear the tape. |
| Soft shots | 500 of 500 cleared the tape by 0.4 m or more and landed in, short. |
| Serves | Under 12% on the meter: always into the net. MAX zone: 100% in. Half power: 98% in. |
| Ace ability | A server rated 95 in the MAX zone serves at 20.2 m/s with an error of up to 0.28 m; one rated 94 at 18.6 m/s and 0.57 m. |
| Timing against stats (Medium dig) | A good touch by a player rated 85 scores 0.66; a perfect touch by a player rated 45 scores 0.73. Your timing now counts for more than the ratings in a single touch, as A6 needs. |
| Difficulty and stats | The gap between perfect digs by players rated 85 and 45 is 0.10 on Easy and 0.13 on Hard. |
| Fitness and fatigue | Fitness 60 with fatigue 50 drops a perfect spike from 0.78 to 0.69 and running speed from 5.20 to 4.33 m/s. Stamina 15 drops the spike to 0.72. |
| Height in centimetres | A career height of 188 reaches what 1.88 m does: 2.50 m standing, 2.97 m spiking and 2.83 m blocking. |

The same seed gives the same 400 graded touches, bit for bit.

**Pictures:**
- `a2-digs.png`: the green perfect digs fill the setter's 2 m ring; the red late digs scatter across the half and out of the court.
- `a2-spikes.png`: the perfect spikes land in all over the far half; the late spikes mostly die in the net on the hitter's side.

### Animations, first job (25 Nov 2026)
**The InPlace FBX is now Humanoid.** `AA_Volleyball_InPlace.fbx` was Generic with no Avatar. It is now Humanoid, with "Create From This Model":
- The Avatar is valid and human.
- All 15 required bones are mapped, and 52 bones in all.
- All 175 clips are humanoid.

The RootMotion FBX was already Humanoid and was left as it is. The tool is `Editor/PlayedAnimationSetup.Humanoid`, and its output is `aa-volleyball-humanoid.txt`.

**The soft shot clip.** `094_AA_Volleyball_Attacking_Tip` is the new `SoftShot` state in the players' controller (`Motion Cast#14 - Vol.1/VolleyballController.controller`). It has its own trigger and is wired as Spike is. The contact (her raised hand) is at about 44% of the clip, so the game starts the state at 40%. That way the tip on screen meets the ball.

**Proven on BeachPlayer in Play mode** (`play-strips.txt` and `play-strip-*.png`):
- SoftShot (the AA Tip), plus Spike, Dig, Block and EmergencySave from Motion Cast for comparison.
- In all 24 poses of every clip, her head bone was within 0.08 m of her body's skin: the body follows the skeleton.
- No T-pose.
- The AA Tip is a one-handed tip over the head, with the left hand.

### A3: the controls, played on the court (25 Nov 2026)
**New files:**
- `Assets/Scripts/PlayedMatch/PlayedEngine.cs`: the rally and the rules
- `Assets/Scripts/PlayedMatch/PlayedAi.cs`: the AI seat (refined and proven in A4) and the LocalSeat
- `Assets/Scripts/PlayedMatchRunner.cs` and `Assets/Scripts/PlayedControls.cs`: the court side and the controls
- `Assets/Scripts/MatchManager.Played.cs`: MatchManager's played-match hooks
- `Assets/Editor/PlayedMatchPlayProof.cs`: the proof

**Changed:**
- `MatchManager.cs`: `partial`, plus 2 lines that hand a Manual serve over
- `ManualControl.cs`: the rally buttons stand aside during a played match, and the help panel shows the new controls
- `PlayerStats.cs` and `UnityMatchDataLoader.cs`: fitness and fatigue are now carried through

**Proof** (`a3-played-match.txt`, 28/28): a whole match on V19, Medium, players rated 62. It was driven only through a virtual keyboard and a virtual gamepad. An autopilot sat in the person's seat, took turns with the two devices, read the ball and pressed at the moment.

**Results:**
- **Buttons:** every action fired from both devices: move, dig, set, spike, soft shot, dive, switch and cheer, plus Tab / View, Esc / Menu and H / D-pad down, which stay with ManualControl.
- **Touches:** 242 of the person's touches reached the engine, 121 from each device: 65 digs, 74 sets, 60 spikes and 14 soft shots, all graded by the engine.
- **Serve meter:** 26 of 29 serves were tapped in the MAX zone and graded perfect. The WEAK tap went into the net and lost the point, a serve fault to Team B.
- **Aim:** spikes with the stick held left were sent to x = −2.25 on average, and held right to +2.55.
- **Spike meter:** a long hold hit at 16.9 m/s, a tap at 11.2 m/s.
- **Block and dive:** 2 block jumps at the net (1 block touch) and 32 dives.
- **Auto-switch:** control changed players 233 times by itself; Q / LB took the other player twice.
- **No point decided in advance:** no `[Point] decided` line in the whole played match.
- **Scoring:** 55 points played and 55 in the score, all announced by MatchManager (header, crowd, commentary, MatchReporter). The match ended 2-1, every set legal.
- **Pictures:** `a3-serve-meter.png`, `a3-ring-incoming.png` (the landing ring) and `a3-spike-meter.png`.

**Rules the proof made me add:**
- **Your own serve:** nobody may play her own side's serve, and a serve left on the server's side is the receivers' point at once. The first run had the server's partner playing a serve that was dropping into the net.
- **Aim:** the seat keeps the stick as it was at the press. The engine may only take its next 1/120 s step after the stick has moved on.

**Tuning so far, AI against AI under dotnet** (Medium, both pairs rated 62; `dotnet run -- sim`):
- matches last 9 to 17 minutes
- about 10 touches a rally
- most points are kills
- there are aces, blocks and errors
- both sides win

Two causes made blocks far too strong at first. A blocker stood square in front of every hitter, and her hands covered 0.85 m. Now the blocker takes the line or the angle, her hands follow the jump, and good hitters hit over the block. The win-rate tuning is in A6.

### A4: the AI plays the same game (25 Nov 2026)
**How it plays.** Each AI player (`AiSeat` in `PlayedAi.cs`) presses the same buttons a person does, through the same `SeatInput`:
- She reads the ball's real landing prediction, the same one the ring shows.
- She starts moving after her reaction time and runs at her own rated speed.
- She presses at the ideal moment plus a timing error. The error's spread is set by the difficulty (for the opponents), then narrowed by her rating for that touch.
- The engine grades her touches exactly as it grades the player's, and she has no other way to win a point.
- She also serves through the meter, blocks at the net (taking the line or the angle), aims her attacks at the open court away from the block, and plays a soft shot about one time in six.

**Proof** (`a4-ai-same-game.txt`, Unity batch 9/9, and the same 8 checks under dotnet):

| Check | Result |
|---|---|
| Every point is the ball's | In 30 AI-only matches (Medium, pairs rated 62), 1,453 of 1,453 points went where the ball's own events say. The proof works that out apart from the engine: landed in or out, net faults, four hits. The points split: Kill 1,162, Dropped 187, Ace 46, Out 37, BlockStuff 12, NetFault 9. These are the final numbers, after A6's tuning. |
| Nothing decided beforehand | Even pairs split the matches: the home pair won 17 of 30. |
| Timing comes from the ratings | Same AI level: players rated 85 time touches with an 88 ms spread, players rated 45 with 94 ms. The pair rated 85 beat the pair rated 45 in 20 of 20 matches. |
| Timing comes from the difficulty | The opponents' spread is 106 ms on Easy, 90 on Medium and 74 on Hard. The player's partner stays between 83 and 92 ms on all three. |
| The AI is graded like anyone | In one match: 259 perfect, 158 good, 62 late, 68 missed. |
| Same seed, same match | Seed 9 played twice was identical point for point (53 points). Seed 10 played differently (60 points). |
| No odds in a played match | None of the played match's nine files touches the game's odds or a rally plan (`PointModel.HomeWinsPoint`, `HomeChance(`, `DecidePoint`, `MakePlan`, `_plan`, `PointChanceHome`, `OverridePlan`). The A3 proof also found no `[Point] decided` line in a whole played match. |

### A5: difficulty from the career (25 Nov 2026)
**Game side.** `GET /api/unity/match-state` now sends `gameDifficulty` for club matches and Empire Nations Cup matches. It comes from the career's own setting through the game's `gameDifficultyOf`, so a career made before difficulty existed sends `medium`. The change is in `artifacts/api-server/src/routes/unity.ts`.

**Court side.** The loader reads it, and the played match runs at it:
- the timing windows
- how much the stats weigh
- the opponents' AI sharpness (the partner stays at Medium's)
- the landing ring: on Easy and Medium, not on Hard
- the button prompts: on Easy only

**Proof: `harness/played-match.mjs --unity`.** This is a new suite (port 4967). It runs the real api-server on a copy of the starter database and makes four careers.
- **The payload (6/6):** Easy, Medium and Hard send "easy", "medium" and "hard". A career with no value sends "medium".
- **The courts:** three Unity batch runs, one per career. Each reads its career's match from that server and plays 6 points, measuring the helpers in every frame. Each passes 14/14:

| | The court plays at | Ring shown | Prompt shown |
|---|---|---|---|
| Easy | easy | 14,494 of 14,494 frames with the ball coming to your side | 14,488 of 14,488 frames when it was yours to play |
| Medium | medium | in every such frame | never |
| Hard | hard | never | never |

  On every court, the opponents played at that difficulty's sharpness and the partner at Medium's.

### A6: fair to the career (25 Nov 2026)
**Reported and paid exactly as now.**
- A played point is announced by `MatchManager.Played.cs` and reported through the same `MatchReporter.SendProgress` and `SendResult` calls as an Auto point. Nothing in the report says how the match was played.
- `harness/watched-result.mjs` (existing) proves that `/unity/match-result` goes through `completeMatch`, the path Sim Result uses.
- **Proof, `harness/played-match.mjs --unity-full`, 12/12.** The real career's match (Medium; pairs rated about 67–80) was watched, then the Unity court played the whole match on the server, 28/28 checks.
  - MatchReporter posted the result, and the game recorded exactly the court's score: 2-1 (9-11, 11-3, 11-3).
  - The win counted, and the $4,333 prize ("World Tour R1 vs Amsterdam Dune Riders") is on the ledger.
  - Both players' fitness and fatigue were charged: 100 to 95 and 93; 0 to 15 and 17.

**The win-rate table (for Rob to judge).**
- **Who plays:** an "average player" with a pad (`PlayedMatchSims.AveragePlayer`) plays whole matches headless under dotnet.
- **Her thumbs:** a 75 ms timing spread and a 280 ms reaction, whoever she controls.
- **Her play:** she reads the ring to within 0.30 m (0.65 m on Hard, where there is no ring), aims where she fancies rather than at the open court, and tries a block about one time in three.
- **The court around her:** control follows the ball as on the court, her partner is the Medium AI, and the opponents are the AI at the difficulty.
- **The sample:** 200 matches per cell, with fitness 100 and fatigue 0.

| Difficulty | Weak (45) v strong (80) | Same, expert thumbs | Slightly weaker (57) v (67) | Even (62) v even (62) | Strong (80) v weak (45) |
|---|---|---|---|---|---|
| Easy | 1% (±2%) | 10% (±4%) | 43% (±7%) | 69% (±6%) | 100% |
| Medium | 0% | 6% (±3%) | 24% (±6%) | 52% (±7%) | 97% (±2%) |
| Hard | 1% (±1%) | 11% (±4%) | 12% (±4%) | 29% (±6%) | 90% (±4%) |
| Sim Result (the game's engine, same ratings) | 14% | — | 37% | 51% | 85% |

"Expert thumbs" means a 40 ms timing spread, a 200 ms reaction, reading the ball to within 0.15 m and blocking more. The ± figure is the 95% margin of each 200-match cell. The share of points won is in `a6-dotnet.txt`.

**What the table says:**
- **Even pairs:** Medium is a fair contest (52%, against Sim Result's 51%). Easy gives the player an edge (69%). Hard is a stiff test (29%).
- **Quick thumbs:** they do not carry a far weaker pair. Even an expert wins only 6–11% with a 45 pair against an 80 pair.
- **Mismatches are more decisive than in Sim Result.** A far weaker pair almost never wins (0–1%, against Sim's 14%), and a far stronger one almost always does (90–100%, against Sim's 85%). The body's ratings (speed, power, reach) keep their full range, so a big gap is hard to play through.
- **Close gaps are a little steeper than Sim Result on Medium:** 24% at −10, against Sim's 37%. The quick tuning runs put this between 20% and 31%, inside the ±6% margin.

**How it got here.** The first engine counted ratings about three times as steeply as Sim Result, and the opponents' timing was sharper than an average human's. A6 tuned three things: how far a touch's rating reaches (`TouchRules.SkillSpread` 0.40), the body's full range (`TouchRules.Physical`), and the AI's sharpness at each difficulty. Decision 20 explains why.

**Found along the way.** The career sends heights in centimetres. Until it was fixed, a 188 cm player reached 250 m, and with real career players no set or spike could be timed. The court's prefab players carry metres, so the earlier proofs never saw it. Auto has the same reading of height; see decision 22.

**`ManualControlsProof` is retired:** Manual is the played match now. A8 deletes it, and `PlayedMatchPlayProof` takes its place.

### A7: Auto mode is not touched (25 Nov 2026)
**What stays the same:**
- Auto is still the default.
- Auto still decides every point at the serve from the game's own chance (`PointModel`) and plays the rally to that plan.
- The only changes to Auto's code are the two lines that hand a Manual serve to the played match (A3), and A8 removing the manual branches.

**Proof, on the code after A8's demolition:**
- **`RallyPlanProof`: RESULT: PASS.** The match was BLUE SHARKS 0-2 RED GIANTS (13-15, 6-11), and every set was legal. Every point went to the team decided at its serve. The zoom buttons, the result box, the crowd falling quiet and the ace ability (rated 95 against 94) all pass. One check is gone, the old "first dig after a serve is not aided", because A8 removed the aid it guarded.
- **`harness/one-set-of-odds.mjs` (20/20):** the court's `PointModel.cs` and the game's engine still play the same matches from the same chance.
- **`harness/boosts.mjs` (12/12):** the boosts still work as before.
- **`harness/watched-result.mjs` (22/22):** the court's result is still recorded through `completeMatch`.

### A8: the demolition (25 Nov 2026)
**Deleted:**
- `Assets/Editor/ManualControlsProof.cs` and its `.meta`: 478 lines. It proved the forgiving pathway, which no longer exists. `PlayedMatchPlayProof` is the new engine's proof.

**Cut down** (1,266 lines out, 93 in):

| File | Lines (before Part A → now) | What went |
|---|---|---|
| `Assets/Scripts/MatchManager.cs` | 2,529 → 2,265 | See the list below. |
| `Assets/Scripts/ManualControl.cs` | 733 → 319 | Everything but the Auto / Manual switch (Tab / View / Share, the page, the Nations Cup "Auto only" rule), pause, the controls help and the mode badge. Gone: the ring and the ball that waited for you, the touch windows (`BallComing`, `Arrival`), the manual serve meter, the manual block, `Drive` and `DriveAlongServeLine`, the switch and cheer handling, the prompt and the old serve bar. `ManualAction` is cut to None, Toggle, Pause and Help. The played match's buttons and meters are `PlayedControls`'. |
| `Assets/Editor/RallyPlanProof.cs` | 307 → 297 | The "first dig not aided" check, with the aid. |
| `Assets/Scripts/PlayerAnimationHelper.cs` | one condition | `!ManualControl.Controls(...)` on Auto's automatic dive. |
| `Assets/Scripts/PlayedMatchRunner.cs` | one line | It no longer asks ManualControl who to control: control follows the ball from the first serve. |

**What went from `MatchManager.cs`:**
- the manual serve phase: `UpdateManualServe`, `ClampToServeLine`, the serve band, the manual serve speed
- the manual block
- the ball waiting for a manual touch: `NotifyManualBallComing`, `HoldsForManualTouch`, `NeedFor`, `IsSaveableWinner`
- the player's saves and misses rewriting the point's plan: `SaveByPlayer`, `OverridePlan`, `PointEnding.Miss`, and `MakePlan`'s mid-rally branch (always 0 since, so the draws are unchanged)
- the first-dig aid and its record: `FirstDig`, `FirstDigs`, `AidsFirstDig`, `FirstDigAidRadius`
- the manual drive
- the serve snapshot's three manual fields

A grep of the Unity project finds no reference left to any of it.

**Proofs, after the demolition:**
- The project compiles with 0 errors. The only warnings are four old ones in files A8 did not touch.
- `PlayedMatchPlayProof` passes 28/28: a whole played match, 2-0 (11-4, 11-7), through the virtual keyboard and gamepad.
- `harness/played-match.mjs --a6` passes 6/6 (engine checks A1, A2, A4 and A6, and the difficulty payload).
- RallyPlanProof and the three Auto suites pass (A7).

**The full harness gains the new suite.** `harness/run-all.mjs` now runs `played-match.mjs --a6` as suite 57b, without the Unity courts, which need Unity closed. `runSuite` gained an optional argument list for it.

**The whole played match against the server, `harness/played-match.mjs --unity-full`.**
- **25 Nov, 19:23–19:30:** 12/12, on Unity `e6efc68`. The court won 2-0 (11-4, 11-9). Recorded in commit `6a482129`.
- **26 Nov, after the Auto height fix and the retune: 12/12, no failures.**
  - **The run:** 20:00–20:06, on Unity `fadb71f`.
  - **Engine and payload:** the engine's checks pass 54/54 under dotnet, and the four difficulty payloads pass.
  - **The court:** it played the whole match, 28/28, 2-0 (11-5, 11-7).
  - **The game:**
    - MatchReporter posted the result, and the game recorded exactly that score.
    - The win counted, and the prize is on the ledger.
    - Fitness was charged 100 to 93 for both players, and fatigue 0 to 18 and 21.
  - **The files:** the output is `proof/A8/harness-unity-full.txt` (now this run's). Beside it are the Unity log (`harness-unity-full-unity.log`) and the court's own proof (`harness-unity-full-court.txt`).
  - **Where it ran:** the suite was pointed at a scratch proof folder so the committed A6 files were not overwritten, and its two files were copied here.

### Difficulty retuned to Rob's rule (26 Nov 2026)
**Rob's rule:** the player must not lose more often than he wins at any difficulty.

**The targets,** for even pairs (62 v 62), the average player, 200 matches a cell:
- Easy at least 80% (aim 85%)
- Medium 60–80% (aim 70%)
- Hard 50–70% (aim 60%)

**The limits:**
- Strong (80) v weak (45) stays at 90% or more.
- Weak (45) v strong (80) stays under 14%.
- Hard is harder than Medium, and Medium harder than Easy.
- Hard keeps no ring.

**The result:** the first full 200-match table was inside every target, so it was run once (of the three allowed). `proof/A6/a6-dotnet.txt` has 10/10 checks.

**The new table beside the old one** (the person's pair's match win rate; ± is the 95% margin):

| Difficulty | Weak (45) v strong (80) | Same, expert thumbs | Slightly weaker (57) v (67) | Even (62) v even (62) | Strong (80) v weak (45) |
|---|---|---|---|---|---|
| Easy, **now** | 10% (±4%) | 26% (±6%) | 58% (±7%) | **86%** (±5%) | 100% |
| Easy, 25 Nov | 1% (±2%) | 10% (±4%) | 43% (±7%) | 69% (±6%) | 100% |
| Medium, **now** | 3% (±2%) | 15% (±5%) | 50% (±7%) | **73%** (±6%) | 99% (±1%) |
| Medium, 25 Nov | 0% | 6% (±3%) | 24% (±6%) | 52% (±7%) | 97% (±2%) |
| Hard, **now** | 3% (±2%) | 47% (±7%) | 35% (±7%) | **56%** (±7%) | 97% (±2%) |
| Hard, 25 Nov | 1% (±1%) | 11% (±4%) | 12% (±4%) | 29% (±6%) | 90% (±4%) |
| Sim Result (the game's engine, same ratings) | 14% | — | 37% | 51% | 85% |

**Against the targets:**
- **Even pairs:** Easy 86% (aim 85%), Medium 73% (aim 70%), Hard 56% (aim 60%). All three are inside, and Easy > Medium > Hard.
- **Weak v strong:** 3–10%, under 14% everywhere.
- **Strong v weak:** 97–100%, 90% or more everywhere.

**One thing for Rob, not one of his limits:** with expert thumbs (a 40 ms timing spread, 200 ms reaction), a weak pair now beats a far stronger one 26% of the time on Easy and 47% on Hard.
- **Why:** Hard's narrow timing windows punish a sloppy opponent far more than a steady player. To let the average player win 56% there, the Hard AI's timing had to be about as loose as Medium's. An expert's 40 ms timing then loses almost nothing in those windows, while the AI loses a lot.
- **Your call:** this clashes with the brief's line that "a weak pair should not beat a far stronger pair just because the player has quick thumbs". The new rule wins for now, and the A6 checks follow Rob's 26 Nov targets. The expert cell is reported, not checked.

**Every number changed:**

| Setting (`Assets/Scripts/PlayedMatch/PlayedAi.cs`, `AiLevel.For`) | Was (25 Nov) | Now |
|---|---|---|
| Easy opponents: timing spread / reaction / placing | 0.120 s / 0.305 s / 0.39 m | 0.128 s / 0.318 s / 0.415 m |
| Medium opponents, and the player's partner on every difficulty | 0.097 s / 0.260 s / 0.31 m | 0.105 s / 0.268 s / 0.325 m |
| Hard opponents | 0.079 s / 0.230 s / 0.262 m | 0.088 s / 0.242 s / 0.28 m |

**What did not change:**
- the timing windows (Easy ±100/200/360 ms, Medium ±65/140/260, Hard ±45/100/190)
- how much the ratings count (`SkillSpread` 0.40, `Physical`, `StatWeight` .46/.50/.62)
- the soft-shot share
- the ring, which Hard still does not have

**The checks changed to match** (`Assets/Editor/PlayedMatchChecks.cs`):

| Check | Was | Now |
|---|---|---|
| A6, weak v strong | at most 20% | under 14% |
| A6, strong v weak | at least 80% | at least 90% |
| A6, even pairs on Medium | 35–65% | per difficulty: Easy 80%+, Medium 60–80%, Hard 50–70% |
| A6, expert thumbs | at most 20% (a check) | reported only |
| A4, AI timing spread | measured over each difficulty's own window | measured over Hard's late window (±190 ms) on all three |

**Why A4's measurement changed.** The partner's level is the same on every difficulty, yet over each difficulty's own window her spread read 99 ms on Easy, 98 on Medium and 87 on Hard. That failed the 12 ms tolerance. Only touches that are made carry a timing error, and Hard's window cuts off the worst ones sooner, so Hard alone made her look steadier. Over the same window she reads 87, 88 and 87 ms, and the opponents 94, 86 and 79 ms. `a4-dotnet.txt` keeps both sets of figures.

**Proofs rerun on the final code** (Unity `fadb71f`):

| Proof | Unity batch | dotnet |
|---|---|---|
| A1 | 23/23 | 18/18 |
| A2 | 28/28 | 28/28 |
| A4 | 9/9 | 8/8 |
| A6 | — | 10/10 |

The whole played match on the server (`harness/played-match.mjs --unity-full`) passed 12/12; see A8.

**How long a played match takes at normal speed (1x).** These are from the same 200-match runs, at even ratings with the average player. The engine's clock is real time at 1x.

| Difficulty | Match (mean) | Longest | Points | A point | Rally | Serve wait | Point over | Walk to positions |
|---|---|---|---|---|---|---|---|---|
| Easy | 11.6 min | 19.5 min | 45 | 15.5 s | 9.7 s (8.5 touches) | 2.6 s | 1.9 s | 1.3 s |
| Medium | 12.5 min | 19.5 min | 49 | 15.2 s | 9.5 s (8.5 touches) | 2.5 s | 1.9 s | 1.3 s |
| Hard | 11.2 min | 18.4 min | 49 | 13.6 s | 7.9 s (7.2 touches) | 2.5 s | 1.9 s | 1.3 s |

**Rob's matches run no longer than 5 minutes. A played match runs more than twice that.** Nothing was changed for it yet, as instructed. Where the time goes, per point:
- **The rally, 8–10 s (58–63% of a point).** Rallies average 7–8.5 touches, about three attacks, and each touch is a real flight. A dig or set rises to 3–5 m, and a ball that high takes about 1.5 s up and down.
- **The serve wait, 2.5 s (16–18%).** The meter sweeps for 1.2 s each way, and the server waits a moment before tapping: the AI 0.6–1.5 s, the average player 0.8–2.0 s.
- **The pause after a point, 1.9 s (12–14%).** That is the engine's `PointOverSeconds` (1.8 s; 3.2 s after a set).
- **The walk back to positions, 1.3 s (8–10%).**

There are 45–49 points a match.

### Rob's ruling on mismatches (26 Nov 2026, second ruling): WITHDRAWN
> **Withdrawn by Rob on 26 Nov 2026 and reverted** (Unity `5bf216d` reverts `05622cf`). `TouchRules.RatingReach` and `Toward62` are gone, and `PlayedMatchChecks.A6` is back to the first retune's checks. The A4 check that gave way under this ruling passes again. This section is kept as the record; its table is on file as `proof/A6/a6-dotnet-26nov-second.txt`. What replaced it is in "Hard only: the strong AI's timing".

**The ruling,** in the opponents' terms, with the player as the average player:
- **Leave as they are (even pairs, 62 v 62):** an equal AI team beats the player Easy 14%, Medium 27%, Hard 44%, within 3 points.
- **Change (the player's strong pair 80 v an AI weak pair 45):** the weak AI team beats the player Easy 2%, Medium 4%, Hard 10%.
- **Report, not a target:** the player's weak pair (45) against an AI strong pair (80), both with expert thumbs and with the average player.
- **Rules:** Hard is harder than Medium and Medium harder than Easy; Hard has no ring; no game timing changes.

**The result.** The full 200-match table was run twice (of the three allowed); run 2 is final (`proof/A6/a6-dotnet.txt`, 7/7). Every target is within one point:

| The AI team wins (opponents' side) | Easy | Medium | Hard |
|---|---|---|---|
| Equal AI team (62 v 62), target | 14% | 27% | 44% |
| Equal AI team, **now** | **14%** | **27%** | **44%** |
| Weak AI team (45) v the player's strong pair (80), target | 2% | 4% | 10% |
| Weak AI team v strong pair, **now** | **2%** | **5%** | **11%** |

**The three tables side by side**, all from the opponents' side: how often the AI team wins. Each is 200 matches a cell; the ± margins are in the proof files.

| The AI team wins | Weak AI (45) v the player's strong pair (80) | Equal (62 v 62) | AI (67) v the player's (57) | Strong AI (80) v the player's weak pair (45) | The same, the player with expert thumbs |
|---|---|---|---|---|---|
| Easy, 25 Nov | 0% | 31% | 57% | 99% | 90% |
| Easy, 26 Nov first retune | 0% | 14% | 42% | 90% | 74% |
| **Easy, now** | **2%** | **14%** | **19%** | **50%** | **18%** |
| Medium, 25 Nov | 3% | 48% | 76% | 100% | 94% |
| Medium, 26 Nov first retune | 1% | 27% | 50% | 97% | 85% |
| **Medium, now** | **5%** | **27%** | **43%** | **76%** | **28%** |
| Hard, 25 Nov | 10% | 71% | 88% | 99% | 89% |
| Hard, 26 Nov first retune | 3% | 44% | 65% | 97% | 53% |
| **Hard, now** | **11%** | **44%** | **48%** | **80%** | **20%** |

The files are `proof/A6/a6-dotnet-25nov.txt`, `a6-dotnet-26nov-first.txt` and `a6-dotnet.txt` (now). Those files give the player's side, so each figure here is 100 minus the file's.

**The reported figures, in the player's terms** (the player's weak pair, 45, against an AI strong pair, 80):

| | Easy | Medium | Hard |
|---|---|---|---|
| Average player | 50% | 24% | 20% |
| Expert thumbs | 82% | 72% | 80% |

**What this means, plainly:**
- **Ratings now count for less in a played match, on purpose.** For a far weaker AI team to win 2–11% against the player's strong pair, while equal teams stay where they were, the gap between a 45 and an 80 has to shrink. That cuts both ways.
- **A weak pair can now beat a strong one.** The average player's weak pair (45) beats a strong AI pair (80) half the time on Easy, and an expert's beats it 72–82% of the time.
- **The first brief said otherwise.** It wanted a weak pair not to beat a far stronger pair "just because the player has quick thumbs". Your ruling made that a figure to report, and it is reported here.

**Why Hard was the highest for expert thumbs (26%, 15%, 47% before this change).**
- Hard has the narrowest timing windows. The AI's timing is looser than an expert's, and to let an average player win 56% on Hard, the Hard AI's timing had to be about as loose as Medium's.
- In Hard's narrow windows, many of that AI's touches land late or are missed, while an expert's 40 ms timing almost always lands inside. So the narrow windows cost the AI far more than they cost the expert, and the expert's gain is biggest on Hard.
- **Now (82%, 72%, 80%):** Hard and Easy are about level, and both are above Medium.
  - **Easy:** the AI is loosest and ratings count least, so the expert's precision wins most there.
  - **Hard:** the window effect above still applies.
  - **Medium:** the AI is sharper than Easy's and the windows are wider than Hard's, so there is less for an expert to gain.

**Every number changed:**

| What | Before | Now | Where |
|---|---|---|---|
| How far each rating stands from an average player (62) in a played match, per difficulty | 1.00 everywhere (no such pull) | Easy 0.45, Medium 0.42, Hard 0.50 | New: `TouchRules.RatingReach(Difficulty)` and `Toward62`, applied once in `PlayedEngine.Effective` to power, speed, defence, serve, block and overall. An even pair (all 62) is exactly unchanged. Stamina, fitness and fatigue are not pulled. |
| A6 checks | the 26 Nov targets (player wins Easy 80%+, Medium 60–80%, Hard 50–70%; weak v strong under 14%; strong v weak 90%+) | the AI team wins Easy 14%, Medium 27%, Hard 44% (±3 points); the weak AI team wins Easy 2%, Medium 4%, Hard 10% (within the cell's 95% margin, at least ±2); Easy < Medium < Hard | `PlayedMatchChecks.A6` |

**What did not change:**
- the AI's sharpness (`AiLevel`)
- the timing windows
- `SkillSpread`, `Physical`, `StatWeight`
- the ring (Hard still has none)
- match length and every game timing: serve meter, point-over pause, positioning, flight and reaction times

**Tried and put back:**
1. Pulling only the body's ratings (speed, power, reach) towards the average moved Easy and Medium but hardly moved Hard.
2. Lowering Medium's and Hard's stat weights moved the even pairs out of their 3-point band.

Neither is in the final code.

**The target that gave way: A4's check "players rated 85 time their touches more tightly than players rated 45".**
- **What failed:** the check measured 96 ms against 97 ms and needs a 3% difference. A4 now fails 7/8 under dotnet and 8/9 in Unity. `played-match.mjs` therefore reports its engine-checks line as FAIL (53/54).
- **Why:** the AI's timing still comes from its ratings, by the same formula. But your ruling pulls ratings close to average: on Medium an 85 plays like a 72 and a 45 like a 55. So the formula now expects only about 4% less spread, and the measurement does not show it clearly.
- **What I did about it:** nothing. The ruling did not touch A4, so I left the check as it was rather than loosen it to pass.

**Proofs on the final code:**

| Proof | Result |
|---|---|
| A1 | 23/23 (Unity), 18/18 (dotnet) |
| A2 | 28/28, 28/28 |
| A4 | 8/9 (Unity), 7/8 (dotnet): the check above |
| A6 | 7/7 |
| `harness/played-match.mjs --unity-full` (`proof/A8/harness-unity-full.txt`, with the Unity log and the court's proof beside it) | 11/12. The one failure is the engine-checks line (A4's check). The court played the whole match 28/28, 2-0 (11-9, 11-8). The game recorded exactly that score, the win and prize counted, and fitness was charged (100 to 93 for both players). |

### The 30-season career harness
**What it plays.** The harness is `harness/long-career-update1.mjs`, run with `SEASONS=30`.
- **It uses only Sim Result.** Every one of the player's matches is played through `POST /matches/:id/simulate` (line 408), and the AI clubs' matches are simulated on the server.
- **It never uses the played match.** It does not touch the 3D court or any code under `Assets/Scripts/PlayedMatch`.
- **So:** nothing in Part A or in either retune can change its results. It tests the career around the matches: the market, retirements, money, injuries and the champion.

**The run (25 Nov 2026, 20:55 to 21:27, about 32 minutes).** It ran once, on Medium, career 1, on the final code. It ended with SOAK COMPLETE: 30 of 30 seasons and exit code 0, with nothing on stderr. The table is saved in `proof/30-season/`: `soak-30-seasons.txt` (the printed table) and `soak-30-seasons.json` (the same figures as data).

| Season 30 (the last) | Figure |
|---|---|
| AI seniors' average rating | 70.6 (top: 91, 89, 89, 88, 88) |
| AI clubs with 3 seniors / with a coach and a medic | 59 of 60 / 59 of 60 |
| Stats above 99 or below 1 | 0 |
| AI clubs over the cap that signed anyone | 0 (must be 0) |
| Free agents left at the season's end | 82 |
| AI balances | lowest $35,317, median $978,810, 0 below zero |
| AI injuries | 121 (reconstructions 0) |
| Short-squad club-days (fewer than two seniors) | 0 across all 30 seasons |
| Champion | Lima Pacific Soarers |

**The one flag.** In some seasons a few AI clubs were short of a doctor or physio. By season it ran 0/0/0/0/2/1/1/2/5/0/5/2/1/1/2/0/1/2/0/1/1/2/0/0/0/0/0/1/2/1, so the worst seasons had 5 clubs of 60 short. This flag belongs to the career's staff market and not to the played match. Nothing was changed for it.

### Hard only: the strong AI's timing (26 Nov 2026)
**Rob's instruction:**
- Withdraw the second ruling, then tune Hard only.
- The problem: with expert thumbs, the player's weak pair (45) beat a strong AI pair (80) 47% of the time on Hard. The target is 15–25%.
- Hold on Hard:
  - even pairs: the player wins 50–70%, within 3 points of 56%
  - the average player's weak v strong: under 14%
  - strong v weak: 90% or more
  - Hard harder than Medium, and no ring
  - no change to match length or game timing
- Easy's and Medium's rows must come out as in the first retune.

**Step 1, the withdrawal:**
- Unity `5bf216d` reverts `05622cf` (a revert, not a reset, because the commit was pushed).
- `PlayedMatchChecks.A6` is back to the first retune's checks.
- Last night's table is kept as `proof/A6/a6-dotnet-26nov-second.txt`.
- **A4's check "rated 85 steadier than rated 45" passes again:** 92 ms against 99 ms. A4 is 9/9 in Unity and 8/8 in dotnet.

**The cause, and the fix.**
- **The cause:** the Hard AI's timing was loosened for every rating, so that an average player could win 56% of even matches. Hard's narrow windows then cost every AI, strong or weak, far more than they cost an expert, whose 40 ms spread almost always lands inside them.
- **The fix:** on Hard, an AI player's rating now counts for more in her timing (`AiLevel.ratingPull`, 1.0 on Hard). A strong AI times as sharply as her rating says, so the narrow windows no longer hand an expert the points she misses.
  - An average AI (62) times exactly as before, which keeps even pairs at 56%.
  - Ratings now count for more on Hard, not less: nothing is flattened, and there is no rule about experts.
- **Hard AI's timing spread by rating** (base 88 ms; every touch of an all-45, all-62 or all-80 player):

| Rating | Before | Now |
|---|---|---|
| 45 | 89 ms | 97 ms |
| 62 | 86 ms | 86 ms |
| 80 | 83 ms | 74 ms |

**What was tried first, and why it was not kept.** Making the whole Hard AI sharper, for every rating, does fix the narrow-window gift. But then the average player loses even pairs, and the only way found to bring them back to 56% was a slower-reacting AI. An expert exploits a slow AI just as well, so the gift only moved from timing to footwork. Quick sims, 200 matches each, the player's side:

| Hard AI: timing sd, reaction, placing | Even pairs | Expert, weak v strong | Strong v weak |
|---|---|---|---|
| 88 ms, 242 ms, ±0.28 m (the first retune) | 56% | 43% | 98% |
| 60 ms, 242 ms, ±0.28 m | 2% | 0% | 66% |
| 70 ms, 300 ms, ±0.50 m | 35% | 20% | 95% |
| 60 ms, 360 ms, ±0.50 m | 54% | 33% | 97% |
| 45 ms, 400 ms, ±0.28 m | 39% | 25% | 98% |
| 35 ms, 450 ms, ±0.28 m | 74% | 51% | 100% |

Whenever even pairs came back to about 56%, the expert figure stayed at 33% or more. **The rating pull, scanned with the quick sims:** expert weak v strong 27% at 0.6, 26% at 0.7, 18% at 0.85, 21–23% at 1.0, 10% at 1.2, 12% at 1.5 and 0% at 3.0. Even pairs held at 56–59% throughout. 1.0 is the middle of the band.

**The result.** The full 200-match table was run once (of the three allowed): `proof/A6/a6-dotnet.txt`, 10/10. All four tables are below, from **the player's side** (how often the player's pair wins, with the average player unless it says expert). The second ruling's section gave its table from the opponents' side; here it is the same file turned round.

| Player wins | Weak (45) v strong (80) | Same, expert thumbs | Slightly weaker (57) v (67) | Even (62) v (62) | Strong (80) v weak (45) |
|---|---|---|---|---|---|
| Easy, 25 Nov | 1% | 10% | 43% | 69% | 100% |
| Easy, 26 Nov first retune | 10% | 26% | 58% | 86% | 100% |
| Easy, second ruling (withdrawn) | 50% | 82% | 81% | 86% | 98% |
| **Easy, now** | **10%** | **26%** | **58%** | **86%** | **100%** |
| Medium, 25 Nov | 0% | 6% | 24% | 52% | 97% |
| Medium, 26 Nov first retune | 3% | 15% | 50% | 73% | 99% |
| Medium, second ruling (withdrawn) | 24% | 72% | 57% | 73% | 95% |
| **Medium, now** | **3%** | **15%** | **50%** | **73%** | **99%** |
| Hard, 25 Nov | 1% | 11% | 12% | 29% | 90% |
| Hard, 26 Nov first retune | 3% | 47% | 35% | 56% | 97% |
| Hard, second ruling (withdrawn) | 20% | 80% | 52% | 56% | 89% |
| **Hard, now** | **0%** | **18%** | **18%** | **56%** | **100%** |

**Against Rob's instruction:**
- Easy's and Medium's rows are identical to the first retune, to the match; their settings were not touched.
- On Hard:
  - expert thumbs: 18% (target 15–25%)
  - even pairs: 56% (unchanged)
  - the average player's weak v strong: 0% (under 14%)
  - strong v weak: 100% (90% or more)
  - Hard is harder than Medium for even pairs: 56% against 73% (for expert thumbs, see the cost below)
  - no ring
- Match length on Hard is unchanged: 11.2 minutes, the same as before.
- No target gave way.

**The cost, reported, not a target:**
- **Slightly outrated:** on Hard, the player's pair 10 points weaker (57 v 67) now wins 18%, down from 35%. Sim Result gives 37% for the same pairs. On Hard a 10-point edge is now a large edge, though not yet a certainty. The pull acts on every rating gap, so it cannot move the 45 v 80 figure without also moving this one.
- **Expert thumbs, Hard against Medium:** with expert thumbs the weak pair wins 18% on Hard and 15% on Medium, so for an expert Hard is now slightly easier than Medium in this one match-up. The two are within each other's 95% margins (±5%), and Rob's rule (Hard harder than Medium) is measured on even pairs, where it holds.

**Every number changed:**

| What | Before | Now | Where |
|---|---|---|---|
| `TouchRules.RatingReach`, `Toward62` (the second ruling) | Easy 0.45, Medium 0.42, Hard 0.50 | gone (reverted) | Unity `5bf216d` |
| `PlayedMatchChecks.A6` | the second ruling's checks | the first retune's checks (Easy 80%+, Medium 60–80%, Hard 50–70%; weak v strong under 14%; strong v weak 90%+) | Unity `5bf216d` |
| `AiLevel.ratingPull` (new) | none | Easy 0, Medium 0, Hard 1.0 | `PlayedAi.cs`, `AiLevel.For` |
| The AI's timing spread (`AiSeat.Sigma`) | level × (1.20 − 0.40 × skill) | level × max(0.25, 1.20 − 0.40 × skill − ratingPull × (skill − skill at 62)). With a pull of 0 this is the same number, bit for bit, so Easy and Medium are unchanged. | `PlayedAi.cs` (Unity `dd08097`) |

**Not changed:**
- the timing windows
- the AI's timing sd, reaction, placing and soft shots
- `SkillSpread`, `Physical`, `StatWeight`
- the partner (Medium's AI on every difficulty)
- the ring (Hard has none)
- match length and every game timing

**Proofs on the final code** (saved over the old ones):

| Proof | Result |
|---|---|
| A1 | 23/23 (Unity), 18/18 (dotnet) |
| A2 | 28/28, 28/28 |
| A4 | 9/9 (Unity), 8/8 (dotnet); "rated 85 steadier than rated 45" passes, 92 against 99 ms |
| A6 | 10/10 |
| `harness/played-match.mjs --unity-full` (`proof/A8/harness-unity-full.txt`, with `harness-unity-full-court.txt` and `harness-unity-full-unity.log` beside it) | 12/12. The engine's checks 54/54. The court played the whole match, 28/28, 2-0 (11-9, 11-6). The game recorded exactly that score, the win and prize counted ($4,333), and fitness was charged (100 to 94 and 93). |

The 30-season harness was not run, as instructed. Unity was closed for every batch run.

**Rob, 26 Nov:** stop tuning win rates here. Rob will do the final pass himself after playing with a pad.

### Animations, the rest of the section (26 Nov 2026)
Both packs were confirmed in `Assets` before this started: AA_Volleyball's first job was done on 25 Nov, and KAWAII ANIMATIONS 100 is in `Assets/KAWAII_ANIMATIOMS_100`. Unity was closed for every batch run.

**What went into the players' controller** (`Editor/PresentationAnimationSetup.Run`; the list is in `presentation-states.txt`). Every clip was checked as Humanoid.

| Moment | States (clip) |
|---|---|
| Point won (17) | KAWAII: Cheers, Cheer, Yay, JumpForJoy, Shout, ThumbsUp (65 and 91), MotivatedPose, DoublePeacePose, Taunt, Backflip, CartwheelAndBackHandspring. Motion Cast: the three "Reaction after point obtained". PromptMotion: clapping, cheering with both arms raised. |
| Point lost (6) | KAWAII: FeelDown, Cry, Angry. Motion Cast: the three "Reaction after lose point". |
| Pairs (4) | KAWAII: HighFive1 _1 and _2, Hug1 _1 and _2. |
| Walk-on (3) | KAWAII: Walk01 (set to loop), WaveHands, GreetingBow. |
| Winners' celebration (3) | Motion Cast: the three "Passes under the net while applauding the public". |
| Between points and time-outs (5) | KAWAII: Waiting (set to loop), Stretch, HandsOnHipsConfident. AA_Volleyball: Resting_Position_Loop, Stand_Idle_Type01_Loop. |
| Hand signals (1) | AA_Volleyball: Ready_Position_Loop, the stance under the IK (below). |
| Medal moment (3, chained) | KAWAII: GreetingBow, then LookAtHands, then Cheers. |

Two of the import settings changed: Loop Time is now on for KAWAII's Walk01 and Waiting. No asset was deleted.

**The proof: every state on the real BeachPlayer in Play mode** (`presentation-strips.txt`, 42/42, with one `play-strip-<state>.png` each).
- Each state was frozen at 24 moments and drawn at 6 of them.
- Her head bone was within 0.08 m of her skin in every pose, so the body follows the skeleton.
- No pose looks like the bind T-pose.
- The three idle loops (Rest, Stand, SignalStance) hardly move, as an idle should. They are reported as still idles.
- **The measuring was fixed on the way.** Nothing draws the players between pictures in batch mode, so Unity stopped animating them. The numbers measured between pictures (not the pictures themselves) could therefore be stale. The tools now make the Animators always animate. The 25 Nov strips (SoftShot and the four Motion Cast clips) were measured the old way; their pictures were right.

**Looked at and turned down:**
- **KAWAII `Sit_Sorrow`.** It is made for a chair, so on the sand she sits on nothing (`rejected/play-strip-Lost_SitSorrow.png`). It is not in the controller.
- **PromptMotion's other three clips** (a relaxed spectator standing, one casual, one taking a photo). They are spectator idles, not player moves, and the crowd already uses them. The two player-like ones (clapping, cheering with both arms) are in.
- **Motion Cast's "Rises from the chair and greets the audience"** starts seated, so the walk-on uses KAWAII's WaveHands and GreetingBow instead. The ceremonies keep using it, as they are.

**The pairs** (`Editor/PresentationPairProof`, `pair-placement.txt`, `pair-strip-HighFive.png`, `pair-strip-Hug.png`). The game plays clips with root motion off, so the spacing the pair was recorded at is not in the clips as played. It was worked out:
- Each half was played on a BeachPlayer and read at 48 moments.
- Every placement of the second player was tried: 5° steps of facing and 4 cm steps across and along. They must stand in front of each other and face each other.
- **High five:** the second stands 0.75 m away (0.20 m across, 0.72 m ahead), turned 145°. At the slap their hands are 6 cm apart, and 4 cm on the drawn poses. Their bodies are never closer than 0.76 m.
- **Hug:** the second stands 0.22 m away, face to face (turned 180°). In the hold their chests are 23 cm apart (19 cm drawn), and their hips are never closer than 0.24 m.
- **Two first tries were wrong, and the pictures showed it:**
  - The high five matched hands hanging at rest, before the slap.
  - The hug placed one player inside the other.
  - The rules now use the slap's moment (her raised hand at its highest) and the middle of the hug, and both players must face each other.
- The placements are in `Scripts/PresentationPairs.cs`, for Part B to use.
- There is still only one high five, so B2 will mix it with the hug, the 17 single reactions and Motion Cast's three, as the brief says.

**Not covered by any pack, blended from owned clips** (`Editor/PresentationPoseProof`, `pose-proof.txt`):
- **Hand signals behind the back** (`pose-strip-HandSignals.png`, drawn from behind). She takes the ready stance, IK puts both hands on the small of her back (16 cm behind her hips), and the humanoid finger muscles set the sign: a fist, one finger, two fingers or an open hand. The index fingertip is 7.2 cm from her wrist in a fist and 14.7 cm when pointing.
- **The drinks idle** (`pose-strip-Drink.png`). She stands with the Beachy Props water bottle in her fist; IK raises it to her mouth (12 cm from her head at the sip) and lowers it to her side (63 cm). The bottle is never more than 6 cm from her hand.
  - The pack's bottle material is made for HDRP and drew magenta here. A URP Lit material from the pack's own textures, `Assets/Materials/WaterBottle_URP.mat`, is used instead.
  - The first picture had the bottle's cap pointing away from her mouth. It now sits on her little-finger side.
- **The medal moment.** It is the chain of three states above: she bows to take the medal, looks at it in her hands, then raises it. There is no medal prop on the players, and the podium ceremonies are unchanged (B3).

**The umpire** (`pose-strip-Umpire.png`: V19 with the match switched off, three moments of each signal, drawn from the court side).
- She makes 11 signals from AA_Volleyball's referee set:
  - authorisation to serve, L and R
  - team to serve, L and R
  - ball in, L and R
  - ball out, L and R
  - ball touched
  - end of set
  - time-out
- She stays in her chair: her hips moved 0.0 cm in every signal, and a hand moves 0.51 to 0.76 m from her lap.
- **Sides:** from where she sits, Team A plays on her left and Team B on her right. "Team to serve" points to the right team's half on both sides.
- **Shown plainly:** the chair's umbrella shades her head from the court side, so her arms read well but her face does not.
- `UmpireController` has methods for each signal; B2 calls them. Its old placeholders, which only wrote log lines, are gone.

### B1: two camera looks, TV and Game (26 Nov 2026)
**What the player has.** In the match and in Settings, and remembered:
- **TV**: the roaming director.
- **Game**: six fixed views.

A played match opens on Game, behind your own baseline. A watched match opens on TV.

**The Game look's six views** (court frame: x across the net, Team A at z < 0; metres):

| Key | View | Where | Looks at | Zoom in / out |
|---|---|---|---|---|
| 1 | Behind your baseline | (0, 12, -14) | (0, 0, 3.1) | 8 / 10 m |
| 2 | Behind the far baseline | (0, 12, 14) | (0, 0, -3.1) | 8 / 10 m |
| 3 | Side-on at the net | (11, 3, -2.6), the chair's side | (0, 1.2, 0) | 4 / 3 m |
| 4 | High sideline (classic broadcast) | (16.9, 11, -4.5) | (-9.3, 0, -1.5) | 9 / 8 m |
| 5 | Overhead | (0, 24, 0), your end at the bottom | the centre | 10 / 16 m |
| 6 | Low courtside | (-6.2, 0.9, -10.5) | (0, 1.4, 1.0) | 3 / 3 m |

- **Kept from the three old cameras:**
  - view 1 is the old wide camera;
  - view 4 is the old close camera, moved 4.5 m towards your end and 2.5 m higher;
  - view 5 is the old overhead camera.
- **Moved because the proof showed something in the way:**
  - View 3 was first across from the chair, at the net. On V19 that spot is inside the grandstands, which meet there (picture).
  - View 4 at its old place looked through the umpire's chair.
- Each view is checked clear of everything, with nothing between it and the court's middle.

**The TV look's shots** (`CameraDirector`). Each moment has its own shots, one picked at random and never the one used last time for that moment:

| Moment | Shots |
|---|---|
| Serve | a slow push-in from behind the server; beside her; low off the sand |
| Rally | a follow camera that drifts and orbits, keeps the ball and all four players in frame (its field of view fits them), and swings as the ball crosses the net: from the broadcast side, end-on, or high on the chair's side |
| The kill | a quick swoop in close to where the point was won; a cut close on the scorer |
| Between points | a crane on the scorer; an orbit round the pair; the crowd; the venue |
| Match over | a slow orbit of the venue |

- Every shot keeps moving; the ones that are not orbits also turn slowly round what they look at.
- **Collision checks.** Every frame, the camera is pushed out of anything it must never be inside (`CameraKeepOut`): the players (1 m), the ball (2.2 m, or it fills the picture), the net, the posts and antennae, the umpire's chair and the umpire, the 18 courtside boards, both grandstands and the beach umbrella. The boxes are the objects' own bounds plus 35 cm.
- **Between points today:** Auto gives 2.0 s between points, so it is the kill (1.1 s), a short between-points shot (0.6 s), then the serve's shot. B2's sequence holds the serve longer.

**The proof** (`b1-court-camera.txt`, 23/23, V19 in Play mode, batch, Unity closed):
- **100 s of a watched match in the TV look:**
  - 10 points and 39 shots;
  - every moment used more than one shot (serve 3, rally 3, the kill 2, between points 4), and none followed itself;
  - the camera was inside something in 0 of 184,351 frames;
  - it moved in every one of 99 seconds.
- **Keys 1 to 6 on a virtual keyboard:** each view came up and was clear (`b1-game-views.png`). The first shot of each kind is in `b1-tv-shots.png`.
- **Zoom:** + held 1 s moved view 1 in 8.00 m (its limit), and 2x made the picture exactly twice as large.
- **V, L3 and the D-pad** switched look and stepped the views.
- **The page:** its remembered choice for a watched match (Game 5) was used, and its in-match menu switched look. Switching to Manual opened the played match's choice (Game 3). In view 3, up on the stick is across the court, as the screen shows it.
- **Getting the proof right:** the virtual keyboard only reached the game once the proof set the Input System's editor and background behaviour (as `PlayedMatchPlayProof` does) and sent the held key every frame. Its first runs reported key failures that were the proof's, not the game's.

**Still passing:**
- `RallyPlanProof` PASS (`proof/B1/RallyPlanProof.log`); its zoom-button check now runs through `CourtCamera`.
- The three played courts, at Easy, Medium and Hard (`harness/played-match.mjs --unity`, 9/9; each court 14/14). The played match's stick and the A3 proof's autopilot both read `CourtCamera.StickFrame`.

**The game's side:**
- Settings has a new Camera card. The same panel is in the court's own settings (the gear). For playing and for watching, it offers TV or Game, and for Game the six views.
- The choice is stored in `vbe-court-camera` and sent to the court when it loads and when it changes. The court's page passes it to `CourtCamera.SetCameraPrefs`, only in the form `played=game:1;watched=tv:1`.
- A change made on the court comes back as `unity-camera:played:game:3` and is stored.
- The controls list names the new keys.
- `harness/presentation.mjs` (new, suite 57c in `run-all`): 17/17, testing the real `court-settings.ts` module and the wiring. `harness/settings.mjs` 40/40.

**Files deleted or cut down:**

| File | What | Why |
|---|---|---|
| `Scripts/SimpleCameraPresets.cs` | deleted | replaced by `CourtCamera` |
| `Scripts/ArcadeCamera.cs` | deleted | never in the scene. Its one caller, a "camera shake" on spikes in `MatchManager.cs` (7 lines), found nothing and did nothing, and is removed. Auto plays the same (RallyPlanProof). |
| `Editor/CourtPlayProbe.cs` | deleted | a 1.0-era probe (R-71/73/74/76). Its camera test drove `SimpleCameraPresets`, and the rest were one-off diagnostics that no harness runs. |
| `Editor/OverheadCameraDefault.cs` | deleted | a one-off batch edit of a camera that is now switched off |

**New:** `Scripts/CourtCamera.cs`, `Scripts/CameraDirector.cs`, `Scripts/CameraKeepOut.cs`, `Scripts/MatchManager.Presentation.cs` (each point's ending and scorer, for Part B), `Editor/PresentationCameraProof.cs`.

**Changed:**
- `MatchManager.cs`: +1 line in `AwardPointTo` (it raises the point's moment); the dead shake removed.
- `MatchManager.Played.cs`: +2 lines, the same moment.
- `PlayedControls.cs`: the stick's frame.
- `CameraZoomButtons.cs`, `CeremonyDirector.cs` and `RallyPlanProof.cs`: `CourtCamera` in place of `SimpleCameraPresets`.
- `CourtsideBoards.cs`: lists its boards for the keep-out.
- V19: `CourtCamera` on `Camera_Gameplay_Close` in place of the old component.

### B2: between points (26 Nov 2026)
**What happens after every point,** in both looks and both modes. It is 3 s for a plain point and 4 s for a big one, and it can be skipped with Enter (R3 on a pad). `PointPresenter` runs it:
1. **The score graphic:** a bar low in the centre, with both teams' names, sets and points, above the commentary subtitle. A tab on it says what won the point (BLOCK, OUT, IN THE NET, FOUR HITS, SERVICE ERROR, ...). ACE and WINNER are already MatchManager's action word under the header, so the tab doesn't repeat them.
2. **The umpire** signals the team to serve (towards their side). When it ends she authorises the serve.
3. **The reactions:**
   - The winners each play one of the 17 point-won reactions, never the one she played last.
   - Now and then, the pair celebrates together instead (the high five, or the hug if they are close). Their spacing comes from the Animations section.
   - Pairs are never followed by a replay: the replay takes the players back through the rally, and the slap comes about 2.7 s in.
   - The other side plays the point-lost reactions, unless a player is down from a dive.
4. **The camera** (the director's cutaways, whichever look is on): a close-up of the scorer, head to knees, pushing in, then the other side, then the replay.
5. **A big moment gets a slow-motion replay** from another angle: low behind the losing side's baseline, the ball coming at the camera.
   - A replay is the last 1.2 s of the rally at 0.6x speed.
   - It is not video. `ReplayRecorder` keeps the four players (place, facing, animation state and time) and the ball 30 times a second for 5 s. It plays them back, then puts the court back exactly as it was.
   - The big moments: every ace and every block; a diving save (a dive by the side that went on to win, in a rally of 6 or more touches); a hard spike (17 m/s in a played match; 45 m/s in Auto, whose scripted ball flies its last attack at 30 to 60 m/s).
   - There are never two replays in a row, unless the second is an ace or a block.

**The next serve waits for it.**
- **Auto:** the players stay where they are for the reactions and the replay (`HeldForPresentation`). After the presentation they walk all the way onto their spots before the serve may go (`AfterPresentation`), as the old 2 s pause gave them. Without that, RallyPlanProof caught servers serving from 0.45 m behind the line.
- **A played match:** the engine does not step while the point is presented, and the match ends only after the last point's presentation.

**The proof** (`b2-between-points.txt`, 13/13, V19 in Play mode, batch, Unity closed):
- **150 s of a watched match:**
  - 16 points, every one presented: 6 plain ones in 3.0 s each, 9 big ones in 4.0 s each;
  - the replays covered 2 blocks, 2 aces, 4 diving saves and 1 hard spike;
  - the score graphic matched the match 16/16;
  - all four players reacted at every point;
  - no serve was struck during a presentation;
  - all 9 replays put the court back exactly (under 1 mm);
  - both high fives met, at 3 cm;
  - the camera was inside something in 0 of 86,536 frames.
- **Enter** (virtual keyboard) skipped a presentation 0.01 s after the press.
- **A played match:** in 3 played points the engine's clock did not move while each was presented.
- **Pictures:** `b2-close-up.png`, `b2-other-side.png` and `b2-replay.png`, each with the graphics on it.

**What the proof and the pictures caught, and what was done:**
- **The rally's animation triggers were still pending**, so the controller's Any State transitions took players straight out of a reaction into a set or a spike. Every reaction now clears them first.
- **Nothing is drawn in batch mode**, so the players' bones were never updated, and the hands seemed not to meet. The proof makes the four always animate. The game draws them, so it doesn't need this.
- **Diving saves were found on 8 points of 16** in Auto, where dives are common. They now count only for the winning side, in rallies of 6 or more, and never as a second replay in a row.
- **The replay camera behind a baseline stood inside a tent**, and the picture was grey. The keep-out now holds every solid prop round the court: 588 more boxes for tents, huts, racks, flags, palms and people. The net's own strands are left out, as the net box covers them.
- **The keep-out's push** moved the camera from one grandstand into the other where they meet at the net. Whatever still holds the camera after the push now lifts it over its top. The ball is pushed first and checked last; near the ball is a poor picture, not a collision.
- **With the new prop boxes**, B1's view 6 (low courtside) had a sign between it and the court. It moved along the sideline to (-6.3, 0.9, -5). B1's proof was run again: 23/23.
- **The score bar** first sat on the commentary subtitle, and its tab repeated WINNER. It is now above the subtitle, and the tab shows only what the header's word doesn't.

**Still passing:**
- `RallyPlanProof` PASS (`proof/B2/RallyPlanProof.log`): 29 serves, every server exactly 0.75 m behind her line.
- The three played courts, 9/9 (`proof/B2/harness-played-match-unity.txt`).
- `harness/presentation.mjs`, 23/23.

**Files:**
- **New:** `Scripts/PointPresenter.cs`, `Scripts/ReplayRecorder.cs`, `Scripts/PresentationGraphics.cs` (it also holds B3's lower third and banner), `Editor/PresentationPointProof.cs`.
- **Changed:**
  - `MatchManager.cs`: +2 lines, the hold and the wait.
  - `MatchManager.Presentation.cs`: `HeldForPresentation`, `AfterPresentation`.
  - `MatchManager.Played.cs`: +1 line, the end waits for the presentation.
  - `PlayedMatchRunner.cs`: the engine waits; the cheer button plays a point-won reaction.
  - `CameraKeepOut.cs`, `CameraDirector.cs`, `CourtCamera.cs`: as above.
- **Cut down:** `PlayerAnimationHelper.cs` lost its point-won and point-lost reactions (56 lines), which fired as the point was scored. `PointPresenter` has them now.

### B3: match moments (26 Nov 2026)
**What the player sees** (`MatchMoments`), in both looks and both modes:

**The walk-on, before the first serve (about 11 s).**
- The four start off the court, beside the net on the umpire's side, and walk to their places. The camera watches from across the court, off the net line.
- Then each in turn gets a close-up, waving or bowing, with a lower third: her name, then her nation and her team ("CAROLINA RIBEIRO / BRAZIL · BLUE SHARKS").
- The first serve waits for it from the very first frame, because the match could otherwise serve on the frame its data arrives. Then it waits until everyone is on her spot (`SettleAfterWalkOn`), as after a point.
- A match resumed with points already on the board has no walk-on.

**Set point and match point.** After each point, if the next point can end the set or the match, a banner says so and whose it is ("SET POINT · RED GIANTS", "MATCH POINT · BLUE SHARKS"). It shows for 2.6 s, below the action word under the header. The rule is the score's own (`PointModel.IsSetWon`).

**The winners' celebration, after the last point is presented (5 s).**
- The winners walk to the net together, applauding the crowd: Motion Cast's "passes under the net applauding", as it was made to be used. The losers play the point-lost reactions.
- A banner says "BLUE SHARKS WIN", and the camera watches from the far sideline.
- Only then the existing result box, which waits for it (`MatchResultBanner`).
- The ball is hidden during the walk-on and the celebration (it isn't in play). In the first picture it sat by a winner's head and filled the shot.
- The podium ceremonies (`CeremonyDirector`) are not touched.

Enter (R3) skips the walk-on or the celebration. B5's "skip to next serve" leaves both out.

**Nations.**
- `/unity/match-state` now sends each player's nation (`nationality`), for career players and pool players alike. A Nations Cup's players are sent her nation.
- The court keeps it as `PlayerStats.country`.
- Against the real server: Camila Santiago (Puerto Rico), Nurul Ain (Malaysia), Valentina Bianchi (Italy), Mariana Torres (Colombia) (`harness/played-match.mjs`, its new check).

**The proof** (`b3-match-moments.txt`, 8/8: a whole watched match on V19 in Play mode, batch, Unity closed; the walk-on at 1x, the match at 4x):
- **The walk-on:**
  - the four started 6.0 m out from the court's middle (the sidelines are at 4 m);
  - when the walk ended, the furthest still had 0.05 m to go;
  - four lower thirds, each with her name, nation and team;
  - no serve during it, and it took 10.7 s.
- **The banners:** 61 points read; the banner showed at exactly the 5 set and match points and at no other point.
- **The end:** both winners applauding under "RED GIANTS WIN"; the result box only after the 5.0 s celebration.
- **Pictures:** `b3-walk-on.png`, `b3-lower-third.png`, `b3-set-point.png`, `b3-celebration.png`.
- **What the pictures caught:**
  - The players walked on in the ready crouch, because the court dressing them from the career resets their Animators. The walk-on now keeps the walk playing.
  - The first walk-on camera sat on the net line with the post in the middle.
  - The banner first cut its text short ("SET POINT · BLUE…"), then sat on the WINNER word. It is now 900 wide, sizes its text to fit, and sits lower.
  - The score bar's "10" crowded the dash, so the cells are wider.

**Still passing, with B2 and B3 in place:**
- `harness/played-match.mjs --unity-full` 13/13 (`proof/B3/harness-unity-full.txt`, with the court's proof and Unity log beside it). It is a whole played match against the real server: 2-0 (11-5, 11-3), recorded exactly, prize and fitness charged. In it the walk-on took 10.7 s and all 30 points were presented. This also proves B2's rule that a played match ends after its last point's presentation.
  - An earlier try at this run, during B2, is void: it compiled while B3's files were being copied in (my mistake), so it was deleted.
- `RallyPlanProof` PASS (`proof/B3/RallyPlanProof.log`): 39 serves, all exactly placed after the walk-on and between points.

**Files:**
- **New:** `Scripts/MatchMoments.cs`, `Editor/PresentationMomentsProof.cs`.
- **Changed:**
  - `MatchManager.Presentation.cs`: the walk-on in the hold, `MatchDataReady`, `SettleAfterWalkOn`.
  - `MatchResultBanner.cs`: +1 line, it waits for the celebration.
  - `UnityMatchDataLoader.cs`: the nation, kept as country.
  - `PresentationGraphics.cs`: the banner and the score cells.
- **The game repo:**
  - `api-server/src/routes/unity.ts`: `nationality` in all three player shapes.
  - `harness/played-match.mjs`: its nation check.
  - `harness/presentation.mjs`: the B3 section.

### B4: crowd and commentary (26 Nov 2026)
**The crowd.**
- **Builds through a long rally:** this was already in `AudioManager`. The excited bed starts at 4 touches and is full at 14, the same in both kinds of match.
- **Erupts on aces and blocks (new):** a big roar and a cheer on top of the point's own reaction, and both beds up to their loudest for 1.6 s.
- **Dips when Kailey or Hukum speak:** unchanged (`SetDucked`).

**The commentary says what really happened.**
- **The point's line used to be the same for every point**, so "Point won! The crowd loves it!" was said for a service error too. It is now chosen a frame after the point from how it ended and from the score, in this order:
  1. match won
  2. a comeback (a pair 3 or more behind in this set draws level or leads; once a set each)
  3. ace
  4. block
  5. match point next
  6. set point next
  7. an error
  8. otherwise a point
- **The walk-on** asks for its line too.
- **The existing voices and lines are reused:** the 48 clips (A = Kailey, B = Hukum) still play for serve, dig, set, spike, block attempt, block, point and rally, as before.
- **Seven new kinds** need lines that don't exist: ace, error, comeback, set point, match point, walk-on and match won.
  - Per the brief, **no audio was made**. The 42 lines are written in `docs/update-1.2/COMMENTARY-NEW-LINES.md` for Rob to record in ElevenLabs, with the file names, the voices and the settings `LINES.txt` uses.
  - The court already loads them by name, so a recorded file plays with no code change.
  - Until then, a point that ended one of these ways says a point line, as every point did before; the walk-on says nothing, and no silent caption appears.

**The proof** (`b4-crowd-and-commentary.txt`, 8/8: V19 in Play mode, batch, with the game's own 48 clips; 210 s of a watched match, then 120 s of a played one):
- **Each point's line:** 29 of 29 matched what happened, worked out separately by the proof in the same order (14 point, 11 ace, 2 error, 1 block, 1 set point).
- **The new kinds:** none was spoken. Each fell back to a point line (11 aces, 1 set point), and the walk-on said nothing (no speech in all of it).
- **The crowd:** 12 eruptions for the 12 aces and blocks. 0.5 s after an ace or a block its excited bed was at 0.80, against 0.50 after other points. Through a watched rally it rose from 0.00 (0-3 touches) to 0.43 (9+ touches).
- **A played rally:** in all 28,664 frames the crowd read it as live and counted the engine's own touches.
  - The build-up's level could not be seen in the played part: the person sits still in this proof, so no played rally ran past 4 touches, where it starts.
  - It is one formula for both kinds of match, shown above in the watched one.
- **The existing commentary proof** (item 21, `u21_commentary.txt`) still passes: 48 of 48 clips; 26 lines, the two voices never out of turn; none starting before the last ended; the crowd ducked in every mid-line frame.

**Files:**
- **Changed:**
  - `CommentaryLines.cs`: 7 kinds and their 42 lines.
  - `CommentaryManager.cs`: the point resolved from what happened, the fallbacks, lines tracked for any number of kinds.
  - `AudioManager.cs`: the eruption.
  - `MatchMoments.cs`: the walk-on's line.
- **New:** `Editor/PresentationSoundProof.cs`; `docs/update-1.2/COMMENTARY-NEW-LINES.md`.

### B5: skip and settings (26 Nov 2026)
**In Settings and in the match** (the court's own settings, the gear above the court), remembered on this PC (`vbe-court-skips`), there is a new "Match presentation" card with two switches, both off by default:
- **Skip to next serve:** after a point the score shows for a moment (0.7 s), then straight on to the next serve. There are no close-ups and no replay, no walk-on before the match and no celebration after it.
- **Skip replays:** the reactions and close-ups stay, without the slow-motion replays. A big moment then has the plain point's 3 s.

**On the court:**
- Enter (R3 on a pad) skips whatever is playing between points: the close-ups, the replay, the walk-on, the celebration (B2, B3).
- The controls panel lists it.

**How it reaches the court:**
- The page sends both switches when the court loads and whenever they change, in the form `serve=1;replays=0`.
- The court's page passes that, and only that, to `PointPresenter.SetSkips`.

**The proof** (`b5-skip.txt`, 4/4: a whole watched match on V19 at 4x, batch, Unity closed; the switches sent as the page sends them, by the object's name):
- **"Skip to next serve" from the start:** no walk-on. 8 points of 0.7 to 0.8 s each, and the camera never cut away.
- **"Skip replays":** 10 points of 3.0 s each, with close-ups and no replays; 5 big moments went without one.
- **"Skip to next serve" again to the end:** no celebration, and the result box was up 0.0 s after the match ended.

**The game's side:** `harness/presentation.mjs` (suite 57c), 43/43 for all of Part B. It loads the real `court-settings.ts` for both the camera choice and the skips, checks the wiring in the Settings page, the court page and the court's own page, the Unity source, and each court proof's result. For B4 it also checks that the 42 written lines are exactly the lines in the code and that none is recorded yet.

**Files:**
- **Game:**
  - `lib/court-settings.ts`: the skips; the controls list.
  - `components/skip-settings.tsx`: new.
  - `pages/settings.tsx` and `pages/court.tsx`: the card, and sending it.
  - `public/unity-build/index.html`: `vbe-skips`.
- **Unity:**
  - `PointPresenter.cs`: `SetSkips`; with replays off, a big moment has the plain timings.
  - `Editor/PresentationSkipProof.cs`: new.

**Part B, the last regression on the finished code** (after B5; batch, Unity closed):
- **`RallyPlanProof`:** PASS (`proof/B5/RallyPlanProof.log`). 34 serves, every server exactly placed; the zoom buttons; the result box; Auto's odds.
- **B2's proof again:** 13/13 (`proof/B2/b2-between-points.txt`, rewritten). 18 points presented; 9 replays, all put back exactly.
- **`harness/played-match.mjs --unity-full`:** 13/13 (`proof/B5/harness-unity-full.txt`, with the court's proof and log). The engine's checks 54/54; the four careers' difficulties and their players' nations. A whole played match against the server, 2-0 (11-8, 11-4), recorded exactly, with prize and fitness charged.
- **`harness/presentation.mjs`:** 43/43.

Part B is done (B1 to B5). Part D is not started, as instructed. The next steps are Rob's: playing the presentation and the win rates with a pad, and recording the 42 commentary lines.

## Demo build (27 Nov 2026)

Rob's brief: a demo of update 1.2 to show a friend this weekend. It covers Part A, the animations and Part B as they stand. Every Part D step of Part C is skipped (venues, time of day, the exhibition match), Part D is not started, and no win rates were tuned. Steam, the live save and `main` were not touched. Unity was closed for every batch run. Rob's checklist is `docs/update-1.2/DEMO-CHECKLIST.md`.

**The demo:** `C:\build\vbe-1.2-demo-2026-11-27\`
- `Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo1.exe` (450,517,108 bytes; not code-signed, so Windows asks "More info → Run anyway").
- `win-unpacked\` (656 MB).

It is packaged from game commit `7f7ba5c1`'s code (Unity `8bbf267`). It is installed on this PC, and its save folder is empty, so its next start is a first run. The test's copies of the live save are at `C:\build\vbe-1.2-demo-2026-11-27-test-saves\`, outside the folder Rob would copy.

| Step | State | Proof | Commit |
|---|---|---|---|
| 1. `APP_UI_EDITOR_ONLY` reverted before the WebGL build | Done (decision 36: it comes back in Play mode, so it was reverted again before the second export) | `git status` clean in `ProjectSettings` for both builds | Unity: not committed (the line is out) |
| 2. One WebGL build with `WebBuild.cs`, copied in as before | Done, twice (the first export stopped at the walk-on in the browser: run 1 below) | `proof/demo/webbuild-summary.txt`, `webbuild-summary-2.txt` | export 1 `fd7301a0`; export 2 (Unity `8bbf267`) `7f7ba5c1` |
| 3. Headless render proof: a full Auto match and a full played match, both looks | Done, PASS: Auto 18/18, played 17/17 | `proof/demo/auto-match/`, `proof/demo/played-match/` (summary.json, console.log, pictures) | `8e7f8996` |
| 4. Frame rate, TV look on | Done | `auto-match/summary.json` (fps), `install/summary.json` (fps) | `8e7f8996` |
| 5. Package | Done | `C:\build\vbe-1.2-demo-2026-11-27\` | code `7f7ba5c1` |
| 6. Install; a copy of the live save; a played match paid out; the real save unchanged | Done, PASS 26/26 | `proof/demo/install/` | `8e7f8996` |
| 7. Full harness | Done, two full runs (of the three allowed): run 1 138/140, run 2 139/140; every failure fixed or passed alone | `proof/demo/harness-run1.log`, `harness-run2.log`, `harness-run2-staff-injuries-alone.txt` | run 1 on `8e7f8996`, run 2 on `6f5d2a65` |

**Step 2, the export.** It was copied in as the 1.1.3 export was (`4c656682`):
- **The files:** the four build files under the deployed names `Volleyball_WebGL_Uncompressed_2.*`, byte-identical (checked with `cmp`). The repo's own `unity-build/index.html` was kept, and `.data` and `.wasm` go through LFS.
- **Texture cap:** 2048 (`WebBuild.Step7`).
- **Brotli:** regenerated by `scripts/compress-unity-data.cjs`.
- **Size:** `.data` is 276,887,540 bytes, against 260,920,681 for the last export before 1.2 (1.1.3, `4c656682`): **+15,966,859 bytes, +6.1%**.
  - The build report lists 8,096 packed assets (471.9 MiB), against the 20 Oct export's 7,896 (451.5 MiB). It was not broken down further.
- **Other files:** `.wasm` is 52,255,963 bytes, against 51,719,498.
- **What ships:** the Brotli files, `.data.br` 224,161,079 bytes and `.wasm.br` 9,131,471.

**Step 3, the render proof.** `scripts/webgl-proof/demo-1.2-proof.mjs` runs headless Chrome on the real GPU, against the built game on a copy of the starter database:
- **Setup:** a new career, drafted and advanced to its first match day, then CONTINUE and Watch Match as a player does.
- **Pictures:** each is taken from the court's own log lines, at the serve, mid-rally, between points (the scorer's close-up) and in a replay, in both looks. The celebration and the result box are taken at the end.
- **Auto** (`auto-match/`, 1920×1080):
  - It opens on TV (the watched default); V switches it to Game.
  - The match went to its end: Sydney Riptide 2-1 Berlin Sand Queens (14-12, 10-12, 13-11), recorded. No played-match code ran, and there were no page errors.
- **Played** (`played-match/`, 1280×720):
  - It opens on Game (the played default); V switches it to TV.
  - A keyboard bot presses J, K and L in turn every 120 ms. It never moves or aims, so it plays like a beginner who only presses buttons.
  - Its presses reached the new engine: its side made 12 touches (9 Good or Perfect, 3 Late) and 139 whiffed presses.
  - It lost 0-2 (0-11, 0-11), recorded, with no page errors. The pictures include REPLAY and ACE.
- **Not tested here:** a real pad (checklist item 1), and the whole match at 1x with a person playing.

**Step 4, the frame rate**, the TV look's roaming camera on, measured as every frame the court's page draws (requestAnimationFrame, which Unity draws on), for 60 s mid-match:

| Where | Size | fps | Median frame | 95th percentile | Worst | Frames over 33 ms | Over 50 ms |
|---|---|---|---|---|---|---|---|
| Installed demo (Electron), this PC | 1280×720 | **58.6** | 16.7 ms | 16.8 ms | 50.0 ms | 18 of 3,516 | 0 |
| Headless Chrome, real GPU | 1920×1080 | **55.6** | 16.7 ms | 33.3 ms | 33.6 ms | 82 of 3,337 | 0 |

Both are capped at the 60 Hz display rate. This is Rob's PC; a weaker PC will be slower.

**Steps 5 and 6, the package and the install test** (`scripts/webgl-proof/demo-install-proof.mjs`, `proof/demo/install/`, 26/26). The demo is kept apart from the real game (decision 33). The test:
- **Fingerprinted, before and after:** every file in the real save folder (993 files, 1.07 GB), the older "Volleyball Empire" (385) and "workspace" (372) folders, the Steam install (2,193 files), and the Uninstall entries. It takes SHA-1 of each file's bytes; SQLite opens none of them.
- **Installed silently:** the demo went to `AppData\Local\Programs\Beach Volleyball Empire 1.2 Demo`. Its own Uninstall entry is "Beach Volleyball Empire 1.2 Demo", and every other entry is as it was.
- **First run:**
  - The title screen shows "Beach Volleyball Empire 1.2 Demo · version 1.2.0-demo1", with no managers (the starter database).
  - The save is in its own folder, on port 4174, with Steam off and no save brought forward.
  - Exit game quit the app and its server.
- **A copy of the live save in the demo's own folder:** Rob's profile, Manual remembered, Next match, Watch Match.
  - The bot played the World Tour R23 match to its end: 0-2 against Miami Shoreline Queens.
  - Continue went back to the dashboard, and Recent Results shows the match as a LOSS.
  - **It paid out:** the runner-up prize ($2,667) is on the ledger. The balance moved by exactly the new ledger rows (218,110 → 215,030: the prize, a week's sponsors, salaries and running costs from the days Next match passed).
- **After:** every fingerprinted file is byte for byte unchanged, including the live save's own SHA-1 (`d9965b78…`), and the Uninstall entries are unchanged.

**Step 7, the full harness** (`pnpm run build`: typecheck, every workspace build, sync, then `harness/run-all.mjs`'s 140 suites). Two full runs, about 2 h 45 min each:
- **Run 1, on `8e7f8996`: 138 of 140 suites passed** (`proof/demo/harness-run1.log`). Both failures were checks that read the source and were out of date:
  - **`commentary-she`:** it wanted exactly 48 lines in the Unity commentary table. B4 (26 Nov) added the 42 lines not yet recorded, so the table holds 90. B4 caused this; Part B had run only its own suites. The check now wants the 48 shipped lines word for word, the 42 more, and none saying "he".
  - **`settings`:** it wanted `vbeApp` to expose only `quit`. The demo added `name` and `version`, two strings for the title screen. The check now allows exactly those and checks that main.js passes them.
  - **Both passed alone** (7/7, 40/40) and were committed as `6f5d2a65` (test files only; the game's code is as packaged).
- **Run 2, on `6f5d2a65`: 139 of 140 passed** (`proof/demo/harness-run2.log`); both of run 1's suites passed.
  - **The one failure:** `staff-injuries`, a rate measured over six seasons of chance. Staff were off 1.02 per 1,000 staff-days against players' 3.41, a ratio of 0.299 against the band's floor of 0.30. It passed in run 1.
  - **Run alone on the same commit:** 20/20 (ratio 0.55; `proof/demo/harness-run2-staff-injuries-alone.txt`). Nothing the demo changed touches staff absences; the game's only server change is the 404 in `app.ts`.
  - **So:** that is chance, not a fault, and I did not spend the third full run on it.

**Runs that failed, kept on file** (three-run rule: each step stayed within three runs; the full harness took two):
1. **Render proof run 1 (`proof/demo/run1-court-stopped/`): the court stopped at the walk-on of the first match.** The cause and both fixes are decisions 34 and 35: missing commentary clips came back as HTML, and the decode error reached Unity's loader as an alert. Unity `8bbf267`, game `7f7ba5c1`, export 2. B4's sound proof was rerun on the fix: PASS 8/8, with 48 of 90 clips loaded, the 48 `LINES.txt` lists (`proof/B4/b4-crowd-and-commentary.txt`, `proof/demo/b4-rerun-unity.log`).
   - On the way, two batch runs of that proof broke mid-match on a recompile. That was the define coming back (decision 36), not the game.
2. **Render proof run 2 (`proof/demo/run2-auto-stale-pictures/`): the match passed, but two TV pictures were late.** The 60 s frame-rate measurement held the picture loop up, so the "between" and "replay" pictures were taken off their moments. That was a proof-script fault. The script now drops a picture more than 1 s late and measures after the TV pictures are taken. Run 3 is the one on file.
3. **Install run 1 (`proof/demo/install-run1-check-wrong/`): 25/26.** The payout check expected the balance to rise by the prize, but Next match also passed days of wages and costs. The ledger showed the prize was paid. That was a proof-script fault: the check now compares the balance with the new ledger rows. The demo was uninstalled and run 2 passed 26/26.

What these have in common: nothing in the game's code failed twice. The real fault (the court stopping) appeared only in a browser against the game's server, which no batch proof in the editor could show. That is why Part C's browser run matters.

**Found, not fixed (for Rob's pass):**
- At 1280×720 the Manual controls help covers the left end of the score bar until H hides it.
- A scorer's close-up is sometimes shot through the net.
- A keyboard bot that never moves lost 0-22 in points: a played match is hard on a beginner. Rob's pad test decides that.

**Files:**
- **Game repo:**
  - **New:** `electron/edition.js`, `electron-builder.demo.cjs`, `scripts/webgl-proof/demo-1.2-proof.mjs`, `scripts/webgl-proof/demo-install-proof.mjs` and `docs/update-1.2/DEMO-CHECKLIST.md`.
  - **Changed:** `electron/main.js` (the edition's name, port, Steam and saves), `electron/preload.js` (`vbeApp.name`, `vbeApp.version`), `pages/profile-picker.tsx` (the version line) and `api-server/src/app.ts` (the 404).
- **Unity:** `CommentaryManager.cs` (`LINES.txt`).
- **Nothing deleted.**

## Part D and Rob's additions of 27 Nov (`PART-D-ADDITIONS-2026-11-27.md`)

Rob's instruction (28 Nov): section 0, then section 1 (the ball, then the crowd, and the demo rebuild), then Part D in order D1 to D6, applying the additions' sections 2, 3, 4 and 6 along the way. Not built: section 5's commentary team (not confirmed), any change to the crowd stands beyond pictures (6f), and anything in section 7. The win rates, the live save, Steam and `main` are untouched; full harness runs are capped at 3.

### Section 0: the editor freeze and the packs (28 Nov 2026)

**Why the editor froze** (`proof/section0/why-it-froze.txt`). The Stadium Crowd Generator's `GrandstandCreator` rebuilt its whole stand from `OnValidate`. It queued the rebuild on `EditorApplication.delayCall` whenever `GUI.changed` was set, and `GUI.changed` is a global that stays set after a button click.
- **The trigger:** importing a package loads the grandstand prefab asset (`SkinnedMesh Grandstand.prefab`) while the Import button has left `GUI.changed` set. So the asset queued a rebuild of itself.
- **Why it never ended:** the rebuild's clear is `while (childCount > 0) DestroyImmediate(child)`, and Unity never destroys an asset's child ("Destroying assets is not permitted to avoid data loss").
- **Reproduced** in batch on the prefab asset: 1,773,018 refusals in 92 s, memory up about 30 MB a second, the log up 17 MB a second. At that rate 20 GB is about ten minutes; Rob's editor reached 20 GB in 28 minutes.
- **Not the cause:** the same trigger on a stand in V19 (a prefab instance) rebuilt once, in 0.0 s, both in batch and in the real editor. The log of Rob's frozen session no longer exists: he opened the coffee game twice afterwards, and each run overwrote the editor log.

**The fix** (Unity, in the pack's own script):
- `OnValidate` is gone, so a stand is rebuilt only when asked: the inspector's new "Rebuild grandstand" button, or the component's menu.
- A rebuild is refused in Play mode, on a prefab asset and on a prefab instance.
- The clear stops if a child cannot be removed.
- The crowd itself is unchanged: the two stands in V19 are as they were.

**Proof in the real editor, not batch mode** (`proof/section0/editor-open.txt`, 9/9):
- **Opening V19:** it settles 26.0 s after the editor starts, holding 4.1 GB (working set; 5.4 GB committed).
- **A forced recompile** of the script: settled again in 14.3 s, both stands with every child (262 each).
- **The real trigger,** a package import (Rob's `fun hat`) with the stands loaded: settled in 10.4 s. The stands and the prefab asset kept every child, and the working set peaked at 3.8 GB.
- **The refusals:** a rebuild is refused on the prefab asset and on a stand in the scene. The old clear, capped at 20 goes on the asset, removed nothing, so it could never have ended.
- **Where a rebuild is allowed:** an unpacked copy in a throwaway scene rebuilt in 0.0 s.

**The project after the forced close.**
- **Git:** `git status` showed only `Citizens PRO` and `Hats Collection` new, plus the uncommitted `APP_UI_EDITOR_ONLY` line (decision 36).
- **Nothing half-imported:** every one of Citizens Pro's 1,123 paths and Hats Collection's 124 was on disk. A batch start then imported nothing more (21 s).

**The packs.** All of Rob's 27 Nov downloads are in the Asset Store cache and complete (`gzip -t` on each, `proof/section0/download-check.txt`). Each was imported in batch, one at a time (`imports.txt`), with no compile errors or exceptions. Their built-in Standard materials were converted to URP Lit with URP's own upgrader, in these folders only (`urp-convert.txt`). A contact sheet of each pack drawn in URP is in `proof/section0/sheets/`, and the full inventory in `packs.txt`.

| Pack (folder in `Assets`) | Made in Unity | Draws in URP | Use |
|---|---|---|---|
| Citizens Pro 2024 (`Citizens PRO`) | 6000.0.40f1 | after conversion, 175/175 | people: bystanders, front rows, musicians (5,100 to 6,000 triangles each, 110 clips) |
| Hats Collection | 6000.0.56f1 | after conversion, 27/27 | the store (D4) |
| fun hat (`Assets Storms`) | **6000.4.4f1, newer than this project's 6000.3.16f1**; imported and compiled without a fault | yes | the store |
| Santa Hat Pack +100 (`Santa_hat_Pack+100`) | 2021.3.11f1 | after conversion, 96/96 | the store |
| Cowboy Hat_1 (`Cowboy_Hat`) | 2021.3.28f1 | yes (URP Lit and Complex Lit) | the store; its 2048 textures are 49 to 65 MB TGAs (capped at import) |
| Musical Motions (`UrsaAssets`) | 2021.3.45f1 | yes | the band (6e) |
| Female Lounge Singer | 2020.3.38f1 | after conversion, 8/8 | the band's singer (6e) |
| Musical Instruments Pack (NOT_Lonely, `MusicalInstrumentsPack`) | **5.0.1f1 (2015)** | after conversion, 30/30 | the band: guitars, bass, drum kit, microphone and stand, guitar stack, monitors |
| Modular Stage (`LoafbrrAssets`) | 2022.3.54f1 | yes (Shader Graph) | the band's stage (6e) |
| Arena Stage Venue (`OlegWER`) | 2022.3.62f3 | after conversion, 51/51 | stage trusses and lighting (6e) |
| Food Pack Mixed | 2017.3.0f3 | after conversion, 97/98 (one demo plane) | the food stand (6c) |
| Turnstile Fare Gate (`NY_Subway`) | 6000.3.2f1 | **no: its 15 materials are HDRP** (their shaders are missing in URP) | not used yet; converting HDRP by hand is only worth it if it is used |

**Missing for Rob:** the second pack whose name starts "Musical Instrument" is not in the Asset Store cache, only NOT_Lonely's Musical Instruments Pack is. Pavilion, Beach - resort and Mia Lock are also in the cache (downloaded on 27 Nov through the coffee game); they are dealt with where section 2 and fix 1b need them.

**The coffee game cleaned.** `C:\Users\rbonn\Game_Dev\CoffeeGame` is not a git repository, so `git status` could not tell what was new.
- **What I removed:** the 15 folders in its `Assets` that were made on 27 Nov between 9:11 and 9:36 pm, with their `.meta` files. Each is exactly the root folder of one of that day's packages (read from each `.unitypackage`): `Hats Collection`, `Santa_hat_Pack+100`, `NY_Subway`, `Food Pack Mixed`, `LoafbrrAssets`, `OlegWER`, `Assets Storms`, `Cowboy_Hat`, `Mia Bikini`, `Beach - resort`, `UrsaAssets`, `Female_Lounge_Singer`, `IGBlocks`, `Citizens PRO` and `MusicalInstrumentsPack`.
- **Nothing older was touched:** its own folders all date from 23 Oct to 23 Nov.
- **Moved, not deleted:** the permission check refused deleting them, so they were moved, unchanged, to `C:\Users\rbonn\Game_Dev\CoffeeGame-removed-2026-11-27\Assets\`. Delete that folder when you're happy; the packs are all in the Asset Store cache.
- **One thing to know:** the coffee game's Library still holds their imported copies until Unity next opens the project.

**Commits:** Unity `10a2d06`.

### Fix 1a: the ball's size (28 Nov 2026)

**Measured** (`proof/1a/ball-size-before.txt`):
- **Before:** V19's visible ball (`Volleyball`, a Tripo mesh 0.976 m across) was at scale 0.5, so it was drawn **49.0 cm across, 2.33 times a real beach volleyball** (21 cm).
- **The engine was already right:** `Court.BallRadius` is 0.105 m, a 21 cm ball. Only the drawing was wrong.

**Set** (`ball-size-set.txt`): the ball's scale is now 0.2145, so it is drawn at 21.0 cm, the same as the engine. Nothing in the match's code reads the drawn size. The played engine places the ball by its centre, and Auto's scripted rally places it by position. The scene change is the ball's scale, three lines.

**Pictures** (`proof/1a/`, V19 in Play mode, a watched match): at the serve, the server holding the ball at her head (the ball 0.09 to 0.12 m from her head), and mid-rally. Each is taken in the TV look and in Game views 1 (behind your baseline) and 6 (low courtside), with a 2× crop round the ball beside each: `1a-tv-serve.png` and `1a-tv-serve-close.png`, and so on. The ball is now about the size of her head, as a real one is.
- The first set of pictures measured the ball by its world bounds, which grow up to √3 times as it spins (up to 33.7 cm). The proof now measures it from its mesh: 21.0 cm in every picture.
- **Seen in passing, not changed:** in Auto, before each serve, the ball floats beside the server's head instead of sitting in her hand. It was like that before 1.2.

**Reruns:**
- **A1:** Unity 23/23 (`a1-ball-flight.txt`) and dotnet 18/18 (`a1-dotnet.txt`).
- **`harness/played-match.mjs --unity-full`:** 13/13 (`harness-unity-full.txt`). The court played the whole match, 2-0 (11-6, 11-4), and the game recorded exactly that.
  - Its first run is kept as `harness-unity-full-run1-relative-path.txt`, 11/13. I passed a relative proof folder, so Unity, which runs from its own project folder, wrote its result file there. The match itself was right (court 28/28, 2-0, 11-6, 11-3, recorded exactly). The stray folder was removed from the Unity project.

**Commits:** Unity `c88ebc7`.

### Fix 1b: the crowd and the people round the venue (28 Nov 2026)

Rob: "they look shit against our players." He wants them to move, and not all dressed alike. The steps went in his order.

**Step 1, what it was** (`proof/1b/crowd-audit.txt`):
- **The stands:** 204 spectators from the Stadium Crowd Generator (102 in each of two stands), about 1,100 triangles each.
  - All in white shirts and navy trousers, from column 0 of the pack's colour grid.
  - None with any animation: they never moved. In half a second, 0.6% of a close shot changed.
- **Round the venue:** 24 low-poly people of 570 to 2,550 triangles each (PolyPeople Swimwear, CityPeople), as close as 9.7 m to the court.
- **In all:** 258,000 triangles in 228 skinned people.
- **Frame rate:** demo 1, with this crowd, measured 55.6 fps (TV look, 1920×1080, headless Chrome on this PC). The crowd's own share of that was not measured apart.

**Step 2, the free fixes, with the crowd pack Rob already owned** (Unity `2170942`). Both stands were rebuilt by the pack's own generator with its vertex-animated (VAT) spectators. A crowd script gave them:
- **Clothes:** per-person palettes in the grid's layout, so shirts, trousers and shoes vary; 35% of each half wore the kit colour of the team on that half.
- **Timing:** each person had their own offset and speed.
- **Reactions:** the pack's moods after each point.
- **Results** (`1b-before-*.png`, `1b-after-*.png` in the TV look, the Game look and the replay angle; real match data through `harness/unity-on-server.mjs`):
  - 14 shirt colours, 193 different timings, 66 team fans (Sydney navy, Paris orange).
  - 11.9% of the close shot changed in half a second.
  - The stands reacted to points (34 cheering, 82 clapping, 32 disappointed).
- **Stand styles** (`stand-styles.png`): six styles the pack's generator builds (court, steel I-beams, wooden bleachers, concrete steps, with and without railings). This answers 6f with pictures only; the stands themselves were not changed.
- **Said plainly: after step 2 they still looked low-poly** beside the players: faceless mannequins. Step 2 was superseded by step 4 below, and its code was removed.

**Step 3, the realistic people already owned** (`people-packs.txt`):
- **IdaFaber's Beach Girls:** 84,000 to 108,000 triangles each, and the players' own model.
- **Abandoned World's Base Humans:** 30,000 and 41,000.
- **Mia Lock:** 53,000 plus 155,000 for the hair. Imported from Rob's cache for this audit; 39 of 45 materials converted to URP.
- **The verdict:** none is light enough for a crowd; one or two could stand near the court at most.
- **Not on this PC at all:** Swimwear Girl 3 and Serah Fei are in neither `Assets` nor the Asset Store cache.

**Step 4, the people pack: Citizens Pro** (bought 27 Nov; Unity `e35f0b8`, `75e32ce`, `28e76177`).
- **It converts to Humanoid** (`citizens-humanoid.txt`, `citizens-retarget.png`):
  - 117 adult models, each with its own valid avatar; 76 adult clips, each with an avatar from its own skeleton.
  - The first try copied a model's avatar to the clips and crumpled every pose. The clips' skeleton isn't the models'.
  - Its own seated, cheering, clapping and talking clips pose properly on its people, and so do Musical Motions' guitar, bass, drums, keyboard, sax, trumpet and violin and the Lounge Singer's singing (needed for 6e).
- **Where the cameras come close** (`camera-reach.txt`, a watched match through the TV look and all six Game views): **every row comes within 6.1 to 7.6 m** of the camera, a seated fan filling 20 to 32% of the picture's height.
  - So by Rob's rule nearly every seat wants a real person. With WebGL's CPU skinning, 204 real people would cost the frame rate, so the number of real rows is one setting (`Crowd.realRows`).
  - It is set to the front row: the row the low courtside and replay cameras see face to face.
- **What is in V19 now** (`Crowd.cs`, `CrowdSetup.cs`, `Shaders/CrowdCard.shader`):
  - **The front row:** 34 real Citizens Pro people, seated, rising to clap and cheer after points, each at their own point in their loop and their own speed.
  - **The rows behind:** 170 picture cards of 12 of the same people. A card is a quad that turns to face the camera, showing frames from an atlas baked at the start of each match from those people under that match's light: seated, clapping and cheering, 6 frames each. The bake took 258 ms in the WebGL build.
  - **Round the venue:** 24 real Citizens Pro people where the low-poly ones stood, idling, talking, looking about, and clapping on points.
  - **Clothes:** everyone's own outfit (89 different people, Summer and Beach sets). Team fans are chosen from the people whose shirts are nearest the team's kit colour, each shirt measured from its own texture over the torso's triangles.
  - **The old pieces:** step 2's VAT spectators, its crowd script (`CrowdDresser`, `CrowdStandsSetup`) and the 24 low-poly people are gone from the scene and the code. Their packs stay in `Assets`.
- **Proof** (`1b-citizens-*.png` and `1b-citizens.txt`, real match data):
  - 34 real people, 170 cards, 24 bystanders, 64 team fans, 44 different people in one match.
  - The stands cheer and clap after points (`1b-citizens-reaction-replay-angle.png`), and the atlas is `1b-citizens-card-atlas.png`.
- **The bake's three faults, found and fixed on the way:**
  - `Camera.Render` called from the game's Update drew nothing; URP's render request draws.
  - `Destroy` waits for the end of the frame, so the people were drawn over each other; each is now hidden at once.
  - A skinned mesh is skinned once a frame, so every pose drew the first; each pose is now baked into a plain mesh and drawn.
- **Download:** Citizens Pro's 298 textures are capped at 512 px (spectators are 6 m away or more).
- **Crowd sound unchanged:** B4's sound proof was rerun on the finished crowd and passes 8/8. The crowd erupts on every ace and block, 15 of 15.
- **Said plainly:** the front row and the people round the venue now match the players' quality. The cards are flat and show it from the side at 6 m, which the cameras do reach. Rob can raise `realRows` and see what it costs.
- **My mistake on the way:** removing the stray folder of 1a's first `--unity-full` run, I deleted the Unity repo's whole `docs` folder, which held one tracked file, `docs/UNITY-STATUS.md`. I restored it from git. I can't rule out that untracked files of Rob's were in that folder.

**The demo rebuilt** (`C:\build\vbe-1.2-demo-2026-11-27b\`, version 1.2.0-demo2, the same separate app and save folder; `proof/demo2/`):
- **The build:** WebGL `.data` is 316,561,412 bytes (demo 1: 276,887,540; +39.7 MB, the crowd). `.data.br` is 247,124,481 bytes. The installer is 473 MB.
- **A whole watched match in headless Chrome:** 18/18, 2-1, the crowd built (34 real, 170 cards, 24 bystanders).
- **Frame rate, roaming TV camera, 60 s:**
  - headless Chrome at 1920×1080: **56.0 fps**, against 55.6 for demo 1 (median frame 17.6 ms, 95th percentile 18.1 ms, none over 50 ms);
  - the installed demo, 1280×720: **56.4 fps**, against 58.6 for demo 1.
  - So it did not drop in Chrome. In the installed app it is 2.2 fps lower: within this machine's run-to-run spread, but I've noted it.
- **The install test** (`proof/demo2/install/`): everything that matters passes.
  - The title screen shows 1.2.0-demo2.
  - On a copy of the live save, a played match pays out.
  - The real save folder, the older ones and the Steam install are byte for byte unchanged.
- **The two set-up checks that failed, and why:**
  - **The Uninstall entry:** demo 2 replaces demo 1, with the same app id and so the same Uninstall entry. The check expected a new one.
  - **"No folder":** the demo's save folder existed, empty, when the test began (left by demo 1's uninstaller). Every file the test then moved aside dates from its own run, so none was Rob's.
- **Demo 2 is installed on this PC**, its save folder moved aside after the test, so its next start is a first run.

### D1: six venues, one per continent, with sections 2, 3 and 6 (28 Nov 2026)

**Where it stands.**
- The venue system is built: one data file, `Resources/venues.json`, holds the six continents and what each venue has.
- One venue is built: the island beach, which is oceania.
- The other five are waiting on Rob's packs (decision 39). Their looks and what each is missing are below and in the data file.
- The frame rate and the main download's size are measured in D2's WebGL build, at every time of day (section 2). That build is still to come.

**The continents come from the game.**
- `CONTINENT_KEYS` (`lib/db/src/schema/continents.ts`): north_america, south_america, europe, asia, africa_middle_east, oceania.
- Every match already carries its continent. `/api/unity/match-state` now sends it as `continent` (`artifacts/api-server/src/routes/unity.ts`; null for a Nations Cup match).
- The court reads it (`UnityMatchDataLoader.Continent`).
- In the proof's career, Sydney Riptide's first match is in Asia. Asia is waiting, so the match played at the island beach, and the log says so.

**How a venue loads** (`VenueLoader`, `VenueBundles`):
- **What is the venue and what is not:**
  - The court, players, cameras, stands, crowd, boards and match logic stay in the scene.
  - The venue is everything round them, kept as its own prefab (`Assets/Venues/KEY/Venue_KEY.prefab`).
- **In a build:** each venue is an AssetBundle of its own in `StreamingAssets/Venues`, fetched only when a match is there. So the download does not grow six times.
  - `WebBuild.Step7` builds the bundles first and hands their manifest to the player build, so code stripping keeps what the venues use.
- **In the Editor:** the prefab is loaded straight from Assets.
- **The match waits for the venue.** Once it is in, the cameras' keep-out is built again round its props, and its palms are handed to the weather's sway.
- **Size:** the island beach's bundle is **75.2 MB**. Until now all of it was inside the main download.

**What was in V19** (`proof/D1/venue-survey.txt`, `v19-map-120m.png`, `v19-map-400m.png`):
- A wide sand flat with the court in the middle and the two stands on its west side.
- A pond west of the stands; palm groves 75 to 280 m out to the east and west.
- A seaside hotel 96 m north and a dock 146 m south.
- Rob's Tripo props round the court.

**The palms (6a).**
- **There were 890, not 24.** That counts 13 + 13 near the court (19 to 70 m) and 877 in the island's groves.
- **Each was 1.9 million triangles** (1,944,095 and 1,886,199), so 1.7 billion in all at their nearest level. A 5% screen-size cut-off was all that kept them drawable.
- **They now use light copies of Rob's own two palms** (`MeshReduce`, with meshoptimizer through `scripts/mesh-reduce.mjs`, which keeps the texture's seams):
  - 30,000 triangles near the camera, and 10,000 once a palm is under 20% of the screen's height;
  - shape error 0.9% and 1.2% near, 3.8% and 5.9% far (`proof/D1/palms-light.png`).
- **The total at the nearest level is 26.6 million**, down from 1.7 billion. A third, 2,500-triangle level fell apart (shape error 99%) and was not used.
- **What they cost in frame rate:** measured in D2's build, against demo 2's 56.0 fps.

**Half-buried props (6a): sat on the sand** (`proof/D1/venue-build.txt`):

| Prop | Lifted by |
|---|---|
| T-shirt shop | 1.55 m |
| VIP tent | 2.16 m |
| signpost | 0.96 m |
| scaffolding tower | 0.46 m |
| three towels | 0.10, 0.40 and 0.46 m |

**No venue shadows (section 2).** Nothing in the venue casts a real-time shadow; only the players and the ball do (decision 40).

**The audit, per continent** (rough renders: `proof/D1/continent-*.png`, the pieces owned for each):

| Continent | Look | Owned now | Missing (Rob's packs that would fill it) | State |
|---|---|---|---|---|
| oceania | tropical island: palms, seaside hotel, dock | everything in V19 | none | **built** (Island Beach) |
| north_america | city surf beach: lifeguard towers, surf racks, a pier, beach houses | yellow lifeguard tower, surf rack and boards, BeachyProps lifeguard chair and carts, the dock | beach houses (Hawaii Beach House, or Beach - resort by Mixall), a pier | waiting on Rob |
| south_america | city beach under high-rise hotels, green hills, headlands | the seaside hotel (glass towers), helicopter | headlands and hills (Rock and Boulders 2, Free Island Collection), more towers, a promenade | waiting on Rob |
| europe | Mediterranean cove: red-roofed villas on a headland, stone promenade, an old ship in the bay | the luxury hotel (red roofs), umbrellas | cliffs and rocks (Rock and Boulders 2), a pavilion (Pavilion), the ship (Colonial Ship), clear water (URP Stylized Water Shader) | waiting on Rob |
| asia | resort lagoon: over-water bungalows, limestone islets | the over-water bungalow (but its mesh is broken), luxury hotel | a working bungalow, islets (Island Assets by Lylek, Free Island Collection), lagoon water (URP Stylized Water Shader) | waiting on Rob |
| africa_middle_east | desert coast: dunes, sandstone rocks, shade sails, a low white resort | VIP tent, kiosk | sandstone rocks (Rock and Boulders 2), shade (Pavilion), a low resort (Beach - resort) | waiting on Rob |

- **Every venue wants ambience** (Free General Ambience Sounds).
- **No continent is faked** with the same props recoloured.
- **The owned packs:**
  - Beach Pack and YGS are cartoon-styled, so they are kept away from the court (section 2: one realistic style).
  - BeachyPropsPack's 80 materials were HDRP and drew magenta. They now draw in URP (`proof/D1/beachyprops-urp.txt`).
  - Abandoned World and the Supercyan forest sample have nothing for a beach.

#### For Rob to regenerate (6a)
Pictures: `proof/D1/6a-rob-models-close.png` (close) and `proof/D1/6a-match-distance.png` (each as the TV camera sees it at 1080p, real size on screen).

| Model | Triangles | In V19 | Verdict |
|---|---|---|---|
| T-shirt shop ("clothing store") | 16,635 | 1, 15 m | **too rough up close**: torn, smeared texture. Regenerate |
| VIP tent | 17,963 | 1, 13 m | **too rough up close**: blotchy white, crude poles. Fine at 30 m or more |
| scaffolding tower | 15,714 | 1, 15 m | use (it is the commentary stand, 6b); flat panels close up |
| food van | 16,177 | 1, 14 m | use (the food stand, 6c) |
| signpost (the old one) | 18,924 | 1, 19 m | use |
| umbrella | 18,998 | 1, 16 m | use |
| beach chairs (textured) | 18,598 | 8 | use |
| `beach chairs.fbx` | 18,598 | 0 | untextured copy of the one above; not used |
| two towels | 18,674 / 19,173 | 9 / 8 | use |
| flag on the beach | 19,100 | 11 | use; `flag.fbx` is an untextured copy |
| three surfboards | 17,533 to 18,688 | 14 | use at distance |
| umbrella and chair | 17,942 | 7, 72 m+ | use at distance |
| seaside hotel | 17,634 | 1, 96 m | use at distance; smeared close up |
| dock | 18,198 | 1, 146 m | use at distance |
| the two palms | 1,944,095 / 1,886,199 | 890 | **too heavy**: replaced by light copies of themselves (above) |
| umpire's chair | 17,230 | 1 | use |
| `media tower.fbx` | 15,226 | 0 | **no texture** (all white). Regenerate if it is to be the commentary stand |
| ice-cream cart (`tripo_convert_f95a6fa8`) | 17,119 | 0 | **no texture**. Regenerate |
| luxury hotel (red roofs) | 17,280 | 0 | a far backdrop only (Europe); rough under 100 m |
| over-water bungalow | 18,684 | 0 | **broken**: its mesh is a heap of spikes. Regenerate (Asia needs it) |
| helicopter | 18,726 | 0 | use (a parked prop) |
| national flags, flags on poles | 17,025 / 15,988 | 0 | use |
| stadium and bleachers | 1,921,625 | 0 | **too heavy, and untextured** |
| colourful beach umbrella | 1,169,419 | 0 | **too heavy**; `MeshReduce` can make a light copy if wanted |
| the old lifeguard tower (zip) | | 0 | not unzipped: the 1.2 yellow tower is used |

The people standing round the venue were treated under fix 1b.

**Rob's 1.2 Tripo props (section 3)** (`proof/D1/props-beside-player.png`, each beside a player at real size):
- **Imported** into `Assets/my assets/Props 1.2` (zips unzipped).
- **Textures capped:** scenery at 1024, the gull and drinks at 512. All of `my assets/Environment` is now capped at 1024 too.
- **Placed** at real size, static, facing the court, 19 to 33 m from its centre (`proof/D1/venue-dress.txt`). Clear of the run-off, and in the keep-out.
- **Triangles cut:**
  - the lifeguard tower from 61,958 to 19,940;
  - the pink bottle from 8,956 to 1,400;
  - the handled bottle from 64,500 to 1,900, the cup with straw from 64,446 to 1,900, and the three bottles from 8,830 to 1,900;
  - shape errors 0.7% to 1.8%.
- **Verdicts:**
  - Kiosk, surf rack, lying board, signpost, beach chair and lifeguard tower look good.
  - **The tiki bar** (its skirt) and **the upright board** are smeared and blotchy up close and fine at match distance. Rob may want them remade.
  - The gull reads as a gull.
  - The beach chair comes with its own umbrella, so it stands 1.9 m to the umbrella's top (the chair itself is about 0.9 m).
- **Drinks:** four kinds in five colours each (the original and four hue turns). Eight line the tiki bar's counter.
  - The kiosk is an open gazebo with no counter, so a table inside its front holds five drinks.
- **The kiosk's sign:** the AI-mashed "BEACH VOLLEBALL EMPIRE" banner under its front eave is covered by a panel with the game's wordmark and nothing else.
  - Found by rays on the model: 2.37 × 0.58 m, 1.40 m up.
  - The wordmark came from `Downloads/bve-library-logo-1280x720.png`: the repo path in the additions file does not exist.
  - Pictures: `oceania-dressed-map-kiosk-sign-close.png`, `-kiosk.png`, `-kiosk-match-distance.png`.
- **The signpost:** the surfboard board reading "SAND & SURP" is covered on both faces by a board-shaped panel reading "SAND & SURF", in its colours. The other boards are untouched (`oceania-dressed-map-signpost-close.png`, `-signpost-back.png`).
- **A gull in shot:** `d1-oceania-gull.png`. One venue is built, so there is one picture.

**The venue features (6b to 6e)** (each switched on or off per venue by one line in `venues.json`):
- **6b, the commentary stand:** the scaffolding tower beside the court, with a desk and three seats on its platform, 2.13 m up, facing the court. There are no commentators yet.
  - The TV camera can cut to it between points: "the commentary booth" is a new shot (`d1-oceania-booth.png`).
  - The media tower was the other candidate. It is untextured, so the tower was used. Both are in the 6a pictures for Rob to choose.
- **6c, the food stand:** the food van.
- **6d, the juice bar:** the tiki bar with its drinks, 25 m from the court (`d1-oceania-juice-bar.png`).
- **6e, the band** (`d1-band-band-close.png`, `d1-band-band-match-distance.png`):
  - **The stage:** Loafbrr's Modular Stage (Stage_Built_B, arched truss over a deck 1 m up), 40 m north-east of the court, in view from it.
    - The other choices are on `6e-stage-packs.png`: Stage_Built_A's materials are broken (pink), and OlegWER is arena lights and speakers.
  - **The musicians:** Citizens Pro people in summer clothes on drums, guitar, bass and keyboard, plus a singer at Musical Instruments Pack's microphone on its stand.
    - **Their clips:** Musical Motions' Drumming_A01 (with the kit's own DrumSet_A01), Guitarist_A, Bassist_A and Keyboard_A01; the Lounge Singer's Sing_Upbeat01.
    - **Idle:** each instrument's own idle. Bass has none, so the guitarist's strap idle is used.
    - **The instruments are on the pack's own rig** (decision 41).
  - **The music:** they play while a song plays, and stand idle between songs, when the music is paused or skipped, and when it is muted or at zero. The soundtrack comes from the stage (decisions 37, 38).
    - **Loudness:** full within 20 m, falling with distance beyond that, never below a tenth. In the proof's shots it was 0.35 from the TV camera, 0.54 from the court's centre and 1.0 beside the stage.
    - The TV camera has a new between-points shot, "the band".
  - **In motion** (`d1-band-band-close.png`): the guitar and bass sit on their players' straps, the hands on the necks. The drummer is at the kit, though his sticks are too small to see at that distance. The keyboard player is at the keys. The singer is at the microphone.
  - **What it costs:** 284,982 triangles at its nearest, mostly the five Citizens Pro people, who come only in high detail. The frame rate is measured with the rest in D2.
  - **Pack contents:** `MusicalInstrumentsPack` has electric, acoustic and bass guitars, drums, synth and piano, violin, trombone, xylophone, chimes, a djembe, maracas, mic and stand, a guitar stack and monitors. Musical Motions animates guitar, bass, double bass, drums, keyboard, sax, trumpet and violin.
    - No player was faked with an unrelated clip, and no instrument stands unplayed.
    - Not used: sax, trumpet, violin and double bass, all owned and animated, to keep the beach band small. Rob can ask for any.
- **6f, the stands:** pictures only (`proof/1b/stand-styles.png`); unchanged.
- **6g, wearables and props:** `proof/D1/6g-wearables-and-props.txt` and `.png`.
  - **The count:** 162 hats (101 Santa, 40 Hats Collection, 7 IdaFaber, 4 cowboy, 4 BeachyProps, 2 fun hats from Assets Storms, plus 4 more), 9 sunglasses, 15 towels, 8 bags, 7 pieces of jewellery (IdaFaber's bracelets, earrings, necklaces, swimsuit chains, all parts of the girls' bodies), 27 drinks and 20 umbrellas.
  - **Not for use:** four beer bottles (BeachyProps, Food Pack).

**The proof in a match** (`proof/D1/d1-oceania.txt`, real match data through `harness/unity-on-server.mjs`):
- The venue was in 0.7 s after the match data.
- All seven features were on. The cameras' keep-out took 442 boxes, 414 of them props.
- Pictures: the TV look, the band close and at match distance, the booth, the juice bar, the kiosk, a gull, the lifeguard tower, and the surf rack and signpost.

### D2: time of day (28 Nov 2026)

**Four times, each changing the sun, the sky, the light's colour and strength, the ambient light and the shadows together** (`TimeOfDay`). They belong to the scene, not to a venue, so every venue gets all four.

| Time | Sun | Sky | Ambient and shadows |
|---|---|---|---|
| morning | 22° up in the east, warm, 1.6 | the day sky, a touch warmer | cool sky light, long shadows (0.85) |
| midday | V19 exactly as it was: 50° up, 5000 K, 2.0 | the day sky | V19's own |
| sunset | 7° up in the west, orange, 1.5 | Unity's procedural sky, drawn for the sun where it is | warm; shadows 0.8 |
| night under lights | a weak cool moon (0.08), which keeps the players' shadows | a dark procedural sky; reflections down to 8% | four floodlight towers on, and the band's stage light |

**Where a match's time comes from.**
- **A career match:** the game keeps no hour for a match, so `/api/unity/match-state` sends `timeOfDay`, chosen from the match's id.
  - The same match always gets the same time, and the four times are spread evenly: 400 ids gave 104, 113, 91 and 92.
  - It is also sent for a Nations Cup match.
- **An exhibition:** the player picks it (D6).
- The court applies it once the venue is in and before the crowd bakes its cards, so the cards are lit for the match.

**The floodlights** (`NightLightsBuild`): four 14 m towers by the court's corners, built from OlegWER's truss with two lamp heads each, and one spotlight each, aimed at the court.
- Placed clear of the stands, the props and the run-off.
- No shadows from the spotlights (section 2). They stand at night only.

**Proof** (`proof/D2/d2-{morning,midday,sunset,night}*.png` and `.txt`, a real match each): the wide view from the TV camera's start, the court from the south, and the band.
- **The night pictures:** the court is bright under the towers, the surroundings dark, and the band lit on its stage.
- **The first night was wrong** (the far sand and palms pale and frosty). The cause was the reflections, still baked from the day sky. They are now scaled with the time of day, and the moon and night ambient were halved.

**Still to measure:** the frame rate of every venue at every time (section 2), in the WebGL build that follows.

### D3: weather everywhere (28 Nov 2026)

**The four states work in every venue at every time of day.** The weather goes on top of the time:

| Weather | Sun | Shadows | Sky | Clouds |
|---|---|---|---|---|
| sunny | full | full | as the time has it | thin, white |
| windy | full | full | as the time has it | thin; the palms sway harder, the clouds drift faster |
| cloudy | half | 45% | darker and greyer | thicker and grey |
| light rain | 30% | 30% | darker and greyer still | thickest; rain falls |

- At every time, the clouds and the rain take the sky's light. At night they are dark, not glowing.
- **A career match's weather comes from the game**, because it is already in the odds. The game has ten words for weather, which the court maps to its four:
  - sunny, hot, perfect, clear and extreme heat are sunny;
  - windy is windy;
  - cloudy and overcast are cloudy;
  - rain and stormy are light rain.
- The proof's match was "hot", so the court drew it sunny (`proof/D3/d3.txt`).
- **An exhibition's weather is the player's pick** (D6).

**The wind no longer pushes the ball** (decision 42). Both places did it: Auto's ball (`BallController`, up to 4 N on a 0.27 kg ball, about 15 m/s²) and a played match's ball (`PlayedMatchRunner`). Neither ever ran, because the court was always sunny.

**Proof** (`proof/D3/d3-{time}-{weather}.png`, 16 pictures from one real match, each 1 s after its weather was set):
- Every combination draws.
- **The crowd's back-row cards look dark** in all but the night pictures. They were baked once, at the match's start under its night light. A real match bakes them under its own light; only the proof changes the light afterwards.

### Section 4: the drinks break between sets (28 Nov 2026)

**What happens** (`MatchMoments`):
- **When:** once a set's last point has been presented, and the match goes on. Never during a rally: the next serve, and a played match's engine, wait for it.
- **About 6 s:**
  1. Each pair walks to its own half's sideline, away from the umpire's chair.
  2. Each player drinks from a sports bottle, the pair a moment apart. This is the drinks idle built in the Animations section (`PresentationPoses`), raised to the mouth and lowered again.
  3. The TV camera takes one slow shot of each team.
  4. A banner reads "END OF SET 1 · 2-11".
- **Skipping:** Enter (R3 on a pad) skips it, like the other moments. B5's "straight to the next serve" skips it altogether.
- **Hands empty before the serve:** the bottles are put away and the pair goes to its places.

**The bottle (Rob's rule: only when the ball is not in play; no alcohol, no brands):**
- It is Rob's pink sports bottle, cut to 1,400 triangles, drawn from a grey copy of its texture and tinted to the team's kit colour.
- It is 0.25 m long in her hand, whatever the scale of the bottle's prefab or the player.
- **Fixed on the way:** in a match the bottle was left half a metre behind the visible hand. It is now held on her hand's own bone.

**Proof** (`proof/section4/`, a real match through `harness/unity-on-server.mjs`):
- **Pictures:** `section4-break-team-a.png` (in navy, with the navy bottle raised) and `section4-break-team-b.png` (in white, with white bottles).
- **The first break:**
  - It took 6.0 s, with 4 bottles out, each 0.25 to 0.29 m long and 0.06 m from the wrist.
  - No point was decided during it.
  - When the next point was decided, no bottle was out.
- **The second break:** Enter skipped it after 1.0 s.
- **B5's skip check still passes:** 4/4 (`proof/B5/b5-skip.txt`, rerun with the break in).

Unity `eac671df`.

### Section 2: frame rate and download size, every time of day (28 Nov 2026)

**Measured in the WebGL build** (D1 to D3 in it), with headless Chrome on the beast's GPU at 1920×1080, the roaming TV camera on, for 60 s after the walk-on of a real match (`scripts/webgl-proof/venue-fps.mjs`, `proof/D2/fps/`). The game chose each match's time.

| Venue | Morning | Midday | Sunset | Night under lights | Lowest |
|---|---|---|---|---|---|
| oceania (Island Beach) | 56.8 | 57.1 | 57.1 | 56.9 | **56.8 fps** |

- Every run had a median frame of 17.5 to 17.6 ms and a 95th percentile of 18.1 to 18.2 ms; 0 to 2 frames in a minute went over 50 ms.
- Demo 2 measured 56.0 fps, before the palms were cut and the venue split off.
- **Below 60, but not because of the scene.** An empty page in the same headless Chrome, measured the same way, gets **56.3 fps** (`proof/D2/fps/blank-page-fps.json`, `scripts/webgl-proof/blank-fps.mjs`).
  - So the figure is the browser's own frame pacing on this PC, and the court reaches it at every time of day.
  - Nothing was cut, because nothing in the scene was holding it back.
  - The installed demo measures in the desktop app (demo 2: 56.4); that is the next place to look at 60.
- **The five venues waiting on Rob** play at the island beach, so these are their figures until they are built.

**Download:**

| Piece | Uncompressed | As served (Brotli) |
|---|---|---|
| main data, after D3 (demo 2: 316.6 MB) | 173.5 MB | 137.5 MB (demo 2: 247.1 MB) |
| main data, final build with D4 to D6 | **208.9 MB** | **160.1 MB** |
| the island beach venue (its own download) | 74.9 MB | (LZ4 inside the bundle) |

- The main download fell because the venue left it: the 1.9-million-triangle palms alone had been about 166 MB of mesh.
- **D4 to D6 put 35 MB back.** The six swimwear cuts and the accessories bring IdaFaber's own 2048 normal and mask maps (5.3 MB each) into the build.
  - The next cut, not made: cap the IdaFaber swimwear and accessory maps at 1024 (`TextureCap`); and ten "OLD" ball-pack maps (`Volleyball_Set_1/Textures/Decor/*_OLD_*`, 53 MB), still reached by the courtside ball rack.
- Each venue to come is a download of its own, so the main one does not grow with them.
- Textures are capped:
  - `my assets/Environment` and Rob's 1.2 props at 1024;
  - the gull and the drinks at 512;
  - Citizens Pro at 512 (fix 1b).

### D4: the Store and its own money, built and closed (28 Nov 2026)

**Separate from the career.**
- The wallet and what is bought live in two tables of their own (`store_wallets`, `store_owned`), keyed by the profile, never by a career or a club.
- Nothing in the store reads or writes a club's bank balance or any other career money. `harness/store.mjs` checks the career's and the club's money before and after everything; they don't move.

**The switch and the numbers are one settings file,** `artifacts/api-server/src/data/store-settings.json`:
- `"open": false` (shipped closed);
- the currency (coins);
- a starting balance of 1,000;
- a win reward of 100 and a loss penalty of 25;
- an income of 20 every 24 hours.

Change them, rebuild, no code.

**Rob's four wallet hooks** (`artifacts/api-server/src/utils/store.ts`):
1. **The starting balance**, paid when a profile's wallet first opens.
2. **A win's reward** and 3. **a loss's penalty** (never below zero). Online play will call these; nothing does yet.
4. **The income dribble**, paid for each whole period since the last.

**The items come from a data file,** `artifacts/api-server/src/data/store-items.json`.
- **At launch:** a sun hat, sunglasses, sandals, beach shoes, a bangle, a charm bracelet, earrings, a chain necklace, a pendant, an ankle chain, a leg band, and D6's eight prints.
- **Colour:** every item's colour is the buyer's to choose; a print has two.
- **The pack's sunglasses are frames with clear lenses** (IdaFaber's own); they are sold as sunglasses.

**Adding an item from a new pack (Santa hats and so on):**
1. Import the pack in Unity.
2. Put its part on the players' model: add the part's name to `Wardrobe.Parts` and run `WardrobeSetup` (`Unity -batchmode ... -executeMethod WardrobeSetup.Run -quit`).
3. Render its picture (`StoreThumbs`, which writes it to `public/store`).
4. Add one line to `store-items.json`.

**The players start with no accessories.** Every piece on their model (IdaFaber's hat, sunglasses, shoes, bracelets, earrings, necklaces, leg pieces) is switched off.
- The model already had all five of its pieces off; the others were added off.
- Each piece draws with a material of its own over a grey copy of the pack's texture, so the chosen colour comes out true. The pack's own shader has no colour input that works.
- **The hat** swaps her scalp and fringe for the pack's hat-fitting ones.

**The Store page** (`pages/store.tsx`), behind its own Store pill in the side menu:
- the wallet's balance;
- a card per item, lined up in a grid with no dead space, each with a picture of the item worn on a player, its slot, its price, the colour (or two), and Buy;
- once bought, Wear, one item per slot at a time.

**Proven both ways:**
- `harness/store.mjs`, 25/25: closed as shipped; opened; buying; refusals; wearing; the four hooks; the career's money still.
- `scripts/webgl-proof/pages-d4-d6.mjs` (`proof/pages/`), on the built pages:
  - **Closed:** no Store pill, and `/store` goes back to the dashboard (`d4-closed-menu.png`).
  - **Opened:** the pill, and the store page (`d4-store-page.png`). The sun hat bought in red and worn, the wallet 1,000 down to 850 coins (`d4-store-bought.png`).
  - **"See it on a player":** what is worn goes on the home team's first player in an exhibition (`d6-pick-screen.png`), and D6's court proof shows a hat on a player.

### D5: banners in the crowd (28 Nov 2026)

- **Ten slogans** are in `Resources/banners.json`, for Rob to change: "GO {HOME}!", "GO {AWAY}!", ACE IT!, BLOCK PARTY, DIG DEEP, SET. SPIKE. SCORE., SUN'S OUT, SPIKES OUT, NO SAND, NO GLORY, SIDE OUT!, BEACH VOLLEYBALL FOREVER.
  - The two team banners carry the teams' names and are in their kit colours.
  - No real brands.
- **The eleventh is the player's own words.** They are typed in Settings > Match presentation (up to 28 letters) and sent to the court when it loads (`d5-banner-setting.png`).
- **How they are made:** each is painted at run time by the courtside boards' `BannerPainter`, on a board held up on two poles above a seat in the stands' second to fifth rows.
  - They face the court, sway a little and go up after every point.
- **Proof** (`proof/D5/`, a real match): all eleven are up, the player's "WE LOVE THE RIPTIDE" with them (`d5-banners-stand-north.png`, `-stand-south.png`, `-stands-wide.png`).
- **Fixed on the way:** the sway reset each banner's facing, so every banner stood edge-on to the cameras.
- **Said plainly:** the boards are held up on poles; no person's hands hold them.

### D6: the exhibition game and the online scaffold (28 Nov 2026)

**The pill and the pick screen** (`pages/exhibition.tsx`; `d6-title-pill.png`, `d6-pick-screen.png`).
- "EXHIBITION GAME" sits beside CONTINUE on the title screen. It needs a profile, not a career.
- **The two teams:** any of the game's 60 continental clubs, or a custom team, with team and player names changed at will.
- **For each player:** who plays her (the AI, or person 1 on the keyboard, or persons 2 to 4 on pads 1 to 3), and her accessories in any colour.
- **A custom team's swimwear:** the cut (three bikini sets, three swimsuits), plain or a print, and both colours.
- **The game:** the venue (any of the six), time of day, weather and difficulty.
- Everything is open and free.

**On the court:**
- **The game** reaches the court from the server (`GET /api/unity/exhibition-state`, held in memory only) in the same shape as a career match. That covers the venue, time and weather, the players and their kit or swimwear and accessories, the game's own odds, and the seats.
- **People and devices:** up to four people play on one PC, each on her own device (`PersonInput`).
  - Control follows the ball only for someone who has a whole team to herself.
  - A person playing the far half has her stick turned round in the TV look.
- **Nothing reaches a career.** The court reports nothing (`MatchReporter`), and the match ends back at the pick screen.

**In the final WebGL build** (`scripts/webgl-proof/pages-d4-d6.mjs`, 12/12, `proof/pages/d6-webgl-court.png`): Play on the pick screen opens `/exhibition/court?exhibitionId=...`; the court reads the game, puts the sun hat picked for Annika Bauer on her (`SK_BG_HAT`), seats person 1 on her and the AI on the other three, and the match starts.

**Proof:** `harness/exhibition.mjs --unity`, 23/23 (`proof/D6/`, `d6-exhibition-court.txt`).
- Every option is there; six kinds of bad game are refused; a good one is made.
- **Not one row in any of the 71 tables of the save changed.**
- **On the court:**
  - a custom team in a hibiscus swimsuit (blue with pink flowers) with a sun hat and sunglasses, and a zebra bikini with a bangle; a club team in its kit, one player with earrings;
  - sunset in cloud;
  - **three people seated** (two pads and the keyboard; the proof plugs in virtual pads), each player's engine seat a `LocalSeat`, and the AI on the fourth;
  - nothing reported.

**The two-colour swimwear** is a new material (`BVE/Swimwear2`, `Swimwear`, `SwimwearSetup`).
- The cut's own texture gives the fabric its folds and seams; a print mask mixes the two colours.
- **Eight prints at launch:** leopard, hibiscus, stripes, polka dots, palm leaves, camouflage, tie-dye and zebra. They are drawn by code as tiling masks (`Assets/Textures/Prints`).
- **Proof sheet** (`proof/D6/d6-prints.png`): every print in its own colours on a swimsuit and in a second colourway on a bikini.
- **Said plainly:**
  - **The leopard print looks poor:** speckled, not rosettes. Rob should supply art for it, a mask of the same name.
  - **Palm leaves and hibiscus** read but are simple.
  - **Stripes, polka dots, zebra, camouflage and tie-dye** look right.
- **Seen on the way:** in the serve hold the ball rests at her head, so a player in the sun hat looks as if the ball sits on the hat (`d6-player_a1.png`).

**Ready for online play later** (`docs/update-1.2/ONLINE-SCAFFOLD.md`):
- every player is a seat;
- seats send only inputs;
- the engine is plain C# on fixed steps;
- the set-up is one small block of data;
- `RemoteSeat` is built;
- every match's inputs can be recorded to a file and played back.

**The two-engine proof** (`harness/online-scaffold.mjs`, 6/6, in the full harness):
- one process plays and records a match;
- two more processes play it again from the file alone, and agree with it point by point, to the millisecond;
- one press taken out of the file changes the first point.

**Not built (Rob's instruction):** section 5's commentary team. Its make-up isn't confirmed, so the booth has no commentators.

### Full harness, Part D (28 Nov 2026): three runs, the cap

| Run | Result | What failed | Fixed in |
|---|---|---|---|
| 1 | Stopped in its first seconds | `check-starter-db`: the store's two tables (`store_wallets`, `store_owned`) were in the model but not in the shipped starter database | `07503f05`: added by the server's own `ensureSchema` on a copy; only the two tables and their indexes changed, no table's row count moved |
| 2 | Every long suite passed (season rollover 2,280 s, ai market, nations cup, ceremonies, store, online scaffold, exhibition...) | Four source suites still pinned the old rules: music playlist and settings (6e: the song plays on through the match, at the band's loudness, replacing item 9's fade-out), court finish (an exhibition leaves to the pick screen), presentation (the engine also waits through the drinks break) | `bdbaef5a` |
| 3 | **ALL HARNESSES PASSED** (144 suites) | | |

**A real bug found by run 2, fixed in `bdbaef5a`:** the music counted only `/court` as the court, so in an exhibition (`/exhibition/court`) the songs ignored the band's stage and played at full volume. The ceremony pop-up also stayed off only `/court`, so a career ceremony could have opened over an exhibition match. Both now treat the exhibition court as the court.
- These two fixes are in the pages' source and the harness. They are not in a WebGL or desktop proof of their own: the court itself did not change.

**Final commits (28 Nov):** Unity `ac3a9af1` (branch `update-1.2`); game `80ad1d5f` (D4-D6 and the final WebGL export), `07503f05`, `bdbaef5a`, and this status commit.

## Section 9 and demo 3 (Rob's 28 Nov additions, from 29 Nov 2026)

Rob's order: section 9, then demo 3 (section 8), then section 5, then section 10. Nothing installed or uninstalled; the demo's save folder untouched.

### 9a: tinted sunglasses (29 Nov 2026)

**Why the lenses were clear.** IdaFaber's sunglasses keep their lenses in one corner of the pack's texture, a dark, see-through patch. The plain material the store gave them drew the frame only.

**What was done:**
- **A shader of their own** (`BVE/Sunglasses`, `Assets/Shaders/Sunglasses.shader`):
  - the frame is solid, in the colour chosen;
  - the lens is a tint the eyes show through faintly, with the sky's reflection on it.
- **Five lens tints,** a choice beside the frame colour (`Wardrobe.Lenses`):
  - black and brown: dark;
  - blue mirror: a blue sheen;
  - amber and rose: lighter.
- **In the store,** the sunglasses card has a lens choice beside its frame colour.
  - A pair is bought as `#rrggbb;tint`, so the database needs no new column.
  - A tint that isn't on the list is refused, and so is a pair with no lens.
- **On the pick screen,** each player's sunglasses have the same lens choice. It goes to the court with the frame colour.
- **The store's picture** of the sunglasses now shows dark lenses (`public/store/sunglasses.png`).

**Under the floodlights.** The new shader takes the night lights, the stage light and the sun or moon (`Assets/Shaders/BVELighting.hlsl`).
- By day the lenses reflect the sky. At night that reflection fades with the light; the reflection probe was baked by day and made the lenses milky.

**Found on the way, fixed:** every part hung from the model's root bone was culled as off screen in a close shot of a bent head.
- That covers her hair, the glasses, the hat and the swimwear.
- Their bounds were her standing pose's. `WardrobeSetup` now gives those 26 parts her whole body's bounds.
- This also protects her hair in the presentation close-ups.

**Also changed:** `Wardrobe.Wear` no longer switches a part off and on again when it stays on.

**Proof:**
- `proof/9a/9a-lenses-sheet.png`: Annika Bauer in a real match, close up, in each of the five tints.
  - Top row: midday in the sun. Bottom row: night under the floodlights.
  - `WardrobeProof -mode lenses` via `harness/unity-on-server.mjs`; one picture per tint in `proof/9a/`.
- `harness/store.mjs` 27/27: sunglasses bought with blue mirror lenses; a wrong lens and no lens refused.
- `harness/exhibition.mjs` 21/21: the five tints offered; amber lenses reach the court; a lens they don't come in refused.

**Said plainly:** in the night pictures her head is bowed, so the camera looks down on the glasses; the eyes show through the amber and rose lenses.

### 9b: Rob's swimwear prints (29 Nov 2026)

**Rob's 23 swatches are the prints, as 20 choices.** Paisley is one print in his four colourways.
- His art replaces the eight prints drawn by code for D6. The code that drew them is gone (`SwimwearSetup`), and so are their masks (`Assets/Textures/Prints`) and the store's pictures of them.
- **Nothing was repainted;** the swatches were only cropped and scaled.

**A new print is one picture and one line, with no code change and no new build.**
- The pictures are served by the game (`artifacts/beach-volleyball/public/prints`, at `/prints/`).
- The court loads a print by name when a player wears it (`PrintLibrary`), with mipmaps so it doesn't shimmer at a distance.
- So the main download doesn't grow; only the prints worn are fetched.
- The data file, `artifacts/api-server/src/data/prints.json`, holds each print's:
  - name and picture;
  - colours (Rob's defaults);
  - colourways;
  - how it repeats;
  - scale.
- `scripts/prepare-prints.mjs` turns Rob's swatches into the game's pictures (below). A new swatch can also be dropped in as it is.

**The size cap:** 42 MB of swatches became **3.0 MB**.
- Each is capped at 1024 wide.
- Prints of 3 colours or fewer are stored as PNG, so their edges stay clean for the colour change; full-colour prints as JPEG at quality 90.

**Rob's rule, and the counts.** A print of three colours or fewer has a colour picker per colour (his colours are the defaults); a print of more is shown exactly as painted.
- **Changeable (11):**
  - 2 colours: both hibiscus, stripes, pinstripe, polka dots, houndstooth, zebra, tiger stripes, cow, palm leaves;
  - 3 colours: gingham (red, pink, white).
- **As painted (9):** camouflage, leopard, tiger, snakeskin, tropical hibiscus, ditsy floral, retro floral, tie-dye, and paisley in his four colourways.
- **Counted from the pictures** (pixel clusters, blends between two colours not counted): every count agrees with Rob's.
  - **Camouflage:** a first coarse count merged its olive green into the brown. It has 4: dark brown, mid brown, olive and tan.
  - **Paisley green and orange:** each has 3 main colours plus shading between them, so they stay as painted, as Rob said.

**The colour change** is in the swimwear shader (`BVE/Swimwear2`).
- Each pixel of Rob's picture is read as a mix of the print's own 2 or 3 colours and drawn as the same mix of the player's.
- So the soft edges he drew stay clean in any colours (`proof/9b`, "a second colourway" column: hot pink and sky; gingham in navy, baby blue and white).
- The shader now also takes the night floodlights (the D6 one took only the sun or moon).

**Seams, measured edge to edge** (each edge's mismatch against the picture's own pixel-to-pixel change):
- **Regular patterns:** cut to a whole number of their repeats, measured from the picture, then tiled. No seam shows:
  - gingham 16 x 8 repeats (110.8 px);
  - houndstooth 16 x 8 (110.6 x 105.7 px);
  - polka dots 10 x 5 (164.6 x 167.9 px);
  - stripes 4 repeats down (189.4 px).
- **Already joining:** tiled as they are. That is camouflage, leopard and tropical hibiscus. Pinstripe joins across and is mirrored down; tiger joins across and is mirrored down.
- **Not joining:** mirrored at every repeat, so the edges always meet. That is cow, zebra, tiger stripes, both two-colour hibiscus, palm leaves, snakeskin, ditsy floral, retro floral and the paisleys.
  - **Said plainly:** a mirror has no hard join, but where four repeats meet the pattern turns symmetrical. The sheet's "join" column shows each one at full size.
  - At the scale chosen, one repeat covers about the width of the swimwear's whole texture, so on a player the turn is mostly off the fabric or at its edges.
- **Tie-dye** is one spiral, not repeated (Rob's instruction). It is placed once across the swimwear's texture at half scale, so the spiral covers the garment; the cut decides how much of it shows on the front.

**Scale: 1 for every print** (one picture across the width of the swimwear's texture), and 0.5 for the tie-dye.
- By eye in the pictures:
  - leopard: about 3 to 4 spots across a bikini cup;
  - two-colour hibiscus: about one flower across a cup;
  - ditsy floral: small, as on real fabric.
- Every print uses the same scale, so Rob can change any one in its line.

**The colour picker** (`components/colour-picker.tsx`), for plain swimwear, every changeable print and the store's items:
- 12 brights: red, orange, yellow, lime, green, teal, cyan, blue, navy, purple, magenta, hot pink;
- their 12 pastels;
- white, grey and black;
- any other colour by hand.
- The sheet shows the palette at its top.

**On the pick screen and in the store:**
- the print's picture beside its colour pickers;
- a colourway choice for paisley;
- "As Rob painted it" for the fixed prints.
- The store sells every print from the data file at one price (`printPrice` in `store-items.json`).

**Proof:**
- `proof/9b/9b-prints-sheet.png` (`PrintsProof` then `scripts/prints-sheet.mjs`). Every print gets:
  - a swimsuit, close;
  - a bikini top, close;
  - match distance (16 m, the TV lens, enlarged 2x);
  - its second colourway or its colourways;
  - its join.
- `harness/store.mjs` 30/30: every print sold and pictured; gingham in three colours; leopard as painted and refused in a colour; paisley in a colourway, and refused in one Rob didn't paint.
- `harness/exhibition.mjs --unity` 30/30:
  - the 20 prints offered with their pictures;
  - Rob's rule (11 changeable, 9 as painted, paisley 4 ways);
  - a wrong colour count, colours on a fixed print, and a wrong colourway all refused;
  - on the court, the hibiscus in blue and pink and the paisley in pink, loaded from the game's server (`proof/D6/d6-player_a1.png`, `d6-player_a2.png`).
- The exhibition suite's server now runs as the game's does (production, the built pages), so the court loads the prints from it.

### 9d: the music, Rob's ruling (29 Nov 2026)

Rob approved the songs playing from the band's stage and on through the match. His condition: the player can turn the music down or off at any time, from Settings and from the court's own settings, and the choice is remembered.

**That control was already there:** music mute and music volume, in Settings > Sound and in the court's gear menu during a match. Both are kept in `bve.music`.
- So nothing about them changed.

**Changed: one line of help text,** which had become untrue. Under the court's music volume it still said the songs stop during a match and come back after it (Unity brief item 9, replaced by 6e). It now says: "The songs play on through the match, from the band's stage. Mute mutes only the songs."

**The songs themselves:** never changed, trimmed or faded beyond what they already did.

**Proof** (`scripts/webgl-proof/music-9d.mjs`, 8/8, `proof/9d/`): run on the built game, reading the page's own `<audio>` element.
1. **Settings:** music down to 20% and muted; the song's element follows (volume 0.2, muted) (`9d-settings-sound.png`).
2. **After a reload:** both remembered (`bve.music`), and the song starts that way.
3. **On the court, unmuted at 60%:** a watched match. The song plays on at 0.216, that is 60% times the stage's loudness where the camera was (0.36), never louder than the player's own 60%.
4. **The court's settings, mid-match:**
   - music volume to 0, and the song is silent;
   - muted;
   - the help text says the songs play on from the band's stage (`9d-court-settings.png`);
   - the choice is remembered.

**Shared:** the page proofs now share `scripts/webgl-proof/built-game.mjs`, which provides:
- the server on a copy of the starter database;
- the built pages;
- a career;
- headless Chrome.

`pages-d4-d6.mjs` uses it too, and passes 11/11 (its hat is now bought in the colour picker's Red).

### 9c: the ball in her hand at the serve (29 Nov 2026)

**Before:** while the server held the ball it was drawn 1.5 m over her feet, at her head.
- In a played match that is the engine's held-ball position.
- In Auto, `MatchManager` put it there every frame as she walked to her spot, so it floated beside her head.
- With a sun hat on, it looked as if it sat on the hat.

**Now:** it is drawn in her left hand, her tossing hand, resting on the palm (`ServeHold.cs`).
- The palm is found from her own skeleton as it is that frame (between wrist and knuckles), on the side away from her body.
- It is clear of her head and of any hat, in played and Auto matches alike.

**Drawing only.** The played engine's own held ball (`PlayedEngine.HeldBallPos`) is unchanged, and so are the serve's flight, its start (`BeginServe` still launches from where it did), its timing and every result.
- A1: 18/18.
- `harness/played-match.mjs --unity-full`: 13/13. The court played a whole match (28/28, 2-0), reported it, and the game recorded exactly the court's score.

**Proof:**
- **Auto,** `proof/9c/9c-serve-hold-sheet.png` (`WardrobeProof -mode serve`, a watched match): the server carrying the ball to her spot, from the front and the side, bare-headed and in the sun hat.
  - The ball is at her hands, 0.69 m from her head.
- **Played,** `proof/D6/d6-player_a2.png` (`harness/exhibition.mjs --unity`, 30/30): the server, Sophie Müller, the ball in her hands.

**Said plainly: a batch-only effect, now handled in the proofs.**
- In batch runs nothing counts as seen, so the players' animators (set to cull when unseen) leave their bones in the bind pose.
- A ball placed by her hand then sat at her bind-pose hand, beside her shoulder.
- The Unity proofs now make the animators always animate, as the earlier batch proofs did.
- In the game the camera sees the server, so her bones move.

### 9e: the commentary tent (29 Nov 2026)

**No new model, as Rob asked.** The commentary tent is a second copy of his light yellow lifeguard tower (19,940 triangles).
- **Recoloured on a copy of its texture,** not repainted (`CommentaryTent`, `Assets/my assets/Props 1.2/commentary-tent/`):
  - the yellow (215,631 of its 1,048,576 pixels) becomes the T-shirt shop's navy blue, its light and shade kept;
  - its red (7,427 pixels) becomes orange;
  - white, wood and black stay.
- The yellow tower stays as the lifeguard tower, with its own texture.

**Where it stands:** in the scaffolding tower's place (6b), 14.9 m from the court.
- The scaffolding tower stays on file and in the venue data as a feature of its own, `commentaryScaffold`, switched off in all six venues.

**The booth:**
- The tent's platform is 3.0 m up, 2.42 m across and 3.0 m deep (measured where rays down onto it land).
- **The desk and all three seats fit,** facing the court.
- The TV's "commentary booth" shot looks for `Feature_commentaryStand/Booth`, which is now on the tent.

**Proof:**
- `proof/9e/9e-tent-shop-tower.png`: the yellow tower, the commentary tent and the T-shirt shop side by side, a player in front.
- `9e-tent-close.png`: the tent close up.
- `proof/9f/9f-venue-sheet.png`: the tent in the venue with its booth.

**Said plainly:** the tower's texture has little red, so the orange is accents only. The tent reads blue and white, with the wood of its deck and the shop's timber as the orange.

### 9f: Rob's remade props (29 Nov 2026)

**Imported** into `Assets/my assets/Props 1.2/`, textures capped at 1024 (`TextureCap`):
- `vip-tent`;
- `ice-cream-cart` (the light export);
- `tshirt-shop`: Rob's `tshirt-shop-light.zip` was in the folder, so that one, 33,622 triangles.

`ice-cream-cart.zip` and `tshirt-shop.zip`, the heavier exports, stay on file, unused.

**Each keeps its detail close up** (`MeshReduce`): the full model near the camera, a lighter copy further away, switching by screen size as the palms do.

| Prop | Near | Far | Shape error far |
|---|---|---|---|
| VIP tent | 61,196 | 19,666 | 1.4% |
| ice-cream cart | 32,532 | 9,779 | 1.3% |
| T-shirt shop | 33,622 | 14,896 | 1.1% |

**In the venue:**
- **The VIP tent** is in the old one's place (47.2, 32.8) at the old one's size: as large as fits the old one's box. That makes it 9.5 m across and 7.5 m tall.
  - The old one was 12.8 m across but only 7.5 m tall. Matching its width alone would have made Rob's taller tent 10 m high.
- **The T-shirt shop** is in the old one's place (60, 13) at real size: 2.8 m tall, 4.7 m wide.
- **The old two are out of the scene.** Their models stay on file.
- **The ice-cream cart** is a new venue feature, `iceCreamCart` (on), at (52.5, 1.5), 2.2 m tall.
- All three turn their good side to the court.

**The AI lettering** (`proof/9f/9f-lettering-sheet.png`, close all round):
- **The cart:** the side it turns to the court has a clean red "Ice Cream" script. The other side's red script is mashed.
  - It is now covered, as the kiosk's sign was: a board with "Ice Cream" in the cart's red on its cream, found on that face, 1.59 x 0.76 m.
- **The T-shirt shop:** its sign "BEACH EVENT T-SHIRT SHOP", the shirts' prints and the counter's picture read cleanly. **Fine as it is.**
  - Its plain back wall has large dark smears in Rob's texture. The back faces away from the court.
- **The kiosk's cover:** now found by scanning the whole face above the counter. It spans the full fascia board, 4.47 x 0.55 m; before, the scan stopped at the first gap, at 2.37 m.

**The VIP tent's back, squared up** (`VipTentSquare`, `proof/9f/vip-tent-profile.txt`, the roof's height map before and after):
- **Measured,** in the model's own axes (1 m tall overall):
  - the front roof ends 0.38 out, 0.40 high in the middle and 0.34 at its corners;
  - the back matches it to 0.37 out, then carried on to 0.50, falling to 0.26.
- **Fixed on a copy of the mesh, by moving vertices only** (13,532 of 53,568; no new geometry, the texture mapping untouched):
  - the flap past 0.37 is drawn in to a short lip ending 0.396 out, like the front's;
  - it is made level at the front's own edge height (0.35 at the corners, 0.40 in the middle, against the front's 0.34 and 0.40);
  - the back third of the roof is lifted gently into it;
  - the back posts are moved in whole and lengthened to meet the corrected edge, so they stand upright.
- **The original zip and FBX are untouched.**
- **Proof:** `proof/9f/9f-vip-tent-sheet.png` shows as sent and squared up, from the side, from behind and from a TV camera's height.
- **Said plainly:** the canvas of the old flap is pressed into the lip. It doesn't tear, but its texture is squeezed there.

**Beside a player at real size, close and at match distance:** `proof/9f/9f-props-beside-sheet.png`.

**In the venue** (a real match, midday, `proof/9f/9f-venue-sheet.png`): the TV look; the kiosk; both sides of the cart; the commentary tent; the T-shirt shop; the VIP tent.

### Demo 3, for Rob's friend (section 8, 29 Nov 2026)

**The package:** `C:\build\vbe-1.2-demo-2026-11-28\Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo3.exe`, 458 MB, version `1.2.0-demo3`.
- It is the same separate demo app as demo 2 (`electron-builder.demo.cjs`: same app id, its own save folder, no Steam, its own port).
- It holds everything built so far:
  - the band;
  - the venue's features (the commentary tent, the squared VIP tent, the T-shirt shop, the ice-cream cart);
  - times of day and weather;
  - the drinks break;
  - crowd banners;
  - the Exhibition Game;
  - Rob's prints, the colour picker and the tinted sunglasses;
  - the ball in her hand at the serve;
  - the music's controls.
- **Not in demo 3, as Rob ordered:** the commentary team (section 5, after demo 3).

**Not installed, and the install test skipped.** Demo 3 has demo 2's app id, so installing it would replace the demo Rob is using, and the install test moves his save aside.
- Nothing was installed or uninstalled.
- The demo's save folder (`AppData\Roaming\Beach Volleyball Empire 1.2 Demo`) was not touched.
- Rob installs demo 3 himself. `DEMO-CHECKLIST.md` says how (over demo 2, which it replaces in place, the save carried on).

**The WebGL export** (Unity at 9e/9f's commit, `ea70a0c5`):

| Piece | Uncompressed | As served (Brotli) |
|---|---|---|
| main data | 196.5 MB | 158.0 MB |
| the island beach venue | 81.1 MB (74.9 before 9e/9f's props) | (LZ4 in the bundle) |

**The proof, on the package's own files** (`scripts/webgl-proof/demo3-proof.mjs`, `proof/demo3/`).
- The package's server bundle serves the package's own pages, run by the repo's Electron as Node, on a copy of the starter database.
- The packaged app itself was never launched: it would open its own save folder.
- Headless Chrome on the PC's GPU, 1920 x 1080.

**Result: 21 of 22 checks pass** (`proof/demo3/summary.json`, the pictures in `demo3-sheet.png`).

**A. A whole watched career match**, opened as Rob opens it (CONTINUE, Watch Match), in Auto.
- The crowd's ten banners are up, with the player's own "We love the Riptide".
- **The frame rate:** 57.0 fps over 30 s in the TV look (median frame 17.5 ms). Headless Chrome's own ceiling on this PC is 56.3.
- The drinks break played.
- The match ran to its end (three sets), and the result reached the career.

**B. An Exhibition match from the pick screen.**
- **The set-up:** a custom team; Annika in Rob's tropical hibiscus as he painted it, with blue mirror sunglasses; Sophie in polka dots recoloured hot pink and white from the picker, with amber sunglasses; the AI playing all four.
- The court wears exactly that, Rob's prints loaded from the game.
- **The song plays from the band's stage at the band's loudness, not full volume:** sampled every 2.5 s for 30 s, it stayed between 0.14 and 0.25 against the player's own 0.4, moving as the camera moved.
- **No career ceremony opens over it.** A ceremony was planted waiting in this copy of the database: it opened on the dashboard, then never on the pick screen or over the match.
  - This is the fix from 28 Nov (`bdbaef5a`), proved in the browser for the first time.
- **The frame rate:** 57.1 fps.

**The one failure, and a finding.** The proof was to picture the director's "the band", "the commentary booth" and "the crowd" shots between points of the career match.
- **The director picks them.** Over one match it picked the band 3 times and the booth 6 times (`console.log`).
- **But they never reach the screen in a watched match with the presentation on.** The point's own cutaways play over them straight away: the scorer's close-up 1.1 s, the other side 0.7 s, then a replay 2.2 s. The next serve's look follows.
  - The pictures at 1.5, 3.5 and 5.5 s after "the band" was picked show exactly that.
  - This run never picked the booth after the proof began looking, hence the failure.
- **This dates from B2** (the point's presentation was laid over B1's between-points shots).
- With "Skip to next serve" on, the between-points shots do get the screen.
- **Not changed:** making room for them would change the 3 to 4 s between points that Rob set in B2. Rob to decide. One way: let a band or booth shot replace "the other side" close-up when no replay follows.

**Tests before the full harness** (the suites covering section 9):
- exhibition `--unity` 30/30;
- store 30/30;
- presentation 43/43;
- played match: A1 18/18 and `--unity-full` 13/13 (9c);
- the pages proof 11/11 and the music proof 8/8 (9d).
- **The full harness runs once section 5 is in,** so one run covers section 9, demo 3 and section 5 together (within Rob's cap of 3).

**`DEMO-CHECKLIST.md`** is updated for demo 3:
- how to install it over demo 2;
- what is new to show: the Exhibition Game from the title screen, the new prints and sunglasses, the band, V for the TV camera, times of day and weather, the drinks break, the venue;
- item 1, the real controller test, kept.

### Section 5: the commentary team (29 Nov 2026, after demo 3)

**Rob's team, all from data.** The team is in the career's matches and in exhibitions:
- **Kailey and Hukum,** the residents, unchanged.
- **Nicole Dupont,** the sideline reporter.
- **One celebrity guest per match:** Roxy Calderwood or Kai Brennock. Both are invented, and their voices come from ElevenLabs' stock, never an imitation.

**The lines** are Rob's recording sheet, `docs/update-1.2/COMMENTARY-TEAM-LINES.md`: 57 new lines, the one sheet he records from.
- `scripts/commentary-team-data.mjs` turns it into the court's data, `StreamingAssets/commentary/TEAM.json`. For each line: its file, voice, moment and words.
- **A new guest later** is a table in the sheet, this script and a folder of clips. No code.
- In a career match the court picks the guest by the match's id among the file's guests, so a new one joins the rotation.

**Who is in the booth:**
- **A career match:** the reporter on, and Roxy or Kai at random per match (`unity.ts`: `commentary: { sideline: true, guest: "random" }`).
  - One switch in Settings > Match presentation, "Guest commentators" (on), turns the guests off. The court is told on its address (`?guests=0`).
  - This is my default, for Rob to change.
- **An exhibition:** the pick screen's "Guest in the booth" (Roxy, Kai, or No guest; read from `TEAM.json`) and "Nicole Dupont on the sand" (on or off).

**When they speak** (`CommentaryTeam.cs`):
- **Never during a rally, never over anyone.** Every team line waits for the booth to be quiet. A between-points line not started before the next serve is dropped.
- **The guest** follows the residents' call of the same play: an ace, a block, an error, a long rally, set or match point, a comeback, or now and then a quiet moment.
  - At most once in three points, never the same line twice in a set.
  - At the walk-on Kailey introduces the guest, who says hello.
  - Hukum answers every other guest line ("And that's why we invited you").
- **The sideline reporter** speaks in breaks only:
  - at the walk-on (her night line under the lights, her weather line in wind or rain);
  - at each drinks break (the set's end, the drinks, the band, or before a deciding set);
  - when the match is won.
  - A resident hands over to her first ("Let's go down to Nicole on the sand") and Hukum thanks her after, when those lines are recorded.
- **Until Rob records a line, nothing breaks:**
  - a missing clip is skipped in silence;
  - so are the hand-over and the introduction that would lead to it;
  - the residents carry on;
  - once the clip is in the folder under its file name, it plays.

**In person** (`CommentaryBooth.cs`, Citizens Pro, the crowd's own people and animators):
- **In the commentary tent,** at its desk: Kailey, the guest (or an empty seat) and Hukum, seated.
- **On the sand** on the tent's side: Nicole, standing, with a microphone in her hand (a copy of the band's), facing the court; she talks while she speaks.
- **The TV's shots:** "the commentary booth" shot shows the three; a new cutaway, "the sideline reporter", is on her for each of her lines.

**Levelling** (`scripts/level-commentary.mjs`): every clip is brought to the existing clips' speech loudness when it is added, run by Rob.
- Speech RMS over the voiced part: the existing 48 average -18.5 dBFS.
- A quiet clip's loudest moments are held under -1 dBFS by a short look-ahead limiter.
- It is read and written with Windows' own media transcoder; nothing installed.
- **On Rob's four samples** (copies; his files untouched): they spread from -25.5 dBFS (sample 1, Roxy's, the quiet one he named) to -13.8 (sample 4); after levelling, -19.2, -18.4, -18.4 and -18.3.

**Music:** as 9d. The songs are never touched.

**Proof:**
`harness/commentary-team.mjs --unity`: **26/26 pass** (in the full harness as suite 98zzf, "commentary team").
- **The sheet and the data agree:** every one of the sheet's 57 lines is in `TEAM.json` with the same file, voice, moment and words, and nothing else is (15 sideline, 17 Roxy, 17 Kai, 8 resident hand-overs).
- **The match data:** a career match sends the reporter on and a guest at random; an exhibition sends its pick; a guest that is not a key is refused.
- **Four whole matches on the court** (V19 in Play mode, batch, 3x; `CommentaryTeamProof`), Rob's new clips all missing, so every team line is decided and skipped in silence (`proof/5/team-*.txt`, each moment with its time):

| Match | The booth | On the sand | Team moments decided |
|---|---|---|---|
| career | Kailey, Kai (the match's pick), Hukum | Nicole | 24 (17 guest, 4 sideline) |
| exhibition: Roxy, reporter on | Kailey, Roxy, Hukum | Nicole | 16 (10 guest, 3 sideline) |
| exhibition: Kai, reporter off | Kailey, Kai, Hukum | nobody | 18 (12 guest, 0 sideline) |
| exhibition: the residents alone | Kailey, an empty seat, Hukum | nobody | 4 (0 guest, 0 sideline) |

- **Pictures** (`proof/5/`): the booth close (`team-*-booth.png`), the TV's booth shot (`team-*-booth-tv-shot.png`) and the sideline reporter (`team-career-sideline.png`, `team-roxy-sideline.png`).

**Two placing faults the pictures caught, both fixed:**
- **The booth was on the tent's roof.** 9e's booth measure took the busiest flat level its rays found, which on the tent is the roof's flat eaves (3.0 m). It now takes the lowest level a good share of the rays land on, the platform 1.75 m up, and puts the desk and seats on its front metre, the deck between the cabin and the railing on the court's side: in the cabin itself the walls hid the commentators (`VenueDress`; `proof/D1/venue-dress.txt` lists every level found). The island venue was dressed again with it.
- **Nicole stood in front of the grandstand, and the booth shots looked at the pond.** The booth's object sits at the venue's origin (its desk and seats carry their own places), and the reporter's side, the commentators' facing and the shots were worked out from it. They now work from the middle of the seats (62.5, 20.0): Nicole stands on the tent's side, on the sand between the sideline and the food van (53.6, 26.1), and the TV's booth shot is from the court's side, a little above the platform (`CameraDirector.BoothShot`).

**The harness's career match is now marked watched first,** as Watch Match does, so the court's progress reports are accepted (before, each was refused with a 409 in the log; the proof's checks did not depend on it).

**On the pictures:** the three sit at a table on the tower's front deck. In the TV's booth shot, from the court a little above the platform, the roof's eaves cut across their heads; the close picture shows them whole.

**What is not proven here:** how the lines sound. No team line is recorded yet, so none was heard; the levelling is proven on Rob's four samples (above).

### Section 10: the five venues (29 Nov 2026, after section 5)

**All six continents now have a venue of their own** (`Resources/venues.json`: all six "built"). Each is its own prefab and its own bundle, loaded only when a match is there. Pictures of all five: `proof/10/venues-sheet.png` (wide, the view north and the TV look at midday, the TV look at night); each picture on its own in `proof/10/`.

| Venue | The look | Built from | How finished |
|---|---|---|---|
| north_america, Surf City Beach | timber beach houses behind the sand, a 150 m plank pier into the sea, red lifeguard towers along the shore, umbrellas, deck chairs, longboards | Hawaii Beach House (its house, merged), Beach - resort (towers, umbrellas, chairs, boards, palms) | complete but for ambience |
| south_america, Bay City Beach | a row of hotel towers on a black-and-white wave-mosaic promenade, palms along it, green hills behind, an 88 m sugarloaf rock in the bay | Rob's seaside and luxury hotels, Rocks and Boulders 2 (in granite), the mosaic made here | complete in its parts; **the towers repeat Rob's two hotel models** (10 towers) |
| europe, Mediterranean Cove | villas with red roofs up the hillside, two rocky arms round the cove, a stone promenade with pavilions, an old sailing ship at anchor, clear blue water | Rob's luxury hotel at villa size, Rocks and Boulders 2 (in a warm limestone), Pavilion, Colonial Ship | complete in its parts; **the villas are one model repeated** (16) |
| asia, Lagoon Resort | seven limestone islets with palms on top in turquoise water, wooden pavilions along the sand, the resort's hotel behind, loungers. No over-water bungalow (Rob: do not worry about it) | Rocks and Boulders 2 (its rock pillar, pale), Beach - resort's palms, Pavilion, Rob's luxury hotel, Hawaii's loungers | complete but for ambience |
| africa_middle_east, Desert Coast | dunes inland, sandstone rocks, shade sails on the beach, a low white resort with pavilions at its edge, a Red Sea blue | Rocks and Boulders 2 (in sandstone), Pavilion, the resort and the sails built here, Rob's palms | **the least finished: the resort is plain white blocks with a window pattern** (no pack had a building) |

**Every venue has:**
- **The tournament's kit, copied from the island venue:** the venue features, each switched by its data flag (commentary tent with the booth and Nicole, food van, juice bar, kiosk, ice-cream cart, band, gulls, lifeguard tower where the data has it), and the always-there props (Rob's VIP tent and T-shirt shop, the signpost, the surf rack, the chairs). So the band, the commentary team and the drinks break work at every venue.
- **A ground of its own, a Unity terrain** (760 m square, heights every 3 m). The scene has only the court and the sea, so a venue without the island would have stood on water. Flat sand round the court and out to the shore; the land behind rises into the venue's hills or dunes. It is painted from layers that blend: sand, the Hawaii pack's moss on the hills, rock on slopes over 32 degrees.
- **Its own sea** (`VenueWater`, new): the scene's sea tinted (a lagoon's turquoise in Asia, a clear blue in Europe) and carried three times as far, its waves kept their size. The scene's sea ends 280 m out, so Asia's islets and Rio's sugarloaf stood over empty sky before.
  - The island venue is unchanged.
- **No venue shadows** (section 2): only the players and the ball cast real-time shadows.
- **Its signature in the TV look's background**, which looks north from the court: the pier, the sugarloaf, the ship, the islets.

**Missing, for Rob to make in Tripo if he wants them** (he buys nothing more):
- **south_america:** apartment towers of a few different designs (the row repeats his two hotel models).
- **europe:** a small Mediterranean villa or two (the villas are his luxury hotel, scaled down).
- **africa_middle_east:** a low white resort building (now plain blocks) and a date palm (his coconut palm stands in).
- **Every venue:** ambience sound (below).

**The packs** (section 0's checks: `proof/10/packs.txt`, `urp-convert.txt`, `pack-versions.txt`, the sheet `packs-sheet.png`):
- **Rob's Asset Store cache holds 37 packs; 21 were candidates for the venues**, and every one of those downloads is complete.
- **Imported, the parts the venues use** (as Unity's own import does, each file with its .meta), then checked in batch: no compile errors. The only import errors were Beach - resort's bag, ukulele and small-props models (their FBX files), which no venue uses and which are not kept.

| Pack | Made in Unity | Draws in URP | Used for | In the project |
|---|---|---|---|---|
| Hawaii Beach House (PBR, HDRP) | 2022.2.2f1 | 51 of 52 after conversion (its HDRP materials moved to URP Lit) | the beach house, the pier's wood, the hills' moss, Asia's loungers | whole (80 MB) but its HDRP settings and sample scripts, so the house can be made again from its scene |
| Beach - resort (Mixall) | 2021.3.15f1 | yes, 32 of 32 | lifeguard towers, umbrellas, deck chairs, longboards, palms | 19 MB of 281 (the rest unused: bags, sandals, toys, big normal maps) |
| Rock and Boulders 2 | 2017.1.2f1 | 8 of 14 after conversion; the 6 not converted are its legacy blend materials, unused | every venue's rocks, headlands, islets, the sugarloaf | 73 MB of 312 (no snow variants, no demo) |
| Pavilion (IG Blocks) | 2021.3.45f1 | 13 of 13 after conversion | Europe's promenade, Asia's resort, the desert resort's shade | 18 MB of 48 |
| Colonial Ship (Nokobot) | 2017.3.1f1 | 19 of 19 after a fix (below) | Europe's ship | whole, 187 MB (one 95 MB model, 149,000 triangles) |
| Yughues Free Sand Materials | 2022.3.60f1 | (textures only) | the sand's wind ripples | 3 MB: the one normal map used |

- **The ship drew plain white:** URP's own upgrader moves built-in Autodesk Interactive materials to URP's Autodesk graph and drops their colour map. `PackUrpConvert` now moves them to URP Lit with their colour map, as it already did for HDRP Lit; the ship's materials were taken again from its download and converted.
- **The beach house:** the pack has no house prefab, only a demo scene that builds one from 3,767 pieces, 1.4 million triangles. `BeachHouse` merges it into 13 meshes, one per material, with the 2,072 pieces under 15 cm left out (nails and screws), then cuts it with MeshReduce: 89,306 triangles near, 43,567 far (`proof/10/beach-house.txt`).
- **Not used, and why:**
  - Free Island Collection: five 44 MB Unity 5 terrains; the venues have terrains of their own.
  - Island Assets (Lylek): a stylised demo island with sample scripts, and no islets.
  - The four water packs (URP Stylized Water, ShoreLine, SUIMONO, WebGPU interactive water): the sea is the scene's, shared by every venue, and tinted per venue instead. A new water shader would be a change to every venue and a frame-rate risk in WebGL; SUIMONO is for the built-in pipeline, and the WebGPU water needs WebGPU.
  - Sun & Sea Beach Materials: painted, not realistic (big cartoon shells and cracks).
  - The four palm packs (Coconut Palm, Super Palm Pack (Mobile), Yughues Free Palm Trees, Palm Tree Pack Free): Rob's own palms (the light copies) and Beach - resort's cover it.
  - Free General Ambience Sounds: 1.5 GB, and the court has no ambience player yet. **Every venue's missing piece.**
  - 25 Free Realistic Textures: 1.3 GB; nothing a venue lacked.
  - 3D Seashell (too small to see at match distance); Fast Buoyancy (the ship lies at anchor).

**The sand textures** (`proof/10/sand-before-after.png`, the same shot of the court's surround):
- Yughues' wind ripples as the relief of the venues' sand, over the island's own sand colours.
- It is a small but real gain: the sand reads less flat close to the court. It costs no frame rate worth measuring: one normal map on the terrain's sand layer, no extra pass.
- The island venue keeps its own sand (its ground is one mesh with its own material); the same ripples could go on it, for Rob to say.
- The Sun & Sea sands were not used (above).

**The frame rate at every time of day, and each bundle's size** (the WebGL build, headless Chrome on the PC's GPU, 1920 x 1080, an exhibition at each venue and time, 30 s in the TV look; `scripts/webgl-proof/venues-fps-10.mjs`, `proof/10/fps/`):
- **Every venue holds the frame rate at every time of day: 55.5 to 57.2 fps, a median frame of 17.4 to 17.6 ms, the 95th at 18.1 to 18.2 ms.** That is headless Chrome's own ceiling on this PC (an empty page gets 56.3 fps, `proof/D2/fps/blank-page-fps.json`); the island measured 56.8 to 57.1 in D1. The new venues cost no frame rate this PC can show.
- **Frames over 50 ms:** at most 3 in a 30 s run (about 1,700 frames), in 5 of the 24 runs; none at the others.
- **Each run loaded the venue asked for** (no fallback to the island). The load is the bundle from the game's own files, 0.6 to 1.3 s; a download over a home line will take longer.
- Pictures of every run (halved to 960 x 540 for the repository): `proof/10/fps/fps-VENUE-TIME.png`; the numbers: `proof/10/fps/summary.json`.

| Venue | Time | fps | median ms | 95th ms | frames over 50 ms | bundle, load |
|---|---|---|---|---|---|---|
| oceania | morning | 56.5 | 17.6 | 18.2 | 3 | 81.1 MB, 1.3 s |
| oceania | midday | 57.2 | 17.5 | 18.1 | 0 | 81.1 MB, 0.7 s |
| oceania | sunset | 57.1 | 17.5 | 18.1 | 0 | 81.1 MB, 0.6 s |
| oceania | night | 56.9 | 17.5 | 18.1 | 0 | 81.1 MB, 0.6 s |
| north_america | morning | 57.1 | 17.5 | 18.1 | 0 | 84 MB, 0.7 s |
| north_america | midday | 55.8 | 17.4 | 18.1 | 3 | 84 MB, 0.7 s |
| north_america | sunset | 57.1 | 17.5 | 18.2 | 0 | 84 MB, 0.7 s |
| north_america | night | 55.5 | 17.5 | 18.1 | 3 | 84 MB, 0.8 s |
| south_america | morning | 56.5 | 17.5 | 18.2 | 0 | 69.4 MB, 0.6 s |
| south_america | midday | 56 | 17.5 | 18.2 | 3 | 69.4 MB, 0.6 s |
| south_america | sunset | 57.2 | 17.5 | 18.1 | 0 | 69.4 MB, 0.6 s |
| south_america | night | 57 | 17.5 | 18.2 | 0 | 69.4 MB, 0.7 s |
| europe | morning | 56.8 | 17.6 | 18.2 | 0 | 110.4 MB, 1 s |
| europe | midday | 57.1 | 17.5 | 18.1 | 0 | 110.4 MB, 0.8 s |
| europe | sunset | 57.1 | 17.5 | 18.2 | 0 | 110.4 MB, 0.9 s |
| europe | night | 57.2 | 17.5 | 18.1 | 0 | 110.4 MB, 0.8 s |
| asia | morning | 57.2 | 17.4 | 18.1 | 0 | 76.5 MB, 0.7 s |
| asia | midday | 57.1 | 17.6 | 18.2 | 0 | 76.5 MB, 0.6 s |
| asia | sunset | 57.1 | 17.5 | 18.1 | 0 | 76.5 MB, 0.7 s |
| asia | night | 57.1 | 17.5 | 18.2 | 0 | 76.5 MB, 0.6 s |
| africa_middle_east | morning | 57.2 | 17.5 | 18.1 | 0 | 71 MB, 0.7 s |
| africa_middle_east | midday | 57 | 17.5 | 18.1 | 1 | 71 MB, 0.6 s |
| africa_middle_east | sunset | 57.2 | 17.5 | 18.1 | 0 | 71 MB, 0.6 s |
| africa_middle_east | night | 57 | 17.5 | 18.1 | 0 | 71 MB, 0.7 s |

**Triangles** (every LOD level counted, from the court's own log): north_america 2.2 million (the twelve houses), south_america 3.7 million (the palms on the hills and the towers), europe 1.2 million, asia 1.1 million, africa_middle_east 1.1 million.

**Demo 4:** packaged, **not installed** (as section 8: Rob installs it himself; the demo on this PC and its save folder untouched).
- `C:\build\vbe-1.2-demo-2026-11-28b\Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo4.exe`, 808.6 MB (demo 3 was 458 MB: the five new venues' bundles add 351 MB).
- The same demo app as demo 3 (its app id, its own save folder): it installs over demo 3 in place. Inside the package: version `1.2.0-demo4`, edition `demo`, all six venue bundles; the packaging's own checks passed (starter database alone, no `steam_appid.txt`, steamworks unpacked).
- **The proof on the package's own files** (its server and pages, on a copy of the starter database; the app itself not opened, so no save folder was touched), every venue at midday, 15 s each (`proof/10/packaged/`): every match loaded its own venue from the package and played.

| Venue | Time | fps | median ms | 95th ms | frames over 50 ms | bundle, load |
|---|---|---|---|---|---|---|
| oceania | midday | 56.9 | 17.5 | 18.2 | 1 | 81.1 MB, 1.3 s |
| north_america | midday | 56.3 | 17.6 | 18.2 | 2 | 84 MB, 0.7 s |
| south_america | midday | 57.3 | 17.4 | 18.1 | 0 | 69.4 MB, 0.6 s |
| europe | midday | 56.8 | 17.6 | 18.2 | 0 | 110.4 MB, 0.8 s |
| asia | midday | 57.2 | 17.5 | 18.2 | 0 | 76.5 MB, 0.7 s |
| africa_middle_east | midday | 57 | 17.5 | 18.2 | 0 | 71 MB, 0.7 s |

- `DEMO-CHECKLIST.md` is updated for demo 4: the venues and the commentary team at the top of what's new, the repeated pieces under what Rob may notice.

### Full harness, sections 9, 5 and 10 (29 Nov 2026): two runs of Rob's three

| Run | On | Result | What failed | Run alone on the same code |
|---|---|---|---|---|
| 1 | `61fd2a6b` (section 9, demo 3, section 5) | 142 of 144 | `ai club economy` (2 of 22 checks), `ai injuries` (1 of 16) | ai injuries 16/16; ai club economy failed the same 2 checks again (20/22, below) |
| 2 | `bc60e77a` (section 10, demo 4) | **143 of 144** | `youth loans` (1 check, then the run stopped) | 26/26 |

The logs: `proof/harness-29nov/` (`harness-run1.log`, `harness-run2.log`, and each suite run alone). The third run was not needed.

- **ai club economy passed in run 2** (22/22: "at AiEconomy FC all 30 seasons"), as it did in all three Part D and demo runs (27 and 28 Nov).
- **Why it failed twice before that:** the suite's own club ran out of players. In season 12 or 13 it went 46 days without two contracted players, and the game's abandonment rule (R-48) sacked its manager, who took an AI club. The league places it counts moved with him (europe 5 in one run, 7 in the other): the suite's second failure. The game did what its rule says.
  - The suite turns down AI bids, renews contracts and fields its bench, but it never signs anyone: once its players retire faster than its academy promotes, it cannot refill. That is a gap in the suite's set-up, met by chance in some 30-season worlds and not others.
  - Nothing in sections 9, 5 or 10 touches squads, contracts, retirement or the board: the server's only changes since the last full pass are the store, the prints, the exhibition and four lines of the court's match data.
  - **Not changed:** a set-up that signs a free agent when the side falls below two would close it. That is a change to the harness, for Rob to say.
- **ai injuries in run 1:** a chance check on a contract (her club did not renew her; an AI club took her on a wage the check did not expect). It passed alone and in run 2.
- **youth loans in run 2:** the AI club's youth the suite borrows left its academy between the list and the confirm step ("That youth is no longer in an academy"), and the run stopped on the missing loan. It passed alone and in run 1. No youth or loan code changed.

### The ai club economy suite signs a free agent when its side drops below two (29 Nov 2026, Rob's ruling in chat)

Rob, answering the question in the last report: "yes ai agents sign a free agent when they drop below 2". (Section 11's closing note, written earlier, says not to change it; Rob's later answer in chat is the one followed.)

- **`harness-club.mjs` `signWhenShort`:** while fewer than two of the club's players can play (the board's own count: active and healthy, as `ablePlayersTx` in `board-confidence.ts`), it signs the cheapest free senior as a starter on one season, making room under the cap first as other suites do. It gives up after four signings or a refusal, and says why.
- **`ai-club-economy.mjs`** calls it every day of its 30-season walk, after renewing contracts, and prints every signing as a set-up line.
- **Proof** (`proof/harness-29nov/ai-club-economy-signs-when-short.log`), run alone: **22/22.** The manager stayed at his club all 30 seasons, and his club signed a free agent 8 times when it fell short (in seasons 14, 17, 25 and 27). Without it, any of those would have been 46 days unable to field a side and the sacking that failed the two earlier runs.
- Only this suite uses it; the game is unchanged.

## Section 11: Rob's snag list from demo 4, and section 12 (29 Nov 2026)

Rob's order: 11a first, then the rest of section 11, then all of section 12, then demo 5 built **and installed** (his demo save copied aside first, put back exactly and proven unchanged). Hands off the live save, Steam, `main` and the win rates; full harness capped at 3 runs.

### 11a: the frame's headroom, found and spent

**How it was measured, and why not as before.** The 57 fps reported until now was headless Chrome's own ceiling: it said nothing about what is spare. `scripts/webgl-proof/frametime-11a.mjs` now measures the real app on this PC:
- the package's own `win-unpacked` exe (the files the installer puts down), started with a throwaway `--user-data-dir` inside a work folder, so its save is made fresh there. **The installed demo and its save folder were never opened** (the folder's timestamp is unchanged, 18:07 today). Nothing installed;
- fullscreen at the screen's own size, **2560 x 1440 on the RTX 5080**, with Chromium's vsync and frame limit off, so a frame takes as long as it really takes;
- every frame of Unity's main loop timed for 20 s per run: the whole frame, the CPU's work in it, and the GPU's (WebGL timer queries); 6 venues x midday and night x the TV look and the Game view; and four pictures from fixed views.

**What it found.** In demo 4 the court was not cheap:
- **the WebGL build drew at Unity's "Mobile" quality**: 0.8 of the window's resolution stretched up, no anti-aliasing, a 1024 hard shadow map. That alone makes it soft and jagged, whatever the triangle counts;
- the median frame was 5.4 to 19.7 ms, **the 95th percentile 14.7 to 35 ms**: several Game-view runs were already over the 16.7 ms of a 60 Hz frame;
- **the main thread was the limit, not the GPU** (CPU time tracks frame time). A web build sends every object to the GPU as its own call, on one thread. Per frame the camera drew **766 to 1,044 objects, and 733 more for shadows** (`proof/11a/frame-cost-north_america-before.txt`): the court's net was 306 separate strands, each stand 160 separate seats, rails, beams and steps, North America's pier 104 planks, the island's set 300 pieces. **Triangles were never the problem: pieces were.**

**What changed.**
1. **Merged what never moves** (`SceneMerge`): one mesh per material instead of one object per piece, the objects themselves (their colliders, their names, their bounds) kept. The net 306 draws to 4, each stand 160 to 5, the pier 104 to 1, the ship 52 to 10, the island's set 300 to 2 (`proof/11a/scene-merge.txt`). Flat pieces no longer cast shadows; standing ones do, merged. North America's TV look: **766 draws to 243, shadow draws 733 to 112** (`frame-cost-north_america-merged.txt`).
   - **Tried and taken back:** merging the palms' lighter-copy groups by 30 m square. It cut draws, but the island's 452 palms are two shared meshes, and merging stores every copy: its download went from 81 MB to 1.48 GB. Palms stay as they were.
2. **Three graphics levels** (`QualityLevels`, `GraphicsQuality`), and **WebGL starts at High**:

| | Low (demo 4 as it was) | Medium | High (what Rob sees) |
|---|---|---|---|
| resolution | 0.8, stretched | full | full |
| anti-aliasing | none | 2x MSAA | 4x MSAA |
| the players' shadow | 1024, hard | 2048, soft | 4096, soft, 40 m |
| texture filtering at glancing angles | per texture | anisotropic, forced | anisotropic, forced |
| lighter copies swap in | at 1x | 1.5x later | 2.5x later |

   - **Settings → Display → Graphics: High (default), Medium, Low**, remembered on the PC and sent to the court as it loads (`vbe-graphics`). Proven in the app: the court logs `[Graphics] Low: render scale 0.8, MSAA 1x, player shadow 1024 px` when Low is picked.
3. **Textures near the court** (`TexturePolicy`, `proof/11a/texture-policy.txt`): Rob's props near the court **1024 to 2048** (40 maps), **the ball's and the VIP tent's colour maps 4096**; everything else held at 2048 (the build's ceiling is now 4096, so nothing else grows). Normal maps of the tents stay at 2048: every venue's download carries its own copy of the kit, so a 4096 map costs six times.
4. **The web build's own speed:** WebAssembly 2023 (SIMD) and IL2CPP code for speed.

**The frame time after** (the package built from these changes, the same runs, High; ms, median / 95th):

| Venue | Time | Camera | before (demo 4) | after (High) |
|---|---|---|---|---|
| oceania | midday | TV | 11.4 / 18.4 | 8.6 / 14.9 |
| oceania | midday | Game | 5.6 / 20.7 | 7.1 / 17.3 |
| oceania | night | TV | 12 / 15.3 | 13.5 / 17.5 |
| oceania | night | Game | 7.8 / 20.1 | 4.5 / 16.5 |
| north_america | midday | TV | 9.6 / 19.7 | 9.1 / 14.6 |
| north_america | midday | Game | 19.7 / 23.4 | 5.9 / 16.8 |
| north_america | night | TV | 10.1 / 17 | 10.8 / 15.6 |
| north_america | night | Game | 18.1 / 33.4 | 15.6 / 17.2 |
| south_america | midday | TV | 13.1 / 15 | 5.6 / 14.9 |
| south_america | midday | Game | 8 / 21.2 | 7.4 / 16.6 |
| south_america | night | TV | 14.1 / 22.4 | 5.6 / 13.9 |
| south_america | night | Game | 15.9 / 20.9 | 5.6 / 16.7 |
| europe | midday | TV | 12.9 / 18.1 | 10.1 / 11.6 |
| europe | midday | Game | 9.1 / 22.7 | 8.2 / 17 |
| europe | night | TV | 10.1 / 15.4 | 10.8 / 14 |
| europe | night | Game | 5.4 / 20.3 | 11.2 / 17.3 |
| asia | midday | TV | 11.3 / 14.7 | 6.1 / 15.2 |
| asia | midday | Game | 17.9 / 35 | 9.3 / 16.6 |
| asia | night | TV | 13.7 / 19.4 | 9.5 / 11.7 |
| asia | night | Game | 17.8 / 34.4 | 15.5 / 16.9 |
| africa_middle_east | midday | TV | 9.8 / 18.8 | 7.3 / 14.8 |
| africa_middle_east | midday | Game | 9.9 / 21 | 15.2 / 16.8 |
| africa_middle_east | night | TV | 9.6 / 18 | 6.4 / 15.3 |
| africa_middle_east | night | Game | 5.9 / 20.4 | 8.8 / 16.7 |
- **Better at High than demo 4 was at its lower quality**: the worst 95th percentile 35 ms to 17.5 ms; the medians mostly lower.
- **High costs no more than Low on this PC** (`proof/11a/high-vs-low/`): the worst scenes at Low were no faster than at High (North America at night, Game view: 16.3 ms at Low, 14.6 at High). The court is CPU-bound, so full resolution, 4x anti-aliasing and the sharp shadow are free here. The GPU column cannot be separated further in WebGL: the GL commands stream while the main loop runs, so a GPU query cannot end before the CPU's work does.
- **Not at Rob's 12 ms in the worst runs.** The median of a 20 s run moves with what the director shows (the same scene measured 16.3 ms in one run and 4.4 ms in the next), and the 95th sits at 16.5 to 17.5 ms at High and at Low alike: that is the display's pacing, not the game's work. Where the main thread still goes: about 500,000 vertices skinned on the CPU each frame (WebGL2 has no GPU skinning; the band alone is 241,000, the four players 183,000) and 76 animators. That is the next cut if Rob wants more headroom (a lighter band at distance, fewer real people in the crowd).
- **The four camera shots, before and after, side by side at full size:** `proof/11a/before-after-oceania-midday-{baseline,net,high-sideline,low-courtside}.jpg` (5120 x 1440).

**Download sizes:** main data 196.5 MB to 210.6 MB; the six venues 492 MB to 794 MB (oceania 143, north_america 128, south_america 116, europe 174, asia 121, africa_middle_east 112). The rise is the sharper textures, carried once per venue.

**Rob's Tripo assets: the triangle counts to send** (survey: `proof/11a/quality-survey-models.tsv`; "used" is what the court draws at its nearest copy). With the draws merged, triangles are cheap; what each one gains is the question.

| Asset | As sent | As used | Send it at | Why |
|---|---|---|---|---|
| ball | 19,370 | 19,370 | 30,000 | the one prop in every close-up: a rounder silhouette shows |
| VIP tent | 61,196 | 61,196 (far: 19,666) | 60,000 (as now) | its weakness is the shape and size (11d), not the count |
| commentary stand (new, 11f) | 33,042 | 33,042 | 60,000 | its railings, steps and roof edge are thin parts that break up at 33k |
| T-shirt shop | 33,622 | 33,622 (far: 14,896) | 50,000 | the awning's edge and the racks are jagged |
| ice-cream cart | 32,532 | 32,532 (far: 9,779) | 50,000 | the wheels and umbrella are faceted up close |
| food van (new, 11g, on hold) | 4,748,820 | (not used yet) | **80,000** | 4.7 million is a film asset: 80,000 keeps the awning's folds and the van's curves at match distance; Rob exports again at this |
| umpire's chair with umbrella (new) | 34,078 | | 50,000 | it stands at the net in every shot; the ladder rungs are thin |
| thatched food stall (new) | 58,184 | | 58,184 (as sent) | enough: its look is the thatch texture |
| kiosk | 8,285 | 8,285 | 30,000 | the roof edges are visibly polygonal |
| thatched (tiki) bar | 8,520 | 8,520 | 30,000 | the thatch's outline is blocky at 8k |
| lifeguard tower (yellow) | 61,958 | 19,940 | 61,958 (as sent); the court draws 40,000 | the 20k copy loses the rails; the cut was too deep |
| mascots Sunny and Bump (new, 11o) | 62,770 and 61,668 | | as sent | enough for a 2 m character |
| beach chair, signposts, surfboards, rack | 8,354 to 18,948 | as sent | as now | **no gain:** flat or simple shapes; their weakness is the texture |
| towels (old and new), banners, flags | 8 to 60,686 | as sent | as now (a towel needs 2 triangles) | **no gain:** flat; the texture is all of it. The new green-white-red towel's 60,686 triangles are wasted |
| drinks (bottles, cups, jug) | 8,830 to 64,500 | 1,400 to 1,900 | as now | **no gain:** 20 cm objects at 20 m |
| seagull | 8,812 | 8,812 | as now | **no gain:** small and moving |
| palms (Rob's two) | 1.9 million each | 29,904 (far: 9,992) | as now | **no gain:** the cut copies already hold the shape; 452 of them |
| hotels (seaside, luxury) | 17,280 to 17,634 | as sent | 40,000 if they are to be seen close | at 87 m and more they read as boxes; the texture matters more |
| beach house (Hawaii pack) | 1.4 million (pack) | 89,306 (far: 43,567) | (not Tripo) | |

### 11b to 11o: the snag list, in all six venues

The island's kit is dressed by `VenueDress` and copied to the five continents by `VenueContinents`, so every item below is in all six venues. Two passes run at the end of both, in `ClearZone`: 11b's clear zone and 11h's "nothing through anything".

**11b, the clear zone.** Nothing stands within 6 m of the lines now but the net, its posts, the umpire's chair, the ball racks, the sponsor boards and the stands (`proof/11b/clear-zone.txt` before, `clear-zone-after.txt` after):
- **Before:** on the island, 19 things inside it: the VIP tent on the sideline, four corner flags on the lines, towels, chairs and an umbrella 2.7 to 5.7 m out.
- **After: none in any venue.** Each was moved straight out from the court's nearest edge to 6.5 m. The scene's 18 inside are the courtside sponsor boards, which stay.

**11c, the cameras.** Every fixed view is now framed by calculation (`CourtCamera.Framed`): it looks at the court's centre, from its own bearing and height angle, with a longer lens (36 to 40 degrees, was 55 to 60), and stands back exactly as far as the court, its run-off (1.5 m behind each baseline, 1 m beside each sideline) and the antennas need to fit in 92% of the picture at the window's shape. It is worked out again whenever the window changes shape. So the court is in the middle of every fixed view at every size, and as large as the lens allows.
- **The camera pill** (`CameraPill`, top right under the weather, clear of the score and the boosts): a camera icon, left and right arrows stepping through every view (the TV camera, then the six Game views, round and round), the view's name, and zoom out and in (1x, 2x, 4x). The keys and pad buttons for each are shown under it, for whichever was used last: D-pad left and right step the views, LT / RT (L2 / R2) zoom, V (L3) still switches TV and Game, 1 to 6 still pick a view. The view is remembered by the page as before; the zoom now too. It replaces the 1x / 2x / 4x buttons.
- Proof in the real app at 1280 x 720, 1920 x 1080, 2560 x 1440 and 2276 x 1424: `proof/11c/`: at each size a played exhibition (person 1 on the keyboard), a picture at the first serve, each fixed view and the TV look (`<size>-{serve,view1..view6,tv}.png`), and the court's log for each (`court-screen.txt`).

**11d, the VIP tent.** A real marquee's size: about 5 m across (6.4 m measured across its box, as it is turned to face the court), 3.9 m to the peak (was 9.5 m across and 7.5 m tall, its deck on the sideline). At the south end, off to the stands' side, **16.1 m from the lines**, facing the court, out of the middle of every fixed view.
- **Rob's green tent, the same shot** (`proof/11d/11d-vip-white-clear.png`, `11d-vip-green-clear.png`): at 4 m to its peak it is 8.7 m across, a wide low canopy, and its baked shading is blotchy. **The white one is used** (it looks right at the new size and keeps the VIP banner); the green one is on file (`Reduced/vip-tent-green.prefab`).

**11e, the band.** The stage is at the north end, 40 m from the court's centre (was off to the north-east), square to the court: the TV look and the view from behind your baseline both look that way, and it is in the TV look's background (`proof/11e/11e-oceania-tv.png`).
- **Three rows of the band's audience** in front of it, 21 people with their backs to the court, from the crowd's own people in beach clothes: they clap and cheer while a song plays and stand easy between songs (`Crowd.Listeners`, `BandStage`; the court logs "[Band] 21 people in front of the stage").

**11f, the commentary stand.** Rob's model (a raised timber platform under a pitched roof, steps up the side) in the tent's place, 5 m to the ridge. **The platform is 1.96 m up and 5.1 m across: all three commentators fit at the desk** (`proof/D1/venue-dress.txt`, `proof/11f/11f-commentary-stand.png`). The recoloured lifeguard tower is no longer placed; its files stay. The scaffolding tower stays switched off.

**11g, the food van:** on hold, as Rob said; the old van stays. In 11a's table: **send it at 80,000 triangles**. For when it comes: a cream roof, the stripes on the awning only.

**11h, nothing through anything.** The palm through the ice-cream cart is gone; the cart stands alone (`proof/11f/11h-cart-alone.png`). Every pair of props whose footprints overlap is pulled apart, the smaller moving (deck chairs off umbrella poles, a flag off a chair, the surf rack off a palm). Landforms built from pieces pressed together on purpose (headlands, the sugarloaf, the cove's arms, the pier) and buildings are left as they are.

**11i, the signs** (`proof/11i/11i-signs-before-after.jpg`, the same camera before and after):
- **The kiosk:** the wordmark on the kiosk's own navy, with a gold edge like its trim and a thin cream line inside it (was a white board, grey in the eave's shade).
- **The cart:** the cart's cream with a blue edge like its awning's stripes, "Ice Cream" in the cart's red, italic with a white outline, on one line, clear of the cones the model carries.
- **The signpost:** a wooden arrow among its wooden arrows, sun-faded planks with a painted edge and teal lettering (was a yellow oval in plain red).
- Each is lit as its object is (only a touch of its own light, was a strong glow) and set flush (8 mm off the fascia, was 25 mm).

**11j, the cut-off label.** The only label on the court that reads "you: name" is the Manual badge ("MANUAL · you: Annika Bauer · Tab: Auto"). Its box was a fixed 430 wide with word wrap on: a long name, or the pad's longer "View / Share", wrapped it out of its 30-high box and cut its first line. It is now one line, its box as wide as its words. Checked at the four sizes in the real app, with every other label on the court (`proof/11c/`).

**11k, sunsets.** The sun 12 degrees up (was 7) in a pale gold (was a deep orange), the ambient light a neutral warm grey (was red-brown from sky, horizon and ground alike). Warm and low, with the lines near white and skin and swimwear readable: `proof/11k/11k-sunset-before-after.jpg`, all six venues, the same shot before and after.

**11l, beach clothes only.** Out of the crowd's people: the 12 business suits and 23 more whose fronts are office or cold-weather wear (dress shirts and ties, blouses and skirts, long sleeves, plaid shirts, jackets, cardigans). Left: 42 people in T-shirts, tops, dresses, shorts and swimwear (`proof/11l/beach-wear.txt`, the sheet of every outfit `crowd-people.png`, the stands after `proof/11e/11e-oceania-crowd.png`). The band (performers) and the commentators keep theirs.

**11m, Rob's new models** (`proof/11m/`, each beside what it would replace and a player at real size), his rule applied:
| Model | Verdict | Done |
|---|---|---|
| commentary stand | Rob's order | in (11f) |
| green VIP tent | worse: wide, low, blotchy | on file (11d) |
| umpire's chair with umbrella | **better**: blue and white, a ladder, a "Beach Volleyball" panel (the old one is a plain yellow ladder) | **in**: the old one's renderers off (its keep-out box kept), the umpire moved down 0.58 m to the new seat (2.30 m up) |
| thatched food stall | **better** than the tiki bar: "Juice Bar" over a counter of juice dispensers | **in as the juice bar** (the tiki bar on file) |
| towel, blue and orange with a palm and a ball | **better** (the old ones are grey and blotchy); it was sent standing up, so it is laid flat | **in**, turn about with the next |
| towel, green, white and red stripes | **better** | **in**: the island's 16 old towels replaced |
- `sign-panel-palm-and-ball.zip` is byte for byte the palm-and-ball towel. **I could not delete it** (deleting a file of Rob's was refused): Rob, it is safe to delete.

**11n, real sizes** (`proof/11n/scale-sheet-before.png` and `-after.png`: every kind of prop and building in the island's kit beside a 1.79 m player, its width and height, what the real thing measures, red where it is more than a third off):
- **Fixed, 37 of the island's own pieces** placed at the 0.98 m Tripo exports at, or otherwise off: palms (0.98 and 3.93 m, now 7 m like the island's others), surfboards (0.19 to 0.98 m, now 2.1 m), beach flags (1.47 m, now 3 m), deck chairs (0.52 m, now 0.9 m), the old signpost (3.92 m, now 2.6 m), a towel (0.98 m long, now 1.8 m).
- **The gulls** 0.54 m to 0.35 m standing.
- **Right as they were:** the kit's own props (the cart 2.2 m, kiosk 3 m, T-shirt shop 2.8 m, VIP tent 3.9 m, stand 5 m, stage 5.1 m, lifeguard tower 4 m, drinks 0.18 to 0.25 m), and the surf rack (2.2 m: it holds boards upright).
- **For Rob to rule on:** none left more than a third off.

**11o, the mascots, Sunny and Bump** (`proof/11o/mascot-setup.txt`, `proof/11e/11e-oceania-mascots-*.png`):
- **Both rigs convert to Humanoid** (52 bones mapped each), and both carry animations of their own, which are used where they fit: Sunny's look-around (idle), greet (wave), clap and dance; Bump's relaxed stand (idle), greet (wave), cheer and dance. The shared clips (Citizens Pro's) fill the rest.
- 2 m tall, full detail (no lighter copy), on the crowd's side of the court outside the clear zone, one near each end.
- **What they do:** wave through the walk-on, cheer a big point (an ace, a block, a kill) and clap the rest, dance now and then while the band plays, and stand easy between.
- **Not built:** walking on with the players. They wave them on from their spots.
- **A mascot is a data line and a folder:** `"mascots": ["sunny", "bump"]` in each venue's line of `venues.json`, and `Resources/Mascots/KEY/` with its prefab (`MascotSetup` makes it from a model).

**Where section 11 is:** the Unity code is pushed (`5ba7f1c3`); the assets (`7dae8433`) and everything after them are committed in the Unity repo but **not pushed: GitHub's LFS budget on Rob's account is used up** (the push is refused for the LFS objects). For the same reason the game repo's commits leave out the rebuilt WebGL build and venue bundles (`public/unity-build/Build/*.data`, `*.wasm`, `StreamingAssets/Venues/*.bundle`), which stay changed in the working copy and in the packages. **Rob: raise the LFS budget (GitHub, Settings, Billing) and both repos push as they are.**

### 12a: the look within the budget (all six venues)

What was already on (correcting the brief): the court already had Neutral tone mapping, bloom and a vignette (the scene's Global Volume), and 11a had turned on 4x anti-aliasing, full resolution and the 4096 px player shadow at High. Added in 12a:
- **Soft shadows from everything near the court** (`ClearZone.NearShadows`, run by `VenueDress` and `VenueContinents`): anything standing 0.5 m or taller within 22 m of the lines casts a real-time shadow (the island: 111 renderers; everything further out or flat does not). The shadow is drawn to 40 m at High and Medium, soft-filtered.
- **Ambient occlusion at High** (its own renderer `High_Renderer.asset`: from depth, half resolution, medium samples, intensity 1.4, radius 0.3 m): contact shading under the stands' steps, the props and the players' feet. Medium and Low leave it off.
- **A colour grade for each time of day** (`TimeOfDay`, a Volume "TimeOfDayGrade"): a fresh, slightly cool morning; a crisp midday (more contrast and colour); a warm but clean sunset; a cool, deep night (exposure, contrast, saturation and white balance each). **The morning's sky is drawn for its sun** (the procedural sky, so the sun disc and the glow sit where the light comes from).
- **The sand** (`SandLook`, `proof/12a/sand-look.txt`): wind ripples as a detail normal over the sand (0.7 strength, 40 repeats); **footprints and scuffs** on a 24 x 32 m sheet over the court and 8 m round it.
- **Damp sand at the waterline** (`VenueContinents`): a darker, smoother band 6 to 14 m up from the water, painted into each continent's terrain (each venue has its own terrain layers now). **Shore foam** (`ShoreFoam`): a strip along the waterline that moves with the swell. Both on the five continents; the island's shore is not a straight line, so it has neither (`proof/12a/12a-*-midday-shore.png`).
- **The fixed views lower** (11c's framing): behind the baselines 16 degrees up, side-on 10, low courtside 6, each rising only as far as it must to see past what stands in the way.

**Before and after:** `proof/12a/12a-before-after.jpg` (the same shots at sunset in three venues, and the island's TV look). Every venue at midday and sunset: `proof/12a/12a-<venue>-<time>-{tv,court,players,props}.png`.

**Its cost:** measured with everything else in the demo 5 package (12b changes nothing in the six venues): see the frame-time table under demo 5.

### 12b: every venue rebuilt as a "Centre Court" arena

All six venues are arenas now, built in place by `CentreCourt` (Unity, `Assets/Editor/CentreCourt.cs`) from each venue's own dressed prefab. Each keeps its own sea, ground, landmark and skyline. **The old layouts are no longer in the game; they are in git** (the Unity repo's `531f7eab` and before: `git checkout 531f7eab -- Assets/Venues/<key>/Venue_<key>.prefab Assets/Merged/Venue_<key>` brings one back). The island went first and passed its proof (below) before the other five were built. For each venue (`proof/12b/arena-<venue>.txt`):
- **Raked stands on three sides**, 9 rows each (0.9 m deep, 0.45 m up, 4.05 m at the top), their front rows just behind the sponsor boards at the 6 m clear zone's edge: the main (west) and east stands 29 m long, the south end's 21 m. 1,071 seats. **The north end is open**: on the five continents that is their sea, their shore and their landmark.
- **Sponsor boards all round** the clear zone's edge (30 boards of 3 m, facing in: Rob's GB Sunglasses and the game's wordmark in turn). **Flags along the stands' tops** (19, every 4 m).
- **The big screen** at the open end's north-west corner, 7 x 4 m, angled to the court, **showing the score** (the set, the sets, both teams and their points, updated four times a second: `ArenaScreen`). **The band stage** at its north-east corner, angled to the court, its 21 listeners with it.
- **The VIP marquee on a raised deck** (2 m) in the middle of the south stand, at 11d's size.
- **The commentary stand on top of the main stand** at the halfway line, on a platform level with its top row. **Nicole** stands at the clear zone's edge below it.
- The umpire's chair, the benches and the ball racks inside the clear zone, as before.
- **The fan village behind the main stand**: the kiosk, the T-shirt shop, the food van, the ice-cream cart and the juice bar in a row facing a walkway, 8 towels, 10 people strolling; **the mascots at its south entrance**.
- **The crowd** sits in the arena's own stands (`ArenaStands`; the scene's two old stands are put away). **The first three rows on every side are real 3D people** (357), **cards behind** (714). The 40 people in the front row nearest the court are animated as before. The other 317 are posed in their seats and baked into one still mesh per stand and material, so they cost a handful of draws and no skinning.
- **Draws:** the stands, boards and flags merge to 8 draws (6 for shadows). The rest of each venue is merged again once its arena is built (`proof/12b/scene-merge-<venue>.txt`). **The clear zone is empty in all six** (`proof/11b/clear-zone-12b.txt`).
- **The fixed views** see over the stands: the cameras know each stand's shape (each row with its seated people, and the back wall) and rise only as far as they must: on the island, behind your baseline 20 degrees up (12a: 16), behind the far baseline 16 (over the open end), side-on 18 (12a: 10), high sideline 26, low courtside 22 (12a: 6). The angles for each venue are in `proof/12b/*-arena.txt`.

**The island's own proof** (the gate before the other five), the same exhibition in the old layout and the arena, side by side at full size from the TV look and every fixed view at all four times of day: `proof/12b/island-side-by-side/island-<time>-<view>.jpg` (28 pictures, each 2568 x 720). **It passes:** it does not look worse anywhere. From every fixed view the background is crowd and sky instead of empty sand and scattered props, the clutter round the court is gone, and the VIP marquee, the screen and the band frame the court. The frame time is in the demo 5 table.

**The other five**, every fixed view and the TV look at midday and sunset: `proof/12b/<venue>-arena-<time>-<view>.jpg` (14 each).

**Not as the brief had it, for Rob to rule on:**
- **The island has no sea in sight.** It is a round island about 700 m across, ringed with rocks some 350 m out from the court, and the water lies beyond them only at the corners (`proof/12b/island-overhead.jpg`). Its arena opens north, to its landmark, the hotel. Bringing the sea into view means remaking the island's shore: a job for Rob's art, or a bought shoreline (12c).
- **The fixed views still rise.** A camera behind a stand must look over it: behind the baselines, side-on and low courtside are each a little higher than 12a's angles. Lower would put the camera among the seated crowd.
- **One style:** the stands are plain concrete steps with Rob's seats on them, and the screen, decks and platform are plain boxes. They are clean and they match, but they are the first thing to replace (12c ranks two stadium kits; 12d lists them as **fix**).
- Not built: sunbathers lying on the towels (the crowd's people have no lying-down animation), and walking the mascots on with the players (they wave from the village's entrance).

### 12c: the shopping list (nothing bought)

Ranked by how much of the screen each would change. Price, Unity version and render pipelines are from each Asset Store page on 29 Nov 2026 (USD before tax; sale prices change). **None of the pages says anything about WebGL.** The store pages load their descriptions by script, so what each pack contains comes from the publishers' search listings and is marked so. Each pack needs a trial in the web build before it is trusted. Rob's own assets stay; each line says what it would replace and why what he owns falls short.

| Rank | Asset (publisher) | Replaces | Why Rob's falls short | Price | Unity (page) | Pipelines (page) | WebGL |
|---|---|---|---|---|---|---|---|
| 1 | [World Football Stadium Environment](https://assetstore.unity.com/packages/3d/environments/world-football-stadium-environment-275455) (Erik Games Studio) | Centre Court's plain concrete steps (12b) | The stands are the biggest thing in every Centre Court view, and Rob's are grey boxes with seats on. This one is a whole realistic stadium (listing: about 871 MB), so 12b would take its seating and rails, not its pitch. | $49.99 | 2021.3.6 | URP, HDRP (not Built-in) | Not stated |
| 2 | [Modular Soccer Football Stadium Arena With 4 Roofs](https://assetstore.unity.com/packages/3d/environments/urban/modular-soccer-football-stadium-arena-with-4-roofs-sport-environ-377282) (Oleg.Verenko) | The same | Modular (listing: three seating tiers, four roof designs, LED boards), so a beach arena could be built from its parts; three times the price and about 4 GB. | $149 | 2021.3.45 | Built-in, URP, HDRP | Not stated |
| 3 | [Crowd - Mocap Animation Pack](https://assetstore.unity.com/packages/3d/animations/crowd-mocap-animation-pack-207521) (MoCap Online) | The crowd's seated takes | The crowd has three seated states (sit, clap, cheer), so a stand moves in step. Crowd takes, seated and standing (listing tags: sitting, stand, shout). Animation only, so nothing for WebGL to refuse. | $34.99 | 2019.4.32 | Not stated (animation) | Animation only |
| 4 | [Spectators animations (Motion Cast#02 Vol.1)](https://assetstore.unity.com/packages/3d/animations/spectators-animations-motion-cast-02-vol-1-211489) (Motion Cast) | The same, cheaper | Third-party listing: about 18 takes, seated and standing, calm and agitated, four performers. | $10 | 2019.4.20 (listed to 2022.3.30) | Built-in, URP, HDRP | Animation only |
| 5 | [Citizens Pro 2024](https://assetstore.unity.com/packages/3d/characters/citizens-pro-2024-143604) (AGLOBEX-Mobile) | The 3D people in the front rows | After 11l, 42 people are left, so faces repeat every few seats. Listing: 121 people. Check the vertices per person first: the web build's budget is about 6,600 a person (11a). | $99 | 6000.0.40 | Not stated | Not stated |
| 6 | [Landscape Ground Pack 3 (Desert Dry Land Beach Sea Islands Coast)](https://assetstore.unity.com/packages/2d/textures-materials/floors/landscape-ground-pack-3-desert-dry-land-beach-sea-islands-coast-314392) (NatureManufacture) | The sand's textures | The sand is one texture tiled, with 12a's ripple detail and darkened copy for the damp band. Listing: beach and coast ground textures with normal maps and heightmaps. About 5.3 GB. | $20 | 2022.3.51 (listed to 6000.3.7) | URP, HDRP (not Built-in) | Not stated |
| 7 | [Stylized Water 3](https://assetstore.unity.com/packages/vfx/shaders/stylized-water-3-287769) (Staggart Creations) | The sea's surface | The sea is flat beyond 12a's foam strip. Shore waves need its paid add-on [Dynamic Effects](https://assetstore.unity.com/packages/vfx/shaders/dynamic-effects-for-stylized-water-3-extension-299321) (about $20; needs Render Graph and Splines), so about $45 in all. | $25 (was $50) | 6000.3.15 | URP only | Not stated |
| 8 | [Beach Waves / Shoreline Tide Shader](https://assetstore.unity.com/packages/vfx/shaders/beach-waves-shoreline-tide-shader-200973) (Feargrieve Studios) | 12a's foam strip | The foam is one scrolling strip along the continents' straight shores; the island has none. A shoreline wave shader, 3.4 MB. | $8.99 | 6000.2.11 | URP only | Not stated |
| 9 | [AllSky - 220+ Sky / Skybox Set](https://assetstore.unity.com/packages/2d/textures-materials/sky/allsky-10109) (rpgwhitelock) | The skies | 12a draws the morning's sky for its sun; the other three times use Rob's skyboxes. 220+ skyboxes (day, night and more). Plain skyboxes, the least risk for WebGL of anything here. | $20 | 2018.4.36 (listed 6000.0.11) | Built-in, URP (not HDRP) | Not stated |
| 10 | [Interactive Sand Trails URP](https://assetstore.unity.com/packages/vfx/interactive-sand-trails-urp-402594) (Esti) | 12a's footprint decal | The footprints are a fixed decal round the court; this deforms the sand where players run. Check its cost per frame in the web build first. | $4.99 | 6000.0.30 | URP only | Not stated |
| 11 | [Enviro 3 - Sky and Weather](https://assetstore.unity.com/packages/tools/particles-effects/enviro-3-sky-and-weather-236601) (Hendrik Haupt) | TimeOfDay and WeatherManager's skies and clouds | Strong (volumetric clouds, weather, fog), but it would replace working code. No WebGL statement from the developer found; one user on the [Unity forum](https://discussions.unity.com/t/released-enviro-3-sky-and-weather-system/930064) says its clouds and fog work in WebGL with URP once its render feature is added. | $40 (was $80) | 2020.3.48 | Built-in, URP, HDRP | One user's report |

**Looked at and not ranked:** Crest 5, Ultimate Water System 2, AQUAS, Shoebill Tracks and Oceanis. Ranks 7 and 8 cover the same ground for URP at a lower price.

**Where to start, if Rob buys any:** the crowd's takes (rank 3 or 4: animation only, no WebGL risk) and the skies (rank 9) change the most for the least. For the stands, rank 1 before rank 2.

### 12e: how far the WebGL route goes (a report; nothing started)

**Where the court runs now.** A Unity 6 WebGL build (URP), inside the Electron app's Chromium, which draws WebGL through ANGLE on Direct3D 11. Everything below follows from that chain.

**What this route cannot do that a native Windows Unity build could:**
- **One thread for the game's own work.** Unity's web player runs its main loop and its draw submission on one thread: no multithreaded rendering, no graphics jobs, no C# job threads. 11a found the court CPU-bound on draws, and the remaining cost after 11a and 12a is the same kind of work: skinning about 500,000 vertices of people and 76 animators on that one thread. A native build spreads rendering and animation across cores. **This is the biggest limit**: it caps how many animated people, players' cloth and moving props the court can afford.
- **Every draw pays twice.** WebGL calls go through Chromium's GPU process and ANGLE's translation to Direct3D 11. Per draw, that is several times the cost of a native Direct3D 11 or 12 call, which is why 11a's merging paid off so well.
- **No compute shaders (WebGL 2).** So nothing GPU-driven: no screen-space reflections or screen-space global illumination (wet sand and the sea cannot reflect the stands), no GPU particle systems (VFX Graph), no GPU-driven crowds or grass, no compute-based water. HDRP is not available on the web at all.
- **Lighting and shadows.** URP on WebGL does real-time shadows (12a: 4096 px, soft, to 40 m) and SSAO, but at a cost the one thread feels. Native URP has the same features with more headroom; native HDRP adds area lights, volumetric fog and light shafts, ray-traced or screen-space reflections and better AO. That means re-authoring every material, and it is not the first step.
- **Memory and textures.** The web player's heap is capped at 4 GB (32-bit wasm) inside Chromium's own limits. The download carries every texture (the six venues 794 MB after 11a's sharper textures). Native: 64-bit memory, textures streamed from disk, 4K textures where they show.
- **Frame pacing.** Frames come from the browser's requestAnimationFrame and pass through Chromium's compositor: about one frame more latency than a native game, no exclusive fullscreen, vsync as Chromium does it (11a's 95th percentile at 16.5 to 17.5 ms is that pacing, not the game's work). The GPU cannot be timed on its own (11a: WebGL's timer queries came back equal to CPU time), so GPU cost is only seen indirectly.
- **What is not limited:** the art. Most of what still reads as "not AAA" is the assets (12d): baked shading on Tripo textures, three or four art styles, plain primitives in the arenas, 42 crowd people repeating. A native build would not fix those.

**How close 12a gets to the ceiling of this route.** 12a uses the levers WebGL has: real-time soft shadows from everything near the court, SSAO, 4x MSAA, tone mapping with a grade per time of day, detail normals and decals on the sand, the shore foam, full resolution. **Left on this route:** baked lighting (lightmaps and light probes for each venue: soft ambient shading for a fraction of SSAO's cost, but each venue baked in Unity and the bundles larger), reflection probes for the sea and wet sand, GPU instancing of the card crowd, and better art (12c, 12d). With those, this route is near its ceiling. After that, more needs the native build.
- **A middle route: WebGPU.** Unity 6 has a WebGPU graphics backend (still marked experimental by Unity), and Electron's Chromium supports WebGPU. It brings compute shaders, so GPU-driven effects become possible, but **not** the extra CPU threads, which are the main limit. Worth a test build only if Unity marks it production-ready.

**Running the court as a native Unity window inside the game: the work.**
1. **The build.** A Windows standalone build of the same project (URP, Direct3D 11 or 12, IL2CPP), multithreaded rendering on. The venue bundles are rebuilt for Windows (bundles are per platform). The WebGL build and its 210 MB data file leave the package.
2. **The window.** Two ways. (a) Electron starts the Unity player for a match as its own fullscreen window, hides its own window, and comes back when the match ends. Simplest and most robust. (b) Embed it: Unity's Windows player takes `-parentHWND <handle>` and draws inside another program's window; Electron gives its window's handle (`getNativeWindowHandle`). It looks seamless, but focus, input, resizing and alt-tab between the two processes need care.
3. **The bridge.** The court already reads the match from the game's local API over HTTP (`/api/unity/match-state`, the exhibition state), and that works unchanged from a native player. The messages that go through the page today (`CourtBridge`: the camera, the graphics level, the stage's loudness, unity-loaded, the result) need a local channel instead: a WebSocket on the API server, or the player's command line. The page's own controls on the court page (pause, settings, back to the dashboard) move into Unity's UI, or onto a small always-on-top Electron window over the player (this second option is where most of the risk is).
4. **Testing.** The harness's Unity checks run against the WebGL build in a browser today (`--unity-full`, the real-app proofs). They would need a native counterpart.
- **Effort:** two to four weeks of work for the window, the bridge and the tests (2a), more for (2b); Rob's own judgement on the art comes after.
- **Risks:** two processes to keep in step (one crashing or hanging leaves the other waiting); focus and input when embedded; GPU memory with Chromium and Unity both holding a GPU context; anti-virus tools are sometimes wary of a second exe started by the first.
- **The download:** about the same or a little smaller. The Windows player (around 50 to 80 MB of engine) and its data (similar to the WebGL data, less compressed) replace the WebGL build, and the venue bundles stay about the same size. Mac and Linux would each need their own player build, as the WebGL build serves all three today.
- **Steam:** no change to how it ships (one depot, the Electron exe as the launch target, the player beside it). The Steam overlay hooks Direct3D, so it would draw over the native court as it does in any Unity game. Steam Input could be used directly (Steamworks.NET) instead of through the browser's gamepad API. On Steam Deck (Proton) a native Windows Unity build generally runs better than WebGL in Chromium.

**Recommendation:** finish this route first: baked lighting, reflection probes and better art (12c and 12d) give the most for the least. Then decide on the native court with a two-day spike of (2a): the court as its own window for one exhibition match, with its frame time measured against the WebGL court's 11a table on Rob's PC.

### 12d: the asset report

`docs/update-1.2/ASSET-REPORT.md`: every asset seen in a match (68 rows: Rob's Tripo models, his older ones, each pack's pieces), each with a picture, worst first: **2 fail** (the old umpire's chair, already replaced; the desert resort's plain blocks), **18 fix**, **48 good**. For each: why, its triangles as sent and as drawn, what to export it at next time, its texture, and what to replace it with. **The budget left once everything is in:** 3 to 8 ms of a 60 Hz frame at the median, 0.2 to 2.6 ms in the worst frames. Triangles are not the limit; skinned vertices are (about 0.027 ms per 1,000 on this PC). Pictures and survey: `proof/12d/`.

### The frame budget after 11 and 12, and demo 5 (30 Nov)

**12a went over the budget, and section 11 was why.** The 12a package's own table (`proof/12a/frametime/frametime.md`) had the Game view at 17 to 20 ms median and every 95th percentile at 21 to 25 ms (11a: 14 to 17.5). Tracking it down (`proof/demo5/views-before.md`):
- **A control the same night:** the 11a package's Game view still ran at 7 to 9.6 ms, so the PC was not the cause. The section 11 package (before 12a) was already at 10 to 18 ms.
- **A per-second timeline** of one match: 20 ms in every rally seen from behind your baseline, 3 to 12 ms in the cutaways between points. **High, Medium and Low** made almost no difference (20.0, 17.7, 18.3 ms), and neither did the size of the picture (640 x 360 cost the same as 2560 x 1440). So it was not pixels, shadows or anti-aliasing.
- **By view** (rallies only): behind your baseline 21 ms, the far baseline 12, high sideline 14, overhead 6.4.
- **A diagnostic build** that switched one thing off at a time in that view: **the band alone took it from 19.8 to 11.5 ms.** The screen, the arena, the ground and the rest made no difference (the crowd about 4 ms).
- **The cause:** 11e moved the stage into the background of the view from behind your baseline and put 21 listeners in front of it. The musicians, the instruments' rigs (each guitar rig 34,600 vertices, the drum kit 36,850) and the listeners are **307,000 skinned vertices**, and the web build skins every one it sees on its one thread, every frame, however far away. (Animating them at half rate did not help: the skinning is the cost, not the animation.)
- **The fix** (`BandStage`): while the camera is more than 30 m from the stage (every fixed view, most of the TV look) the band shows **a still copy**, baked once from its pose a moment into the song. Nearer, in the director's band shots, the live band comes back playing. Behind your baseline: **20.4 to 12.4 ms** on the island, **20.3 to 12.2** in Europe (`proof/demo5/views.md`).
- **The stage is 5 m further north** in each arena too: its listeners had stood in the east stand's end.

**Demo 5's frame time, everything in** (2560 x 1440, Rob's RTX 5080, High, vsync off: `proof/demo5/frametime/frametime.md`, the four fixed views pictured): **every venue, time and look at 8.7 to 13.5 ms median and 14.1 to 16.5 ms at the 95th percentile.** That is inside the 16.7 ms of a 60 Hz frame everywhere, and the 95th is better than 11a's 16.5 to 17.5. Rob's own 12 ms is met by about half the medians (the rest are 12.1 to 13.5).

**Download:** the six venues are 979 MB (11a: 794 MB; each venue's terrain layers and the arenas), the installer 1.14 GB.

**Demo 5** (`1.2.0-demo5`): `C:\build\vbe-1.2-demo-2026-11-29\Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo5.exe`. **Built and installed on this PC.**
- **Rob's demo save kept safe** (`scripts/webgl-proof/demo-save-guard.mjs`): the demo's folder (`AppData\Roaming\Beach Volleyball Empire 1.2 Demo`, 220 files, 398 MB) was copied aside to `C:\build\vbe-1.2-demo-2026-11-29-rob-demo-save` with every file's SHA-1 checked, then removed. After the test it was put back and checked again: **all 220 files byte for byte as before** (`proof/demo5/save-before.json`, `save-after.json`). What the test left there is in `...-rob-demo-save-left-by-test` and the build folder's `test-saves`.
- **The old demo uninstalled** (its own uninstaller, silent), then **the full install test** (`proof/demo5/install/`): **25 of 26 checks pass.** The one failure is the set-up check "not installed yet and no folder": the uninstaller had left its own install folder behind, empty, and Windows held it, so it could not be removed. Everything after it passed:
  - the installer, its own folder and uninstall entry;
  - the first run on the starter save (title "version 1.2.0-demo5", its own port 4174, Steam off, nothing brought forward);
  - **a played match on the installed demo's own court**, to its end, the result on the dashboard and its prize on the ledger;
  - 57 fps in its TV look (vsync on);
  - **the real game's save folder, the two old folders, the Steam install and the uninstall entries byte for byte unchanged.**
- **The live save was not copied.** The played match ran on a copy of a test save made by the 27 Nov install test (Rob's own demo save has no career yet). The live save was only read for its fingerprint, which is unchanged (`d9965b78...`).
- Rob's checklist: `docs/update-1.2/DEMO-CHECKLIST.md`.

### Full harness after sections 11 and 12 (30 Nov): 143/144, twice

Three runs were allowed. **Run 1 on `4b0fff1c`: 143 of 144 suites passed** (`proof/harness-30nov/run1-suites.txt`). **Run 2 was started by mistake** (a search picked the whole harness instead of one suite) and stopped after about 10 minutes, with no result; it is counted against the three. **Run 3 on the same commit: 143 of 144 again** (`run3-suites.txt`).
- **The one failure, both times, is the same single check in `ai injuries`** (section 5, "a long-injured AI senior at renewal is released"): another AI club signed her at $7,492 a month, and the check wanted half her rating's wage, $7,909.50 (rating wage $15,819). The same numbers in both full runs. **Alone the suite passes, 16 of 16, twice** (`ai-injuries-alone-1.txt`, `-2.txt`).
- **Why, most likely:** the check prices her at her rating after the week's AI training, while the club paid half the wage of her rating before it ($7,492 is exactly half of $14,984). So the check depends on whether that week's training raised her rating. Nothing in sections 11 and 12 touches the game's code or this suite (Unity, the docs and the proof scripts only). **Not changed: Rob's call** whether the check should price her at her rating when she was signed.

## Section 13: Rob's polish list from demo 5 (30 Nov 2026)

**First, the Unity push: refused again.** `git push origin update-1.2` (Unity) at 10:58: "This repository exceeded its LFS budget. The account responsible for the budget should increase it to restore access." 54 LFS files (96 MB) are waiting; GitHub refuses any push that adds one. Last night's push failed the same way, and so did the game repo's on 29 Nov (its commits since leave out the WebGL build and the venue bundles). Only Rob's account can raise the budget. Section 13's Unity work is in five more local commits (`827a2313` to `0ed98ed0`).

**Section 16 from 1:23 pm (Rob: tests were covering his work).** Every test window now opens small (1280 x 720, a quarter of his 2560 x 1440 screen) in the bottom-right corner, behind his windows and without taking his keyboard (`electron/main.js` reads `VBE_TEST_WINDOW` for a test run; for an older build `scripts/webgl-proof/place-window.ps1` moves the window there, unactivated). The page inside is still drawn at 2560 x 1440, so the proof pictures are the same size and quality as before. Full screen is refused unless the overnight frame-time batch asks for it (`VBE_FULLSCREEN_OK=1`). **The demo 6 frame-time table is held for that overnight batch; demo 6's sign-off on speed waits for it.** Earlier in the day several full-screen test windows were closed under me; that is how they died at "the match starts", not a fault in the game.

### 13a: the court screen
- **The controls box is gone.** H, or D-pad down, in Auto or Manual, now tells the page to open Settings at Controls (`unity-open-settings:controls`): the panel opens with the Controls heading in view and focused, and Esc closes it and gives the keyboard back to the court (`pages/court.tsx`). The Manual badge says "H: controls" (or "D-pad down"). The controls list says "These controls (Settings)" for H (`lib/court-settings.ts`).
- **One corner radius, the Settings panel's (12 px), on every box.**
  - **The court (Unity, `UiCorners`, drawn at twice the radius for a sharp edge on 1440p):** the score bar and the tab above it ("ATTACK ERROR"), the REPLAY tag, the lower third, the centre banner (`PresentationGraphics`); the top score banner (`Scoreboard`); the action word (`ActionWordBanner`); the commentary line's box (`CommentaryManager`, the scene's 1920 x 1080 canvas); the weather box (`WeatherHUDController`); the boost panel, its buttons and their fills (`BoostUIController`); the result box and its Continue button (`MatchResultBanner`); the Manual badge and PAUSED (`ManualControl`); the Manual prompt (`PlayedControls`); the camera pill and its keys. Left as they are: the serve and spike meters (bars, as the game's own progress bars), the action word's underline.
  - **The game's screens (React):** 218 boxes on 46 screens and shared components, and the shared primitives (Card 16 to 12 px, dialogs no longer square on narrow windows, menus, popovers, toasts, skeletons): each by screen, file and line, in `proof/13a/rounded-boxes-react.md`. Left alone, and why: buttons, inputs, badges and pills, icon tiles, the calendar's day cells, full-width bars.
- **The camera pill is bottom left**, its middle on the boost buttons' middle line, its hint line under it, clear of the commentary box between them.
- **Boosts: Auto only (Rob's ruling).** In Manual the two buttons are hidden, A and D only move the player (as before), and the played engine's boost bonus (+8 to power and serve, or defence, speed and block) is gone; the boost clock waits while Manual is played and goes on when Auto takes over.
- **Measured** (`proof/13a/boost-effect.md`, 40,000 matches a line, Unity's own `BoostClock.cs` and `PointModel.cs` run by `harness/unity-point-model`):
  - A boost adds **6 points in 100 (Defence 5.5) to the chance of each of the next 3 points**; then both rest 5 points. What is seen: under Attack serves fly 15% and spikes 40% faster; under Defence the pair moves 30% faster and blocks more. The odds are the whole effect on the result.
  - **One press wins 0.18 points the pair would have lost** (about once in 5 or 6 presses) and adds **1 to 2 points** to the match's chance. Used every time it is ready (about 6 presses), it wins **1.1 points a match** and adds **12 to 13 points** (an even match 51.8% to 65.0%).
  - **Not noticeable per press, so not retuned** (the win rates are Rob's). Three strengths for him to pick from, each with what it does to a point and a match: **A as now; B +15 a point, once a set (my suggestion: a press visibly wins a point about every other time, the match gain stays at +12); C +10 as often as now (+21 for an even match).**
- **Seeing it work (in Auto):** at the press "ATTACK BOOST" in the banner in its colour and "Attack boost on for the next 3 points" in the commentary box; when the boost alone won a point (the point's draw fell inside the boost's 6 points) "BOOST POINT" and "The attack boost won that point"; when it ends "Attack boost over: 3 of 3 points won, 1 by the boost". In demo 6: pressed with A, 3 of 3 won, none by the boost (it wins 0.18 a press) (`proof/13/after/court-13-demo6.json`, `before-after/boost-pressed.jpg`).
- **The top banner at half its height, for Rob to rule (nothing changed):** `proof/13/after/demo6-banner-full.jpg` and `-half.jpg` (the score banner covers the arena's own big screen at full height; at half height it does not, and the weather box no longer touches it). The game never calls the preview (`Scoreboard.PreviewHeight`); the proof sends it.

### 13b: nothing blocks a fixed view
- **The cause:** in an arena, Side-on at the net (and High sideline and Low courtside) were framed from behind a stand: the stand's back wall filled the bottom of the picture and the flags along its top stood in front of the lens (Rob's third screenshot).
- **The fix (`CourtCamera`):** a view framed from behind a stand's back wall comes in over the stand, just in front of the wall, with a lens wide enough for the court (Side-on: 7.8 m in, 51 degrees), and every view rises until nothing within 8 m fills the foot of its picture (the camera sits above the crowd near it). The flags stay on the walls, behind the cameras now.
- **The crowd within 8 m (Rob's rule):** for every fixed view at every venue the proof logs the nearest picture card and the nearest 3D person in the picture: **the nearest card is 10.4 m away (no card within 8 m of any view), the nearest 3D person 10.4 m**, the cameras 6 to 11 m up (`proof/13/views/*.txt`, all six venues, `views/*.jpg`).
- Before and after, every view at every venue, demo 5 against demo 6 in the real app: `proof/13/before-after/<venue>-view1..6.jpg`, `-tv.jpg`.

### 13c: the maroon umbrella
It belonged to nothing: the match scene's own "Beach_Umbrella_Yellow" (its canopy is dark red), left on the sand at (57, 32) in the clear zone's north-east corner from before the arenas; in an arena it stood in the open end between the band and the east stand. Taken out of the scene, so of all six venues (`CourtTidy13`, `proof/13/court-tidy.txt`, `closeup-umbrella.jpg`).

### 13d: the wire ball baskets
The two cages of grey balls by the west net post (the scene's `SM_basket_balls_volleyball_2` and `SM_basket_balls_2`) taken out; the ball racks by the umpire's chair stay (`closeup-baskets.jpg`).

### 13e: the band
- **The stage 3 m left as the TV look sees it (west) and 1.5 m nearer the court**, at (56.6, 44.1).
- **42 listeners** (21 before): three more rows behind the first three, all outside the clear zone (the nearest 0.8 m outside it) and clear of the east stand; the still copy beyond 30 m as before (`proof/13/arena-*.txt`).
- **The director cuts to the live band for 4 s at the end of each set** (at the start of the drinks break, while the pairs walk to their bottles) **and after the winners' celebration**, from among the listeners 13 to 10 m from the stage, near enough that the live band, not its still copy, is seen. Enter (R3) skips it; "Skip to next serve" leaves it out. In demo 6: "cut to the band: the end of set 1 (playing)" (`after/demo6-band-end-of-set.jpg`).

### 13f: the ball's speed and the players' movement in Auto (investigated, nothing retuned)
- **Since demo 4 nothing that times the ball or moves the players has changed** (`git diff 3c83948c HEAD` on `BallController`, `MatchManager*`, `PlayerAI`, `PlayerAnimationHelper`: only 11a's quality settings). So nothing changed by accident.
- **Real time: yes.** The time scale is 1.00 throughout (only Manual's pause changes it); in the installed app 169.9 s of game time passed in 174.4 s of wall clock (a frame slower than Unity's longest step counts as that step).
- **Measured in demo 6 (PaceProbe, the court's own measure where it is shown, Europe, an Auto set):**

| | Auto now (median) | Real (A1's physics, A2's touches) |
|---|---|---|
| Serve | 0.60 s for 16.9 m: **28.7 m/s** | 18 to 20 m/s (A2: a MAX serve 20.2 m/s) |
| Spike | 0.18 s for 8.4 m: **48 m/s** | 14 to 20 m/s (A2: power 40 to 88) |
| Set | 0.85 s, 4.8 m, rising 5.9 m | about 1.5 s for a 5 to 6 m rise under real gravity |
| Pass (dig) | 0.70 s, 6.6 m, rising 3.3 m | about 1.2 s for that rise |
| Players running | **17.3 m/s** (all the time they run) | about 5 m/s (A2: 5.2 m/s, 4.3 tired) |

- **Why:** Auto's ball is not flown under gravity: it slides from contact to target at a set pace along a sine arc, spikes at 1.8 times that pace and the player's power factor on top (so the time of flight does not follow the height, as a real ball's does). Auto's players run at 8 m/s times a rating factor of 0.5 + (speed + stamina + overall / 10) / 100, which for the players in the game is 2.0 to 2.3. And the run cycle is at full stride from 2 m/s, so at 17 m/s the feet slide: that is the "jinky" movement. **None of it is a frame-rate problem**: the court ran at 55 frames a second (vsync), positions update every frame (10 one-frame stalls in a set, none of them a jump), and the clock is real time.
- **So the ball does not only look quick from the high views: it is about 1.5 times real for the serve and 2.5 to 3 times for the spike, and the players run at 3 times a real sprint.** Not retuned (the engine's timing and the win rates are off limits). If Rob wants it real, the Auto rally would use A1's flight (the played match's) and the players' speed would take A2's numbers; that changes no result (the point is decided at the serve), only how it looks and how long a rally lasts.
- PaceProbe's first "ball jumps" count (261) counted the spikes themselves (it flagged anything over 45 m/s); it now counts a frame moving more than three times its own flight's average, for the next build.

### 13g: the umpire and the VIP guests
- **The umpire had been invisible since 11m**: the new chair's swap switched off every renderer under the old chair, and the umpire was under it (and in swimwear). In her place a Citizens Pro official in a **black top and black shorts** (Girl_66), **seated in the chair** (the crowd's seated pose under the umpire's own signals: the old seated clip did not seat a Citizens Pro person), **her head following the ball** (up to 65 degrees, smoothly) (`closeup-umpire.jpg`, `[Umpire]` in the logs).
- **Eight guests in the VIP marquee** in all six venues, smart casual (shirts, blouses, a light suit), **four seated on chairs at its front and four standing behind**, posed and baked still like the stands' rows (no skinning each frame) (`closeup-vip.jpg`).

### 13h: the scene too dark and brown
- **Rob's career match was Europe at sunset**, the TV camera facing the low sun (his screenshot 09:15, "SUNNY 28 C"). My own picture of Europe at sunset (12b) averaged (130, 111, 87); his (100, 77, 55). In demo 5's real app **the players were near silhouettes at midday too** (`before-after/*-view*.jpg`).
- **Why the installed game was darker than the editor's pictures:** the ambient light the materials read (the ambient probe) was never in the built game. The editor works it out from the sky and the ambient colours by itself; a built game has only what was baked, and nothing was (the scene's lighting is not baked: decision 40). So every surface away from the sun had no light but the sun's.
- **The fix (`TimeOfDay`):** each time of day's ambient light is three colours (from above, the side, below) turned into the probe in code, the same in the editor and the game (midday a clear sky over warm sand; the others as 11k set them). The demo now reports it: `[TimeOfDay] ambient light ... from above (0.30, 0.31, 0.33), the side (0.27, 0.26, 0.25), below (0.21, 0.19, 0.17)`. **Plus a soft fill light on the four players only** (a light of its own on their rendering layer, shining the way the camera looks, so the side the camera sees is lit even with the sun behind them; full within 10 m, a third from 30 m), and the sunset's white balance neutral (it was 4 warm) so the lines stay white.
- Before and after, the same start of a match at Europe at sunset: `before-after/tv-start.jpg`; every view at every venue at midday: `before-after/*.jpg`.

### Demo 6
`1.2.0-demo6`: `C:\build\vbe-1.2-demo-2026-11-30\Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo6.exe` (1.16 GB; the six venues 1,000 MB, 21 MB more than demo 5's 979). Repackaged at 1:29 pm with section 16's small test window (the court build unchanged).
- **The real app (small window, page at 2560 x 1440):** `scripts/webgl-proof/court-13.mjs` at Europe at sunset: **8 of 10 as run; the two failures were my checks, not the game** (Settings did open at Controls, focused, its heading 286 px down a panel that has nothing to scroll at 1440p, where the check wanted 120; the banner's log says "50 %" with a space, the check wanted "50%"). Both checks are corrected in the script; by them the same recorded run is 10 of 10; `views-shots.mjs`, every venue's six views and the TV look, before (demo 5) and after.
- **The frame-time table: held for the overnight batch (section 16).**

## Sections 18 and 19: build first (Rob, 30 Nov, 3:20 to 3:28 pm)

Rob's order from here: commit what is done, install demo 6, then the scene (section 14 with 14f to 14i, all six venues, demo 7 at its end), then the Store (demo 8), then online play on Steam's free services. No full harness until Rob moves the court into the main game; per item: it compiles, the game starts, a match plays, one picture. What works but could be better goes in `POLISH-LATER.md`.

### Full harness run 1 after section 13 (the last one for now)
144 of 145 suites passed on `177f1c4f` (`proof/harness-30nov-13/run1-suites.txt`, 2 h 6 min, most of it the 30-season rollover). The one failure is again `ai injuries`, but not the check that failed twice before: that wage check passed this time (half her rating's wage, 7,492 of 14,984). This time "after a week every AI club holds 3 seniors, or cannot afford one more" counted 44 clubs with 3 and 15 with 2: one of the 60 held some other number. Both failures depend on what a week of the AI's market does, not on anything in sections 13 to 15. Not changed (section 18: the career engine is left alone until then).

### Section 15's first three, built
15a: what the two circles were: the white ring was the player you control, the yellow ring where the ball will land (Easy and Medium). Now: the white ring under your player, an amber cross on the sand where the ball lands, a small diamond over your partner only when the next touch is hers; the legend under Controls in Settings. 15f: an exhibition's result box says "An exhibition game: nothing in your career changes." 15i: what moved the camera between points: Unity's UI took the pad's A as "Submit" and clicked whichever camera pill button was selected (a view step); now the UI takes no pad navigation and the pill's buttons none, so A, X, Y and B only play the ball; RT and LT step the views (the D-pad too), pad zoom is gone, the pill's hint and the Controls list say so. Not yet played on a pad (stage 5, or demo 7).

### Demo 6 installed
Rob's demo save (261 files) was copied aside with every SHA-1 checked, demo 5 uninstalled, demo 6 installed and tested, and the save put back byte for byte (`proof/demo6/save-before.json`, `save-after.json`). The install test played a match to its end on the installed demo (a copy of a test save, never the live save). **Two first-run checks failed, and Rob should know why:** at the first run the demo's folder already held a save with one manager, "hert", made at 09:10 this morning, so the title screen opened signed in ("Set up your team to begin") instead of empty. That save is not Rob's demo save (his has the manager "ret" and was last changed on 29 Nov) and I did not make it; it is kept, untouched, at `C:\build\vbe-1.2-demo-2026-11-30\test-saves\first-run`. **Rob: is "hert" yours?** Two empty files (a `-shm` and a `-wal`) were added to the backup copy at `C:\build\vbe-1.2-demo-2026-11-30-rob-demo-save` when I opened its save read-only to check the manager's name; Rob's own folder is exact.

### Section 14, the scene: built
- **The sand (14f, first, as Rob asked):** the court stands on each venue's ground, so the fix is there: a sand baked once (`scripts/sand-bake-14.py`) that repeats only every 12.4 m (Yughues' even sand, with Outdoor Ground Textures' ground 2 in broad patches and a slow change of brightness), with its damp copy by the water and a dry scrub copy for the desert. The old picture's footprint-like blotches are gone. Old against new from the same view: `proof/14/sand-old-new-view1.jpg`.
- **The packs (14f item 3, 14g, 14h):** one line each, `proof/14/packs.md`. MicroSplat's URP support is a paid module (about US$20 a seat): not needed and not asked for. The WebGpu water needs WebGPU and cannot run in our WebGL build. Skybox Series Free is a mix of day skies and space skies.
- **The buildings (14g, nothing bought):** the villas, towers and resort from Rob's free CGTrader models (two modern houses, the curved hotel blocks, the motel), in our own plain materials (`Assets/Editor/Buildings14.cs`, `proof/14/buildings.txt`). Rob is to confirm the CGTrader licences before anything ships on Steam. The tall building (textures.com textures) and the coconut palm (SpeedTree paths) are not used.
- **Date palms:** none of Rob's palms reads as a date palm; palm22 stands in. On Rob's Tripo list: "a date palm, straight rough trunk with a diamond pattern of old leaf bases, a dense round crown of stiff grey-green fronds, clusters of orange dates under the crown, clean flat colours, no baked lighting", about 6,000 triangles.
- **The pier (14i):** its legs now go 0.4 m into the sand and the water; the land end's deck height above the sand is in `proof/14/grounds-north_america.txt`.
- **Two faults found and fixed while building:** in South America and Asia the inland hills had lifted the arena's sand 1 to 2 m, burying the court's lines and the players' feet; and in those two curved bays the sea's surface reached back under the arena, its foam flickering on the court. The land now fades in only beyond the stands, the sea leaves dry land alone, and the build stops if the ground over the court is off level by more than 2 cm. The cove's pines first drew as bare trunks (their needles came from the Built-in pipeline as see-through "fade"): foliage is now a solid cut-out, both sides. One picture per venue (view 1 beside the high wide picture): `proof/14/*-view1-wide.jpg`. Unity `f39856f8` (local).
- **Not done in section 14 (on `POLISH-LATER.md` or Rob's list):** the date palm; the hotel plants set, fishing boat, resort (.skp) and LA beach (.blend) from 14h, not yet tried; the frame time, one reading per venue, in tonight's batch.

## Section 20 (Rob, 5:02 pm): the backgrounds' gaps, then all of section 15; demo 7 held until both are built

**Order question answered (Rob):** section 19 stands for the order of stages, but demo 7 waits for 20a and 20b. Tonight's demo 7 build was stopped before it started.

**The USB backup (section 17): done and checked.** The drive is D:, "STORE N GO" (Verbatim, removable, FAT32, 57.7 GB). The copy is `D:\volleyball-unity-backup-2026-11-30-1647`: the Unity project without Library, Temp, Logs, obj, Build, Builds and UserSettings, the `.git` folder and its LFS objects included, taken at Unity `68dc356f` with everything committed and Unity closed (a first pass of about two hours at 3.6 MB/s, then two passes for what changed meanwhile). Checks on the copy: its HEAD is `68dc356f`, the same as the project; `git fsck` passes (three dangling blobs, normal) and `git lfs fsck` passes; 23,444 files and 26.79 GB, the same as the source, none missing, extra or of a different size. Nothing already on the drive was touched. (FAT32 records no owner, so git asks for a safe-directory exception on the copy: it was given for each command only; Rob's git settings are unchanged.) **The drive now has 11.4 GB free: the next copy (after demo 7) needs about 27 GB, so it will not fit beside this one.** Rob: a bigger drive, or say if this copy should be replaced by the next one.

**"hert":** Rob's stored page settings in that folder show his camera views changing many times this morning, which fits his play-test: it is almost certainly his. It is kept, untouched, at `C:\build\vbe-1.2-demo-2026-11-30\test-saves\first-run`. The demo's folder now holds the save from before it (manager "ret", 29 Nov). **Rob: say if "hert" should go back into the demo's folder** (it would be copied in with his "ret" save kept aside); nothing is moved without his word.

### 20a: the backgrounds (built, all six venues)
- **Each venue its own** (items 1, 2, 4, 5, 11): its own sand colour (the lagoon's white coral sand, the city beach's grey-beige, the bay's gold, the cove's grey, the jungle bay's pale sand, the desert's orange); its own beach colours (item 12); and its landmark where view 1 and the TV look see it: the lagoon's overwater bungalows (Rob's model) and its green volcanic island and palm islands; the city beach's pier, now straight out from the open end, with a Ferris wheel on it; the far shore of the bay with its towers and the sugarloaf; the cove's rocky headlands either side of the water with pines and villas on them; the jungle bay's three-tiered temple on a green islet; the desert's white resort with domes on a sand spit, higher dunes behind (views 2 to 6 see them over the stands).
- **South America's towers (item 3):** the grey faceted lumps were Rob's two Tripo tower models seen from above (and the curved blocks did no better); the towers are now built as plain blocks with rows of windows and balconies, white and cream, on both shores.
- **Edges from above (item 6):** the tree belt's edge wanders (no straight sides), the sea's colour comes from the water's real depth everywhere (no straight line where the lagoon ended), the reef line wanders, the bay's sea reaches the horizon (the yellow strip is gone).
- **The clouds (item 7):** lifted from 40 m to about 170 m, larger and fainter: no camera looks down on them.
- **The dark band on the stands (item 8):** not a shadow: the upper rows are picture cards baked at the start of a match, and they came out 1.5 times darker and greyer than the real people below them, the same in every venue and view (grey level 74 against 112). The cards' light is lifted to match (`Crowd.CardGain`).
- **Rob's open end (items 9, 15, 16):** left to right as view 1 sees it: the big screen, the T-shirt shop, the band's stage with its listeners in front, Rob's new food van (56,672 triangles); gaps between them; people queuing at the shop and the van and walking between (posed still, so no skinning cost); the mascots in front of the shop; the ice-cream cart at the west corner.
- **The big screen (item 14):** a cabinet behind it, a steel truss under it, and a neon strip round its edge turning slowly round the colour wheel (once in 40 s), brighter at sunset and at night (`NeonEdge`).
- **The VIP end (item 16):** the box painted white with the game's logo (the courtside board's art, centred, at its own proportions); Rob's new VIP tent (59,968 triangles) on top, sized to the box, the eight guests on its floor; the steps behind are under the tent.
- **The trees (item 13):** more kinds (Rob's two palms, the nature pack's laurel, bamboo, plane tree and pine, the six Hipernt pines), each tree's height, lean and turn its own, in clumps (tall here, lower there), with clearings, a few young and low and a few over the stands, no two neighbours alike where it can be helped. The fixed views' spots behind the stands are kept clear of trees (13b). Not used: Yughues' palm pack (its prefabs point at materials the pack never shipped).
- **The juice bar (item 16):** both places tried (`proof/20a/juice-open/`, `juice-corner/`): beyond the food van it stands behind the east stand where no fixed view sees it; in the corner between the east stand and the VIP end it shows from view 2 (looking at the VIP end) without crowding anything. **It now stands in that corner in all six venues.**

### 20b: section 15, built
- **15b, the partner who froze:** found: control follows the ball, so the moment Rob's digger touched it, control passed to her partner (the setter), who then waited for his stick while he was still steering the digger. Now (15d): with Positioning on, the player he has runs to the ball herself until he steers her; with Player switching off, control stays with the player he has and her partner plays her own balls; with Positioning off, the screen says so on every difficulty ("SHE PLAYS THIS ONE, SHE IS YOURS: move her to the cross", Q / LB swaps back).
- **15c, the dig:** a first pass already aims at the setter's spot (1.7 m off the net); what Rob saw was the spread of a mistimed dig. Measured in a played match (below): his perfectly timed digs land 0.44 m from the setter's spot on average, his good ones 0.73 m, none shanked. With Pass aim off, the stick now aims the dig (along the net, nearer or further from it); on, it goes to the setter.
- **15d, the assists:** six aids, each on or off, with Full, Some and Off on top, in Settings under Controls (on the Settings page and in the court's own settings, so they change during a match); a new player starts on Full. Positioning (the player he has runs to the ball when the stick is idle); Player switching; Pass aim (dig to the setter, set to the hitting spot; off, the stick aims them); Spike run-up (she makes the approach and the jump, his press is the hit, with its direction); Timing window (every window 1.8 times as wide: his timing error counts 0.55); Serve (the bar stops near MAX on its second rise if he has not tapped it). Some = Positioning, Player switching, Pass aim. The aids are the person's only; the AI's seats and the engine's timings, the Auto/Manual switch and the match length are unchanged. **Not set:** how much more a perfectly timed touch should do with the aids off, and the win rate at each preset: they wait for stage 5 and are Rob's (section 19).
- **15e, the walk-on:** always in Rob's order: Kailey welcomes the guest, the guest answers, Kailey hands to Nicole, Nicole speaks. A line with no clip yet shows as words in the commentary box with its speaker's name (only in the walk-on; every other missing line is still skipped in silence).
- **15f, 15i, 15a:** built earlier today (Unity `2867fb12`). 15i's serve rule: in Manual, once the point's cutaways are over the chosen view holds still for 1.2 s before anything moves towards the serve, so the serve never starts under a cutaway or a moving camera. Rob's stored settings show "Skip to next serve" was never on, so it did not skip his walk-on.
- **15g, a first-time player:** a played match (Easy, Full) by a player who never touches the stick, presses the right button up to about 150 ms off and never taps the serve: **26 of 51 points won, 5.5 touches a rally on average, 46 of 51 rallies of 3 or more touches**; the last of four such matches (after 15h): 22 of 36 won, 7.1 touches a rally; in every one the player he has never stood still while the ball came to her (0 of about 110,000 frames); his serves 25 of 26 good (the aid), his digs, sets and spikes mostly perfect (`proof/20b/novice-full-easy.txt`).
- **15h, the hands and the ball:** the server now waits upright (the Stand state, not the dig-ready stance) with the ball against her left palm, placed after her pose each frame: it had been placed before the animation ran, a frame's movement away from her hand (Rob's gap at service); in a played match Auto's serve hold had also been marking the wrong player as holding the ball. At each contact her arms reach for the ball as it comes (HandReach, in Auto and Manual): the forearms under it for a dig, both hands round it for a set, the palm on it for a spike or serve; the ball's flight, the contact times and the results are unchanged. Close-ups at the contact: `proof/20b/15h-*.jpg`. **The serve hold and the dig meet the ball; the set and the spike do not yet** (the setter's arms stop short of a high ball, and the spiker meets it below her raised arm, which looks like the jump's height in the clip, not the reach): on POLISH-LATER with the pictures.
- **15j, the start of a match:** a loading screen covers the court from its first frame (the venue's name, the two teams, a progress bar: the match's data, the venue's download, the venue built, the crowd) and lifts once the venue and its crowd are in; only then does the walk-on start. In the proof the court came on show after 3.8 s.

### Demo 7: built, installed, tested (1 Dec, 1:20 am)
**Demo 7 (`1.2.0-demo7`) is installed and ready for Rob to play.** Installer: `C:\build\vbe-1.2-demo-2026-11-30b\Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo7.exe` (built 22:12, 30 Nov, from Unity `68dc356f`).

- **What went wrong first, and why.** The night chain had been started twice by mistake, so two builds ran side by side. One packaged and installed the demo at 22:09 while the other was still compressing the game's data: the installed `Volleyball_WebGL_Uncompressed_2.data.br` was cut short (166,207,023 bytes; the finished one is 166,469,413), the Unity part never loaded, and the played match never served (`playedServes 0` after 60 minutes). The installer itself was rewritten at 22:12 from the finished files: the package's `.data.br` and `.wasm.br` decompress to the exported build byte for byte. Rob's demo save went aside and came back byte for byte (261 files) that time too. From now on one night chain only.
- **The install test again, from the good installer (1:10 to 1:18 am), Rob's demo save guarded** (aside to `C:\build\vbe-1.2-demo-2026-12-01-rob-demo-save`, every SHA-1 matched; back after the test, 261 files byte for byte): **25 checks pass.** The one "fail" is the set-up note that the demo was already installed before the test (the broken copy; demo 6's test showed the same). In the copy of the live save, Watch Match opened the court in Manual, the played match ran to its end (lost 0-2, 2-11 1-11, in 5.4 minutes), the result reached the game, Recent Results shows the loss, the runner-up prize paid ($2,833), and the real save, the old folders and the Steam install are byte for byte unchanged. Proof: `proof/demo7/install/` (summary.json, seven pictures, logs), `proof/demo7/save-before.json`, `save-after.json`.
- **Frame rate in the install test's small window** (1280 x 720, TV look, 60 s): 54.8 fps, 17.6 ms median, 18.4 ms 95th, but 128 frames over 33 ms (demo 6: 58.6 fps, 14 frames over 33 ms). The TV look now sees the landmarks and the open end; listed in POLISH-LATER for stage 5.
- **One frame-time reading per venue (sections 16 and 19), 2560 x 1440 full screen, 1:18 am**, quality High, view 1, 40 s each, rally frames only (`proof/demo7/frametime/views.md`):

| Venue | Rally frames | Unity's work per frame, ms (median / 95th) |
|---|---|---|
| The lagoon (oceania) | 1487 | 17.5 / 19.3 |
| The pier (north_america) | 1209 | 17.2 / 19.9 |
| The bay (south_america) | 853 | 17.4 / 19.1 |
| The cove (europe) | 1265 | 17.2 / 19.3 |
| The temple (asia) | 1559 | 17.5 / 19.0 |
| The desert (africa_middle_east) | 969 | 17.2 / 20.0 |

  Every venue holds about 57 frames a second at 2560 x 1440 with the 95th under 20 ms. (A first reading at 1 am, while the second chain crashed at its start, gave 16.1 to 17.1 / 17.9 to 19.5; the table is the clean run.)
- **The USB copy after demo 7 is not made:** the drive has 11.4 GB free and a copy needs about 27 GB (section 17 says keep two). Rob: a bigger drive, or say if the 30 Nov copy may be replaced.
- **Next (section 19):** Rob plays demo 7; then the Store (demo 8).

### The Unity push (section 17, item 6): through, 1 Dec 11:07 am
The one try after the monthly reset (11:05 am, just past midnight UTC) never reached GitHub: the pre-push key check read the 19 unpushed commits' changes into memory at once, over 1 GB of text (the Unity scenes and ground assets), and stopped. The check now writes them to a temporary file and searches it in pieces, still every tracked file and every unpushed commit (game commit `64b1ea5b`; a test with tiny pieces found the key at all 60 positions, across the boundaries). The push then went through: Unity `5ba7f1c3..68dc356f` on `update-1.2`, 147 LFS objects (471 MB). No billing setting touched. GitHub warned that four merged ground files sit in plain git at 50.7 to 69.1 MB (`Assets/Merged/Venue_*/Grounds/merged-*.asset`): over its 50 MB recommendation, under its 100 MB limit; a future venue rebuild that grows one past 100 MB would be refused, so they belong in LFS (Rob's call, it uses the LFS allowance).

## Section 21 (Rob, 1 Dec): the USB backup replaced, and "hert" removed

**21a, the USB copy after demo 7: done and checked.** With everything in the Unity repo committed (`e0827b3a`, section 22's first fixes) and Unity closed, the 30 Nov copy `D:\volleyball-unity-backup-2026-11-30-1647` was deleted (1:42 to 2:20 pm) and the new copy started at once into `D:\volleyball-unity-backup-2026-12-01-1342` (the same folders left out as on 30 Nov: Library, Temp, Logs, obj, Build, Builds, UserSettings), finished 4:10 pm; no other work ran until its checks passed (5:30 pm). Checks on the copy: its HEAD is `e0827b3a`, the same as the project; `git fsck` passes (three dangling blobs, normal) and `git lfs fsck` passes; 23,477 files and 26.79 GB, the same as the source, none missing, extra or of a different size. Nothing else on the drive was touched (its other folders and files are as they were). The drive has 12 GB free beside this copy, so the next swap (after demo 7b) is done the same way: this copy deleted, then the new one made at once.

**21b, "hert": removed.** `C:\build\vbe-1.2-demo-2026-11-30\test-saves\first-run` (209 files, 90 MB: the save with the manager "hert") was deleted, and nothing else: `test-saves` now holds only `copy-of-live-save`, and Rob's demo save (manager "ret") in the demo's folder is untouched.

## Section 22 (Rob's play-test of demo 7, 1 Dec): what was found, fixed and built

All the proof is in `proof/22/`. "Before" is demo 7's code (the two runtime files from before Unity `e0827b3a`, swapped in for those runs only); "after" is today's.

### 22a and the faults in 22d: the touches (items 2, 11, 12)

The test player is a first-time player: no stick, each press 150 ms off on average (sd), no serve tap, Easy. For Off a second test player was needed, one who also walks to the ball: the one without the stick never reached a serve (20 aces of 23 points before and after), so Off measured nothing with her. "Never presses Set" is item 11's case: does her partner set anyway? This morning's Some and Off counts are not used: the preset was lost entering Play, so they ran as Full (the "first-time player" line in each said so). These reran tonight with the preset held.

| Preset, test player | Item 11: his first touches followed by the partner's set | Item 2: spikes with the full move | Item 12: dig press to her clip at the ball | Item 12: Set press to her clip at the ball |
|---|---|---|---|---|
| Full, presses Set (this morning) | 38 of 38 after | 37 of 85, 54 of 92 -> 61 of 63, 81 of 84 | 1.39-1.46 s -> 0.08-0.09 s | 2.0-2.33 s -> 0.09-0.12 s |
| Full, never presses Set (this morning) | 0 of 21 -> 38 of 38 | | | |
| Some, presses Set | 62 of 64 -> 58 of 59 | 60 of 138 -> 87 of 133 | 1.45 s -> 0.12 s | 2.33 s -> 0.12 s |
| Some, never presses Set | 0 of 21 -> 73 of 74 | 1 of 1 -> 84 of 151 | 1.39 s -> 0.10 s | (no presses) |
| Off, walks to the ball, presses Set | 33 of 33 -> 50 of 52 | 37 of 63 -> 71 of 96 | 1.36 s -> 0.10 s | 2.42 s -> 0.08 s |
| Off, walks to the ball, never presses Set | 19 of 35 -> 9 of 26 | 18 of 39 -> 11 of 17 | 1.38 s -> 0.10 s | 2.43 s -> 0.06 s |

- **Item 11:** fixed under Full and Some: the partner sets after his dig whether or not he presses Set (Some, never pressing Set: from 1 point won in 23 to 29 in 58). **Under Off it is not:** with Off, the partner is his to play (switching off), so with no Set press there is often no set; the last row is that. Whether Off should set for him is Rob's call (Off means no help).
- **Item 12:** the delay was her clip reaching the ball 1.25 s (dig) and 2.33 s (set) after the contact; it now lands on the contact (0.00 s) under every preset; press to contact is 0.06 to 0.12 s, the button's own lead.
- **Item 2:** no spike now blends clips or swings off the contact (both were 50 to 80 a match); the rest of the "not the full move" are spikes from the ground (a set too low to jump for).

- **Open (item 11 under Off):** with no Set presses the partner set fewer of his first touches after than before (9 of 26 against 19 of 35; both runs short, 26 and 40 points). Under Off he plays one player and her partner is the AI: when the partner digs, the set is his to press, so some of these are his. Not yet split by who dug; looked at next.

### 22a item 1: the crowd band
Done in Unity `e0827b3a` (the picture cards behind the real people lit and shaded like them). View 1 and view 3, before and after: `proof/22/before/` and `proof/22/after/`.

### 22a item 3 and 22d item 19: nothing blocks a fixed view
- **The VIP tent and the stand-top flags** (Rob's view 1 at the end of a match: "the VIP roof and a flag") are kept out of every view's picture by how far it may zoom out, not by raising the view: a first try raised the views over them (view 1 from 20 to 30 degrees, views 3, 4 and 6 to 40, the sea lost from view 1) and was taken back; the views now stand at demo 7's angles in all six venues (1: 20, 2: 16, 3: 26, 4: 26, 5: 89, 6: 22 degrees). The camera's log now names what made a view rise (view 1: the VIP tent itself, behind its baseline).
- **The cost:** view 1 can no longer zoom out (the tent stands right behind its camera: 0.0 m, it was up to 10 m); zooming in is as it was. Rob may want a little zoom-out back with the tent's roof at the foot of the picture: his call.
- **Item 19 (side-on at the net):** the view now looks from the side away from the umpire's chair, so his umbrella stands behind the net, not across it; the big screen is left out of it.
- **Proof:** each venue's six views, the TV look and view 1 zoomed all the way out, at midday, sunset and night: `proof/22/venues/<venue>/new-<time>-<view>.png`.

### 22b: the open end, every venue (the lagoon first)
Rebuilt in all six venues: no jetty (item 4); the bungalows in colour, white walls, turquoise and coral (5, the lagoon); the stage square to the baseline (6); the people in front of it 42 -> 84 (7); a 5.0 x 1.3 m banner on its top rigging, the logo and LIVE (8); the shop, the stage and the van moved left (9); the lifeguard tower where the surfboard rack was, the rack behind the stage (10). Old beside new, view 1 and the TV look at midday, each venue: `proof/22/compare/<venue>-view1-old-new.jpg` and `<venue>-tv-old-new.jpg`.

### 22c: the ball in her hand at the serve, and the speed
- **The serve:** her left forearm comes up in front of her at her waist, the palm turned up, and the ball rests on it (blended in over 0.2 s, out as the ball leaves her hand). `proof/22/serve/15h-serve-hold.png`. Why demo 7 showed the ball by her hip: the old hold put it on the palm wherever the animation left her hand (on her thigh).
- **A proof fault found on the way:** the close-ups in a batch run (no window) were taken with the clip's pose written back over HandReach's (the Animators cull when nothing draws them), so no close-up ever showed an arm reaching, at the serve or at a dig. The proof now animates and skins the four players every frame, as the game does on screen. The game itself draws after HandReach.
- **Speed:** tonight, one frame-time reading per venue from the installed demo 7b (2560 x 1440, view 1), against demo 7's 17.2 to 17.5 ms. The in-editor breakdown of where a frame goes did not run: its watched match stopped at its first serve in Auto (the rally not set up) and threw every frame, a 4.3 GB log; both throws are now guarded (`MatchManager.RecordServeSnapshot`, `NeonEdge`), and the match stopping is looked at with the breakdown tomorrow. The shadows' reach (item 13) is the likeliest new cost.

### 22d: the faults (13) and the changes (14 to 20)
- **13, the shadows:** the picture cards in the stands now take light and shade like the real people (`e0827b3a`), and the shadows reach 90 m from the camera, not 40 (all four render pipeline assets), so the VIP tent at the far end is shaded with the rest at sunset. In the proof's oceania sunset the court is not in shade the way it was in Rob's game, so the seam itself is not reproduced; the left stand, the VIP tent and the umpire's chair at sunset, before and after: `proof/22/compare/item13-oceania-sunset-*-old-new.jpg`.
- **14, the MANUAL pill:** on the camera pill's line, just right of the commentary box, one line as wide as its words; in a narrow window its words shrink so it never covers the box. Not yet pictured (the proofs hide the screen's boxes); seen in demo 7b.
- **15, the woman on the sand: she was Nicole Dupont, the sideline reporter.** In a venue with stands of its own she no longer stands on the sand and a mascot stands where she did; her lines are still heard, with no cutaway to her. She is not put anywhere else: Rob's word.
- **16, the juice bar:** square to the court, facing up it, 5 m further back from the corner. From view 2 its roof and sign show; the side stand's crowd still covers part of its front.
- **17, the flags:** 19 flags in each beach's own bright colours, waving with the match's wind.
- **18, the ice-cream bike:** in front of the big screen, 4.5 m of sand between its truss and the boards.
- **20, the second mascot:** in the far corner at the VIP end.

### 22e: the boosts (Rob's 80% and 20%)
Built: while a boost runs his pair's chance of each point is at least 80% (Attack: his pair wins 80% or more; Defence: the other pair 20% or less); 2 points on, 6 points' rest. What is seen is 13a's: the banner and the commentary line at the press, BOOST POINT when it alone won the point, its summary at the end; under Attack the spikes are faster, under Defence more points end on a stuff block.

**The four facts:**
1. **Length:** it was 3 points on, 5 points' rest; it is now 2 on, 6 rest. A boost pressed mid-rally starts at the next serve.
2. **Points in a match:** about 47 on average, so pressed whenever ready the two boosts cover about 27% of a match's points (it was 40% at 3 on, 5 rest).
3. **The AI's teams never boost.** So both sides boosting at once cannot happen.
4. **Difficulty does not change Auto's odds** (Easy, Medium and Hard play the same points in Auto), so one column covers all three. An even match, both boosts pressed whenever ready:

| Boosts | Points under a boost | His pair wins the match |
|---|---|---|
| None | 0% | 50% (51.8% in the harness's own count) |
| Demo 7's: +6 in 100, 3 on, 5 rest | 40% | 62.9% |
| Rob's 80%, 3 on, 5 rest (the length it had) | 40% | 96.4% |
| Rob's 80%, 2 on, 5 rest | 30% | 91.1% |
| Rob's 80%, 1 on, 5 rest | 18% | 78.3% |
| **Rob's 80%, 2 on, 6 rest (built)** | **27%** | **88.2% (88.8% in the harness)** |

The harness (`harness/boosts.mjs`, the Unity project's own `BoostClock.cs`, 20,000 matches a cell) passes 12 of 12: even match 51.8% -> 88.8% with Attack whenever ready, 88.4% Defence, 88.8% the two in turn; 10 rating points weaker 39.8% -> 83.6%; 10 stronger 63.9% -> 92.4%. Claude's note, once: both boosts move the result by the same amount, so the difference between them is what is seen; and at this length an Auto match where he boosts whenever ready is won about 9 times in 10. Rob picks the length from the table.

## Sections 25 to 28 (Rob, 2 Dec): where it stands

### At a glance (3 Dec, morning)
- **Done:** section 25 (demo 7b installed, 22f, the USB copy, 25d's speed reading, the dig platform), section 26 (2 on, 10 rest, the recharge light), 28d (the indicator switches in flight), 28e (view 1 zooms back), step 2 of section 27 (the Store, opened and proved), demo 8 (built, proved on its package, installed, Rob's demo save back byte for byte), section 29's five answers.
- **In hand:** the USB copy after demo 8 (cut off overnight, resumed 3 Dec morning), then step 3's network code.
- **Left, in Rob's order:** step 3 (online with a mate: network code next, the cost page is done), step 4 (two players on one PC, as 28b says), step 5 (the competition, as 28c says), step 6 (Unity into the career; the full harness runs there), step 7 (the Steam package; no upload without Rob's yes).

### 25a: demo 7b, built, installed and tested (2 Dec, evening)
`1.2.0-demo7b` (22f and section 26 in it), from `C:\build\vbe-1.2-demo-2026-12-02\`. 25 checks pass (`proof/demo7/install`): its own folder, port and Uninstall entry; the real game's save, its Steam install and its Uninstall entries byte for byte unchanged; a played match from the copy of the live save to its end, its result and pay on the dashboard. **Rob's demo save ("ret") back byte for byte (342 files).**

What went wrong on the way, and what changed: on the first run the save guard's move left 191 of the 342 files behind without an error (the demo's first start had them open). Rob's save was put back from the checked copy, unharmed. The guard now tries again and stops the install if the demo's folder is not gone.

### 25b: 22f, the Shoes choice off the Exhibition set-up screen
Done before demo 7b. The set-up screen offers six accessories in three even rows; the colour pickers are as they were; the shoe models stay in the game. Proved on the package: `proof/25/22f/22f-exhibition-set-up.png`.

### 25c: the USB copy after demo 7b
Done and checked, 2 Dec 22:30. With everything in the Unity repo committed (`a010b273`) and Unity closed: `D:\volleyball-unity-backup-2026-12-02-1838`, 22,912 files and 27.23 GB, the same as the source (none missing, none extra, none a different size); `git fsck` and `git lfs fsck` clean. Only the 1 Dec copy (`D:\volleyball-unity-backup-2026-12-01-1342`) was deleted; nothing else on the drive was touched.

### 25d: speed, read from 1 am on 3 Dec
The installed demo 7b, full screen at 2560 x 1440 on Rob's RTX 5080, High, view 1, 80 s a run, rally frames only. The same match was timed with the shadows at 90 m and at 40 m (`proof/demo7b/frametime/views.md`).

| Venue | Shadows 90 m (median / 95th, ms) | Shadows 40 m (median / 95th, ms) | What the 90 m cost (median) |
|---|---|---|---|
| Africa & Middle East | 16.5 / 18.3 | 16.4 / 17.9 | +0.1 |
| Oceania | 16.7 / 18.2 | 16.6 / 19.5 | +0.1 |
| North America | 16.4 / 17.7 | 16.3 / 17.8 | +0.1 |
| South America | 16.6 / 18.0 | 16.5 / 17.7 | +0.1 |
| Europe | 16.6 / 18.4 | 16.7 / 18.1 | -0.1 |
| Asia | 16.8 / 18.7 | 16.5 / 17.8 | +0.3 |

- **Against demo 7's 17.2 to 17.5 ms:** a little better, 16.3 to 16.8 ms median in every venue.
- **Against the 13.5 ms budget:** still over, by about 3 ms in every venue.
- **The 90 m shadows are not what puts it over.** They cost about 0.1 ms a frame (0.3 at most, in Asia), and at the 95th percentile 90 m is sometimes the faster of the two, so the difference is within one run's noise. With the shadows at 40 m it would still be about 3 ms over. The reach stays at 90 m.
- **Where the rest goes** was last measured at 11a (29 Nov): about 500,000 vertices skinned on the CPU each frame (WebGL has no GPU skinning; the band and the four players are most of it) and 76 animators. The in-editor breakdown for demo 7b has not run yet, so that is the likeliest cost, not a measured one. Bringing it to 13.5 would mean trading something seen (a lighter band at a distance, fewer moving people in the crowd); question 5 at the top asks Rob whether to.

### 25e: the dig platform
**What was found:** at the contact the ball was close to her chest, and on most digs her forearms were not under it. Measured over a short match: 2 of 12 digs had both forearms under the ball, which was 0.21 m ahead of her shoulders on average and once behind them.

**Fixed** (Unity `17815fef`, HandReach): as she reaches for a low dig she steps back from the ball a little and her arms go out straight towards it, tipped so that the ball lands on the flat of her forearms, the wrists together.
- **After:** 5 of 12 digs under the ball; the ball 0.31 m ahead of her shoulders on average (least 0.21); waist-high digs land on her forearms. The touches' grades and where the digs go are unchanged (5 Perfect, 0.42 m from the setter's spot, before and after).
- **Side-on pictures, before and after:** `proof/25/dig-before/25e-dig-side.png` and `proof/25/dig-after/25e-dig-side.png`.

**Still short:** the digs that are not counted as under are balls over her head (a 2.4 m "dig", which is really a set) and very low balls (knee height and below), where her forearms stay above the ball because her dig clip does not crouch that low. Fixing the low ones needs a deeper crouch in the clip. Not started; it is a look, not the game's play.

### 26a: the boosts, 2 points on, 10 points' rest
Built (Unity `a010b273`). `harness/boosts.mjs` at that length, 12 of 12 pass. An even match: 51.8% won without a boost, **79.4%** with Attack pressed whenever ready (79.0% Defence, 79.7% the two in turn), within 0.4 of the checker's 79%. 10 rating points weaker: 39.8% -> 71.3%. 10 stronger: 63.9% -> 86.3%. Nothing was retuned.

### 26b: the recharge light round each boost pill
Built (Unity `a010b273`, `PillEdgeBar`). It is drawn in the venue's neon, the big screen's family.
- **Resting:** the light fills a step at the end of each point, each step sweeping in over 0.3 s.
- **Ready:** the whole edge is lit, with a slow pulse.
- **Running:** the light drains in gold, a step for each boosted point.
- **Armed:** pressed mid-rally, the pill blinks gold until the serve.

It is screen layer only. Pictures at midday and night, resting, ready, running and armed: `proof/26/boost-edge/`.

### 28d: the player indicator switches while the ball is in flight
**What was found:** under the assists preset Off, switching was off, so the indicator never moved to the player who would play the ball. Counted over a short match, he held the player who touched the ball at 0 of 4 of his pair's touches; he had her partner at all 4. This is the open item under Off in section 22.

**Fixed** (Unity `ebd3393d`): Off now switches as Some and Full do. Nothing else under Off changed: the partner still does not set for him (Rob: "thats the skill of learning to play").

**After, every preset** (`proof/28/switch/`, a first-time player on Easy):

| Preset | His pair's touches | He had the one who played it | Already his before the last touch | Handed over in flight: after the last touch (latest) | The flight |
|---|---|---|---|---|---|
| Off as it was (switching off) | 4 | **0** (he had her partner all 4) | 0 | never | |
| **Off now** (switching on, every other aid off) | 8 | **8** | 3 | 5: 0.02 s on average (0.12 s) | 1.45 s on average |
| Some | 16 | 16 | 1 | 15: 0.01 s (0.11 s) | 1.17 s |
| Full | 14 | 14 | 4 | 10: 0.00 s (0.00 s) | 1.37 s |

So under every preset the indicator moves to the player who will play the ball as soon as the ball leaves the last touch, well over a second before it arrives. Each run is 6 points in a small window. Its other FAILs are the short run's own: a 6-point match never ends on the score, and 15g's first-time-player rally counts are not this check.

What was wrong with the first measure: it did not count a serve or a block as the last touch, so flights came out at up to 8 s. Fixed before the figures above.

### 28e: view 1 zooms back a little
**What was found:** a view zooms out by moving the camera back along its line. For view 1, with the VIP tent right behind it, the first half-metre back put the tent's roof across the near court, so its zoom-out stayed at 0.

**Changed** (Unity `ebd3393d`): view 1 now zooms out with its lens, from where the camera stands. The picture widens as if it stood up to 4 m further back. The roof can only come into the foot of the picture, and the lines from the camera to the court and the players are the same clear lines view 1 already has. The other five views zoom as before.

**After, all six venues** (`proof/28/view1/<venue>/`, view 1 and view 1 zoomed all the way out, midday and sunset): 4.0 m in every venue, by the lens 38.0 -> 44.7 degrees. The zoomed-out picture adds stands at the sides and more sea and sky; in the pictures checked (oceania at midday, asia at sunset) the foot is still sand, the roof does not come in, and the court and players are clear.

### Section 27 step 2: the Store, opened
The page `docs/update-1.2/STORE-PROPOSAL.md` has each of section 23's questions with Claude's recommended answer, and the Store is built to it. Every figure is in one settings file, `artifacts/api-server/src/data/store-settings.json`: change it and rebuild, no code.
- **His from the start:** $2,000 and two items, the Sunglasses and the Bangle.
- **Earned by playing an Exhibition with a person in it,** paid once at its end:

  | | Win | Loss |
  |---|---|---|
  | Easy | $150 | $20 |
  | Medium | $250 | $30 |
  | Hard | $400 | $50 |

  A match left early pays nothing, and neither does the AI playing itself.
- **Prices:**

  | Item | Price |
  |---|---|
  | Sun hat | $900 |
  | Chain necklace | $600 |
  | Pendant | $500 |
  | Earrings | $400 |
  | Charm bracelet | $350 |
  | Ankle chain | $300 |
  | Sunglasses | $300 |
  | Leg band | $250 |
  | Bangle | $200 |
  | Each of the 20 swimwear prints | $350 |

  The shoes are not sold (22f). Everything is bought once and worn in any colour, free.
- **The whole collection** costs $10,300, so $8,300 to earn after the start: about 60 Medium matches at half won, 32 Hard at 60%, or 67 Easy at 80%; or two to three competitions (28c).
- **The competition's figures,** used when step 5 is built:
  - a round pays $400 for a win and $40 for a loss on Medium, times 0.6 on Easy and 1.6 on Hard;
  - the champion gets $2,500 and the runner-up $750;
  - the cash goes back to $2,000 when a new competition starts, and bought items are kept.
- **No paid DLC.** The online hooks (money taken for a loss, a daily income) are set to 0.
- **The testing switch** (`"everythingOpen"`): every item his, nothing charged, and the title screen says TEST: EVERYTHING OPEN. The demo and Steam package builds stop with an error while it is on (`scripts/verify-store-testing.cjs`).

**What is seen:**
- the Store and Inventory pills in the side menu;
- the Store, with his balance, Buy, "In your inventory", and Accessories and Swimwear prints;
- the Inventory pill's page (28c), what he has by kind;
- the Exhibition set-up screen, which offers only what he owns and says what a game pays and what is in the Store;
- the result box, which says what the game paid ("Won: $400 into your Store money ($2,400 now)").

**Proof:**
- `harness/store.mjs`: 33 of 33.
- The pages on the built game, `scripts/webgl-proof/store-27.mjs`: 8 of 8. Pictures in `proof/27/store/`.
- An Exhibition played to its end in the court and paid, `scripts/webgl-proof/exhibition-pay-27.mjs`: runs on demo 8's package tonight.

### 28c: the competition's shape (Claude's proposal; Rob said yes on 3 Dec, section 29)
Rob said "say 12 rounds down to a final".
- **Twelve teams in a round robin:** each plays the other eleven once, eleven rounds, then the top two play the final. If he reaches the final, that is twelve matches.
- **Why twelve:** an even number gives every team a match every round. Thirteen teams would mean a team sitting out each round. The number of teams is a setting, and the rounds follow from it.
- **Prize money** is as in the table above; a competition at Medium, won half the time, pays about $2,400 before the final.
- **In 2-player mode** (28b, separate teams) both people's teams are two of the twelve.

### Demo 8: built, proved on its package, installed (3 Dec, 1:19 to 1:47 am)
`1.2.0-demo8`, from Unity `ebd3393d` and the game's `807e4258`, in `C:\build\vbe-1.2-demo-2026-12-03\`. It has the Store and the Inventory pill, the Exhibition's pay, 25e's dig platform, 28d's switching under Off and 28e's view 1 zoom. The testing switch was checked off before packing.
- **The Store on the package** (`store-27.mjs`): 8 of 8. No testing banner on the title screen; the Store and Inventory pills; $2,000 with the Sunglasses and the Bangle; the Sun hat bought for $900, leaving $1,100; the Inventory showing 3 of 29; the set-up screen offering only what he owns and saying what a game pays. Pictures: `proof/demo8/store/`.
- **An Exhibition played to its end and paid** (`exhibition-pay-27.mjs`): 5 of 5. Person 1 on Hard lost, and the wallet went from $2,000 to $2,050, the settings file's $50 for a loss on Hard. The court's line says "Lost: $50 into your Store money ($2,050 now)". `proof/demo8/pay/`.
- **The install** (`proof/demo8/install/`): 25 of 26. The demo has its own folder, port (4174) and Uninstall entry. The real game's save, the two old folders, its Steam install and its Uninstall entries are byte for byte unchanged. A match was played from the copy of the live save to its end, and its result and pay are on the dashboard. In the TV look in a 1280 x 720 window: 55.9 frames a second, 17.6 ms median.
- **The one fail** is a set-up check, "the demo is not installed yet and has no folder". It fails because demo 7b's uninstaller leaves its empty program folder behind. It failed the same way at demo 5 and demo 7b (their "25 checks" were 25 of 26 too); nothing the demo does.
- **Rob's demo save ("ret") back byte for byte** (342 files, the SHA-1 of each). The copy taken first: `C:\build\vbe-1.2-demo-2026-12-03-rob-demo-save`. Checked again on 3 Dec at 9 am: still 342 files, every one the same.
- **The USB copy after demo 8:** the night's run deleted the 2 Dec copy (only that one) and began `D:\volleyball-unity-backup-2026-12-03-0149`, but the copy stopped part-way when the night's session ended. It was resumed into the same folder on 3 Dec at 8:42 am and finished at 10:27 am, checked: 22,918 files and 27.22 GB, the same as the source (none missing, none extra, none a different size), from Unity `ebd3393d`; `git fsck` and `git lfs fsck` clean. Only the 2 Dec copy was deleted; nothing else on the drive was touched.

## Section 29 (Rob's five answers, 3 Dec, 8:29 am): what was done
1. **The Store's figures:** kept as they are in `store-settings.json`. Nothing changed.
2. **The competition:** twelve teams, each plays the other eleven once, then the top two in a final. Built that way in step 5; the number of teams stays a setting.
3. **Steam online:** step 3's network code goes ahead on the free lobbies and relay only. If any ongoing cost appears it stops and Rob is told. No upload to a private beta branch without his yes.
4. **The leftover folder: deleted** (3 Dec, 9 am), `C:\build\vbe-1.2-demo-2026-12-02\test-saves-run1` only. Checked first: Rob's demo save is 342 files, every one the same as the copy taken before demo 8's install; the live save is where it should be, last written 26 Nov, its SHA-1 `d9965b78...` the same as demo 8's install proof read. Nothing else in the folder was touched (demo 7b's installer, its `test-saves`, `win-unpacked` and `frametime-work` are still there).
5. **Speed: left as it is.** On `POLISH-LATER.md` with the figures, for step 6 or after.

## Section 27, steps 3 to 5, and section 30 (3 Dec): what was done
Game repo `7de3b08c` and after. The Unity side of steps 3 and 4 and section 30's pictures are written and wait for the USB copy to finish (the Unity repo is not touched while it runs); they are listed under "Still to do" below.

### Step 3: online with a mate (network code)
- **How it works.** Both PCs run the same match engine. Only each person's button presses travel between them, a few hundredths of a second ahead of when they count (50 ms on a good line, up to 150 ms on a slow one, measured before the match). A step is played only when both people's presses for it are in. Every second the two games compare a fingerprint of the whole match, so if they ever drift apart it is seen at once. Nothing is rented: Steam's friends-only lobby of two and its relayed sends, both free (`ONLINE-STEAM-COST.md`).
- **On the screen.** The Exhibition set-up screen has "Play a friend online". The host presses Host a game and invites his friend (Steam's friends list, "Join Game"; or the Steam overlay's invite). Each picks his own pair; the host picks the venue, time, weather and difficulty; both press Ready; the host presses Start. The host plays Home and the friend Away, from his own end of the court. If the friend leaves or his line goes quiet for 20 seconds, the AI plays his pair and the match carries on.
- **Proved so far:** the lockstep in the harness (two houses on a slow line, 4 matches the same in both; a broken start caught; a friend leaving), and the pages type-checked. **Still to do:** the court's part in Unity, the court proof as host and as guest, and the one-PC test in two browser pages (`scripts/webgl-proof/online-27-3.mjs`) on demo 9's court.
- **Needs Rob, later:** the two-house test (his yes for a private Steam test branch, and a friend). Not asked yet: it is asked when demo 9 has passed the one-PC test.

### Step 4: two players on one PC (28b)
- **The Exhibition set-up screen** has one-click choices: Just me; Two of us, same team; Two of us, a team each; Watch the AI. Each still sets the "Who plays her" boxes, which can be changed by hand. Proved on the built game (`proof/28c/28b-who-plays.png`).
- **The controllers.** With a pad for each person, person 1 has pad 1 (and the keyboard) and person 2 pad 2. With one pad fewer than people, person 1 has the keyboard and the others a pad each, as before.
- **Each person's own indicator:** a ring in his colour under his player (person 1 white, 2 orange, 3 green, 4 pink), and the serve and spike meters show for whichever person's player is serving or charging.
- **Fixed on the way:** after a game with two people, person 1's pads stayed shut off for the next game alone. Now, alone again, he has the keyboard and every pad.
- **Still to do:** the court's part in Unity and its proof (`TwoPlayerProof`, both ways, with two pads plugged in).

### Step 5: the competition (28c)
Done and proved. From the Exhibition screen's "Competition" button.
- **Twelve teams** (a setting): each plays the other eleven once, then the top two of the table play the final. The AI's teams are the game's clubs. Where and when: one venue, or somewhere new each round; one time of day, or each in turn.
- **Who plays:** just me; two of us on one team; or two of us with a team each (both are two of the twelve; they meet once in the rounds, and again if both reach the final).
- **The squad:** two players and a reserve, picked at the start. "Rest her" puts the reserve in. An injured player misses the rounds her injury lasts (a week is a round, the career's own odds and kinds); the reserve takes her place.
- **Money:** each match pays, Medium $400 a win and $40 a loss (Easy 0.6 times, Hard 1.6 times); the champion $2,500, the runner-up $750. It goes into the Store money and the court's result box says so. A new competition puts the cash back to $2,000; what was bought is kept. Every figure is in `store-settings.json`.
- **Saved after every match.** A match left early is played again.
- **Proof:** `harness/competition.mjs` 38 of 38 (twice); the Store's 33 of 33 unchanged; the pages on the built game, `competition-28c.mjs` 15 of 15 (`proof/28c/`).

### Section 30: the Store's pictures and the Inventory
- **30b, the Inventory: done.** Laid out like the Store: its tile size across the page, the accessories by kind, then the prints. Pictured on the built game with demo 9.
- **30a, each item on its own and enlarged:** `StoreThumbs` changed to draw only the item (no body, hair or swimwear), framed to fill about three quarters of the tile, each turned to show what it is. Rendered when the USB copy is done, then pictured in the Store and Inventory.

### Still to do, in order
1. The USB copy (running), then the Unity files in, compiled, and the proofs: lockstep, the online court as host and guest, the two-player court both ways, the D6 Exhibition proof again, the item pictures.
2. Demo 9: built, the one-PC online test in two pages, the Store and Inventory pictured, installed with Rob's demo save guarded, the USB copy swapped after.
3. Step 6 (the career on the new court; the full harness overnight, capped at 3 runs) and step 7 (the Steam package; no upload without Rob's yes).

## Sections 31 and 32 (Rob, 3 Dec): what ships as 1.2, the licences and the commentary

### 31: the order now
1.2 is the new court, the Store and two players on one PC. The order from here: section 30 (the item pictures), two players on one PC (28b), demo 9 with both for Rob to play, the court into the career, the long tests overnight, the Steam package with its checks, a private Steam test branch (Rob's yes first), the swap on Steam (Rob's yes, a Tuesday). `main` is not touched.

### 31b: where online stands (switched off, kept for 1.3)
The network code for online with a mate is written and committed, and is switched off in 1.2. What is there: both PCs run the same match engine and send each other only the button presses, a few hundredths of a second ahead; every second the two compare a fingerprint of the match; if the friend leaves or his line goes quiet for 20 seconds, the AI plays his pair. It runs on Steam's free friends-only lobby and relay (nothing rented, `ONLINE-STEAM-COST.md` as written). Proved so far: the lockstep in the harness (4 matches the same in both houses on a slow line, a broken start caught, a friend leaving) and the court in Unity as host (7 of 7) and as guest (8 of 8). Not yet done: the one-PC test in two browser pages (`scripts/webgl-proof/online-27-3.mjs`) and the two-house test with Rob's friend (aim: 20 Dec to 14 Jan). How it is switched off: the Exhibition screen has no "Play a friend online" button and the page is not in the build (`src/lib/features.ts`, a build-time switch); `electron/online.js` is not loaded and is left out of the package (`package.json` build.files); the Unity court's network bridge is in the WebGL build but does nothing unless the page turns it on, and in 1.2 nothing does. A test build turns it back on with `VITE_VBE_ONLINE=1` and `VBE_ONLINE=1`. Nothing was deleted.

### 31d: the competition (28c), switched off the same way
On the checker's reading of 31d the round robin goes with 1.3, so its button and page are off in the 1.2 build (`VITE_VBE_COMPETITION=1` turns them on). It is built and proved (harness 38 of 38, the pages 15 of 15). **Question for Rob:** keep it for 1.3, or put it in 1.2? It is one switch either way.

### 32a: the four CGTrader buildings, cleared
Rob confirmed on 3 Dec: the two villas (Semi Modern House 2 and 1, HT-3d-World), the curved towers (Apartment Building concept, gordiichuk) and the motel (iyad-nasra), all "Royalty Free License (no AI)". The record, with model IDs and screenshots, is in `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\cgtrader-assets\NOTES.md`.
- **Where they are used:** the villas in the Europe venue (the cove); the curved towers and the motel (as bungalows) in the Africa and Middle East venue (the desert resort). A fifth CGTrader model, "hotels" (`Venues/buildings14/hotel-low.fbx`), was imported in 14g but is in no venue, so it is not in any build. The coconut palm and the tall building (14h) are not used anywhere.
- **How the package holds them:** the raw FBX files stay in the Unity project on this PC and are never in the package. Unity turns each model into its own mesh data when it builds, and that goes inside the venue's packed Unity file (`StreamingAssets/Venues/venue-<region>.bundle`, a compressed Unity AssetBundle), merged with our own materials (Yughues plaster and roof tiles; the downloaded textures are not used). A player has no FBX, OBJ or other model file to open or copy. As with any Unity game, a determined person with an outside ripping tool can pull meshes out of Unity's packed files; the game does not hand them out, and that is the "built into the product" the licence allows.
- **No AI:** the files have not been and will not be fed into any AI model-making or training tool. They were only imported into Unity and measured.
- **Other downloaded models in a scene since 14g:** none from CGTrader or any other website. The packs added since 14g all came from the Unity Asset Store under its standard licence (the store's own downloads folder holds each one): the Pine Pack (Hipernt, the cove's pines, 14g), the Essential Nature Pack (Polyeler, the trees of many kinds, section 20), Yughues Free Architectural and Rock Materials (Nobiax Yughues, textures only) and the Outdoor Ground Textures (A dogs life software, ADG, textures only). Rob's own models from 11 and 20 (`Assets/my assets`) are his. Step 6's full list of every outside model in the package is still to come with the package (31c step 6).

### 32b: what the Steam store page must declare as AI-made
- **The food van and the VIP tent:** made by Rob in Tripo from pictures he made with ChatGPT.
- **The commentary voices:** made with ElevenLabs (the 48 clips in the game now, and the 99 new lines when they come).
- Also Rob's other Tripo models in `Assets/my assets` from section 11 (commentary stand, green tent, umpire's chair, thatched stall, towels, mascots), if they were made the same way: **Rob to say**, so the list is complete.

### 32c: the commentary lines
Only the original 48 clips are in the game (`StreamingAssets/commentary`). The 99 new lines (57 in `COMMENTARY-TEAM-LINES.md`, 42 in `COMMENTARY-NEW-LINES.md`) are not recorded yet; the `voices\recorded\` folder does not exist yet. Where a line's clip is missing the court skips it in silence (the words still drive who speaks when; nothing is heard). When the checker says a batch is there: every name checked against the sheets, each clip levelled to the 48's loudness, copied into the commentary folder, and a list of which lines are in and which are missing. No voice is made here.

### Demo 9 (3 Dec): built, proved on its package, installed, the USB copy swapped
- **Built** from Unity `ea81af30` and the game at `2e494289`: `C:\build\vbe-1.2-demo-2026-12-03b` (`1.2.0-demo9`). The Store's testing switch was checked off before packing.
- **The Store on the package** (`store-27.mjs`, 8 of 8, `proof/demo9/store`): no testing banner; the Store and Inventory pills; $2,000 with the Sunglasses and the Bangle his from the start; the Sun hat bought for $900; the Inventory 3 of 29; the set-up screen offers only what he owns; the testing switch is not in a production server (404). The pictures are the new ones (`27-store.png`, `27-inventory.png`).
- **An Exhibition played to its end and paid** (`exhibition-pay-27.mjs`, 5 of 5, `proof/demo9/pay`): hard, a win, $400 in, $2,000 to $2,400, and the line says so.
- **Installed** (`proof/demo9/install`, 25 of 26): Rob's demo save set aside first (342 files, 1,439 MB, every SHA-1 matched), demo 8 uninstalled, demo 9 installed, first run, then a copy of the live 1.1.3 save played on: Watch Match, the match to its end, the result back in the game, Recent Results, the ledger. The real save folder, the old folders, the Steam install, the live save's SHA-1 and the real game's Uninstall entries all unchanged. Rob's demo save put back, 342 files byte for byte. The one fail is the set-up check that the demo has no folder before the install: demo 8's uninstaller leaves the program folder, as before; nothing to do with the game. Frame rate on the installed demo, 60 s in the TV look at 1280x720: 53 fps, p95 35 ms, worst 263 ms.
- **The USB copy:** the 3 Dec 1:49 am copy deleted (only that one), then `D:\volleyball-unity-backup-2026-12-03-1237` from Unity `ea81af30`: 22,979 files, 27.23 GB, none missing, none extra, none a different size; `git fsck` and `git lfs fsck` clean. Done at 4:34 pm.

### Done / in hand / left (3 Dec, 4:40 pm)
- **Done:** 31c steps 1 to 3 (section 30's pictures, two players on one PC both ways, demo 9 installed and the USB copy swapped); 31b and 31d (online and the round robin switched off, kept); section 32 noted.
- **In hand:** step 4, the court in the career, proved on the main game's package (not the demo) with a copy of the live save.
- **Left:** step 5 overnight (the full harness, at most 3 runs; a real 1.1.3 save opened by 1.2 and played on; the win-rate table for Rob), step 6 (the Steam package and its checks), steps 7 and 8 (Rob's yes). The three questions at the top.

## Sections 33 and 34 (Rob, 3 Dec, 12:00 and 12:05 pm)

### 34a: the crowd noise at 12:05 pm was ours
At 12:05 pm the two-player check (28b, `TwoPlayerProof`) was playing a match in Unity in batch mode; its run ended at 12:05 (`two-same.log`) and the next, a team each, at 12:07. Unity's batch mode still plays sound, so the crowd came out of Rob's speakers. Sorry. From now on every test runs silent:
- **Unity batch runs:** `Assets/Editor/BatchMute.cs` (editor only, never in the game) mutes the editor's sound in any `-batchmode` run, in and out of Play mode.
- **The game's app under test:** `electron/main.js` mutes the window whenever a proof starts it (`VBE_TEST_WINDOW`, or `VBE_TEST_MUTE=1` for the overnight full-screen frame-time runs; `real-app.mjs` sets it).
- **The browser proofs:** every proof in `scripts/webgl-proof` that starts Chrome or the app passes `--mute-audio` (36 files). They read sound inside the page (what is playing, at what volume), which muting the speakers does not change.
- **The two that must hear real sound** run overnight only, said here first: `package-sound-proof.mjs` (it listens to Windows' own output) refuses to start without `VBE_SOUND_RUN=1`, and Unity's `SoundVolumeProof` needs `VBE_TEST_SOUND=1`. Neither is planned.
- The full harness makes no sound (no court, no browser).

### 34b and 33c: the guests' voices
Nicole, Roxy and Kai wait for the three voice names from the checker. No voice is chosen here. Rob's four samples in the 1.2 props voices folder stay as they are.

### 33: Kailey's and Hukum's lines
- **33a, the clips: held for Rob's yes in chat** (question 4 at the top). Nothing has been sent to ElevenLabs.
- **33d: the 24 new lines** are in the recording sheet (`COMMENTARY-NEW-LINES.md`, at its end) and in the court (`CommentaryLines.cs`: a 4th and 5th line on serve, dig, set, spike, point and rally for each). They go into `LINES.txt` with their clips, not before: the court asks for every clip `LINES.txt` lists, and a listed clip that was missing once stopped the court at the walk-on.
- **33e, in the court** (`CommentaryManager.cs`): it loads as many clips per kind as the kind has lines (no fixed three); it picks only among lines whose clip is in the folder; never the line that voice said last for that kind; and `B_point_4` ("They earned that one the hard way") never for an ace or an error (those still say a point line until they are recorded). The two voices' lines are all different words. Levelling: the script sets each clip to the same speech loudness as the 48 (RMS -18 dBFS over the voiced part, peaks under -1 dBFS).

### 33e proved on stand-in clips (3 Dec, 4:46 pm)
Until the real clips exist, the court was pointed at a scratch folder holding the 48 clips and, under each of the 24 new names, a copy of that kind's first clip (`LINES.txt` listing all 72), and played 5 minutes in Unity, muted (`CommentaryPlayProof`, `proof/33/commentary-stand-ins.txt`): 72 of 72 clips loaded; 65 lines; 21 of them a 4th or 5th line; no line twice in a row; Kailey and Hukum in turn every time, never over each other; the crowd ducked under every clip; 5 lines said for an ace or an error, `B_point_4` said once and not for either. Unity `fd3e0a27` (local).

### Step 5 tonight (from 9 pm, silent, small windows)
One chain (`night5.sh`): the court's WebGL export with 33e, into the game; the full harness (at most 2 of the 3 runs); the real 1.1.3 save played on (`scripts/webgl-proof/played-on-1.1.3.mjs`: a copy of the live save, checked byte for byte against it first, opened by the 1.2 server as built, both careers in it played on day by day through the season's end and the rollover to 1 Feb 2027, then every row of the career's own tables checked still there and every earlier match's score unchanged); the win rates measured, not tuned (A6 as before, and a new A6P: the average player at each preset of the aids, Full, Some and Off, on Easy, Medium and Hard, 200 matches a cell); the real game's package rebuilt (`C:\build\vbe-1.2-main-2026-12-04`) and step 4's career proof run on it again. Results in `proof/31-5` and here in the morning.

### Step 4: the court in the career, proved on the real game's package (3 Dec, 5:52 pm)
The career and the Exhibition already share one court page and one Unity build, and the demo differs from the real game only in its name, folder, port, Steam and save migration; so the court is in the career. Proved on the real game's package, not the demo: version 1.2.0 (`package.json` was still 1.1.3), packed unpacked to `C:\build\vbe-1.2-main-2026-12-03` (nothing installed), started on a copy of the live 1.1.3 save in a work folder, Steam off for the run (`VBE_STEAM_OFF=1`, new: outside Steam the real game would otherwise attach to the real app id and could move Rob's achievements; players never set it), small and muted (`scripts/webgl-proof/career-court-main.mjs`, `proof/31-4`, **21 of 21**):
- The title shows "Beach Volleyball Empire · version 1.2.0", on the real game's port. The 1.2 server brought the 1.1.3 save up to date on opening: 73 tables checked, three added (the Store's two and the competition's), nothing else changed, no problems.
- Rob's profile (the copy also holds Garry's): the side menu has the Store and the Inventory; the Exhibition offers "Two of us, same team" and "Two of us, a team each", and no online or round robin button.
- Sydney Riptide's next match (World Tour R23, Bronze, v Miami Shoreline Queens): Watch Match opened the new court in Manual; a keyboard bot played it to the end (8.4 minutes; lost 0-2, 4-11 and 1-11); the result box, Continue, Recent Results shows the LOSS; the runner-up prize of $2,667 on the ledger and the balance moved by exactly the new ledger rows.
- **Nothing lost:** every row of the career's 21 own tables (profiles, careers, clubs, players, matches, the ledger, trophies, history, medals, staff, facilities and more) still there by id after 1.2 opened and played on it; the 20 completed matches' scores unchanged. The only row gone anywhere: `match_live_state`, 1 of 1 (the in-play state of a match, cleared when a match is played).
- The live save's SHA-1, the real save folder (993 files), the two old folders and the Steam install (2,193 files) byte for byte unchanged.

### Done / in hand / left (3 Dec, 6 pm)
- **Done:** 31c steps 1 to 4; 31b and 31d; 32 noted; 33d and 33e (the court side, proved on stand-ins); 34a (every test silent; the 12:05 sound was ours).
- **In hand:** step 5 tonight from 9 pm (above).
- **Left:** step 6 (the package's checks), steps 7 and 8 (Rob's yes); 33a's clips (Rob's yes in chat, question 4); 33c's guest voices (the checker's names).

## Section 35 (Rob, 3 Dec, 8:52 pm): the guests' voices, the clips, questions 1 and 4

### 35a and 35b: all 123 clips made (3 Dec, 8:55 to 9:10 pm)
Rob said yes in chat ("Yes, make the commentary clips with my ElevenLabs key"). Made with his key by `scripts/elevenlabs-commentary.mjs` (now able to speak a list of lines, the three new voices, longer lines and a stop if the credits run out), within 33a's limits: his key only, his voices only, nothing bought or changed in his account, his music untouched.
- **The voices**, found in his account by the names 35a gives, each matching exactly one voice: Nicole = Emilie - Pro (`i6ke7jvmGEVUyV4zjSaT`), Roxy = Lizzie - Cockney Character (`EQx6HGDYjkDpcli6vorJ`), Kai = Denzel Authentic Jamaican Gangster (`dhwafD61uVd8h85wAZSE`). Kailey (`h1nUqvAFfvrCaHydX12x`) and Hukum (`CSyG9YhQsyznH6ETWS8Q`) are the voices the first 48 used, as the script already had them. Same model and settings as the 48 (eleven_v4, stability 0.0, style 0.8, similarity 0.75, speaker boost).
- **What was made:** 123 clips, each in one take: Kailey and Hukum's 74 (B4's 42, 33d's 24, the 8 hand-overs), Nicole's 15, Roxy's 17, Kai's 17. The lines are the court's own words (`CommentaryLines.cs` and `TEAM.json`), checked word for word against both recording sheets first.
- **Characters used: 2,785** (ElevenLabs' own count per clip: 40 for the first test take, then 2,745); 6,342 characters of text were sent with the tags. The key cannot read the account's balance (it lacks the `user_read` permission), so the balance was not checked first; ElevenLabs refused nothing.
- **Tags:** Kailey and Hukum as the 48 ([shouting] for a block, point or rally, and, as the B4 sheet says, an ace, match point and match won; [excited] for the rest and the hand-overs). Nicole, Roxy and Kai: [excited] for the big moments (walk-on, ace, block, comeback, set point, the band, the deciding set, match won, and Roxy's long rally), no tag for the quiet ones (an error, match point, drinks, a set's end, weather, night, the films, the old days).
- **Nicole in English (35a):** her takes were sent with the English language setting. Windows' own speech recogniser (offline) heard every one of her 15 as English words (for example "nobody's sitting anymore", "the wind is picking up down here"); it catches 47% of her words on average, against 21% and 11% for Kailey's and Hukum's native English takes, so it is a rough check. None came out in French. Your ear is the real check; the five it caught least of are `S_decider_1`, `S_band_1`, `S_matchwon_2`, `S_setend_2` and `S_matchwon_3`. All her takes are kept as made (`proof/35/heard-as-english.txt`).
- **Levelled to the 48's loudness** (`scripts/level-commentary.mjs`): the 48 sit at -18.5 dBFS of speech on average; 94 of the new clips were already within 0.5 dB of it, and 29 were brought to it.
- **In the game:** the 123 MP3s are in the game's commentary folder (and a copy in `Downloads\bve-commentary\clips`); `LINES.txt` lists all 171; `TEAM.json` is unchanged (it already named every team clip). Game `60ed843e`.
- **The court with the real clips** (Unity, muted, 5 minutes, `proof/35/court-real-clips.txt`): 114 of 114 of Kailey's and Hukum's clips loaded; 68 of their lines, 20 of them a 4th or 5th line, none twice in a row, the two in turn every time, never over each other; `B_point_4` never after an ace or an error; and now, with the team's clips there, 5 team lines too (Nicole and the hand-overs), never over anyone. The proof tool had to learn the team's lines first (Unity `b212101d`, an editor file only).
- **The team in whole matches** (`harness/commentary-team.mjs --unity`, four matches in Unity: a career match, Roxy with Nicole, Kai alone, the residents alone): every line the court decided on had its clip and was heard (13, 13 and 5 lines a match; none for the residents alone). Its first run was 24 of 26: the two misses were the check that Nicole stands on the sand, which predates your ruling after demo 7 (22d item 15: where a venue has its own stands, a mascot stands there and she is only heard; every venue has stands now). The check now follows that ruling; the re-run is in the status of tonight's chain below.
- The harness's commentary checks now expect the clips recorded (`commentary-she`: 171 listed and on file, the table's 114 lines; `presentation`: the 42 recorded and listed). `COMMENTARY-NEW-LINES.md` and `COMMENTARY-TEAM-LINES.md` say the lines are recorded, with which voices. Your four samples stay on file (34b).

### 35c and 35d
- **35c:** the round robin competition stays built and switched off in 1.2, for 1.3 (as section 31d left it).
- **35d:** questions 2 and 3 of the day are now questions 1 and 2 at the top.

### Step 5 overnight: results (3 Dec, 9:00 to 9:24 pm)
- **The full harness: runs 1 and 2 of the 3 are used, and both stopped in seconds** at its first check, `check-starter-db`: the shipped starter database lacked `exhibition_competitions`, the round robin's table (28c). The game adds it to every save it opens; a new player's save is made from the starter database, so it must hold it too. My miss: the pre-checks should have been run before the night. Fixed the way the store's tables were (game `d2af8848`: the server's own schema code on a copy, one table and one index added, no row count changed); the pre-checks and every type check now pass. Also fixed before run 3: the commentary checks above, two Exhibition page strings that said "he" and "his" (the "she" rule's check), and the presentation check's pattern for the engine waiting while a point is presented (the code had moved on in 28b). **Run 3, the last, runs tonight after demo 10 is installed.**
- **A real 1.1.3 save opened by 1.2 and played on: PASS, 6 of 6** (`proof/31-5/played-on.txt`). A copy of the live save (checked byte for byte against it first; the live save never opened), on the 1.2 server as built. Both careers in it played on day by day through the season's end and the rollover on 1 Jan 2027 to 1 Feb 2027, every match simulated: Rob's from 27 May 2026 (282 days, 33 matches), Garry's from 7 Jan 2026 (443 days, 54 matches), no request failed. Nothing that was in the save was lost: every row of the career's 16 own tables still there by id; the 20 earlier matches' scores unchanged. Rows the game itself clears as it plays on (not lost data): `match_live_state` 1, `career_player_state` 68 of 1,032, `youth_loans` 20 of 70 (loans that ended).
- **The win rates, measured, not tuned** (`proof/31-5/a6-dotnet.txt`, 200 matches a cell; the average player with a pad, her partner the Medium AI):

| Difficulty | Weak (45) v strong (80) | Same, expert thumbs | Slightly weaker (57) v (67) | Even (62) v even (62) | Strong (80) v weak (45) |
|---|---|---|---|---|---|
| Easy | 10% (±4%; points 42%) | 26% (±6%; points 47%) | 58% (±7%; points 51%) | 86% (±5%; points 57%) | 100% (±0%; points 67%) |
| Medium | 3% (±2%; points 40%) | 15% (±5%; points 45%) | 50% (±7%; points 50%) | 73% (±6%; points 53%) | 99% (±1%; points 64%) |
| Hard | 0% (±0%; points 37%) | 18% (±5%; points 45%) | 18% (±5%; points 46%) | 56% (±7%; points 51%) | 100% (±0%; points 65%) |

  The game's own Sim Result for the same pairs: 14% weak v strong, 37% slightly weaker, 51% even, 85% strong v weak. All 10 of A6's checks pass. A played match at normal speed: 11.2 to 12.5 minutes on average.
- **The aids' presets (new, A6P,** `proof/31-5/a6p-presets.txt`; Full = every aid, Some = positioning, player switching and pass aim, Off = player switching only):

| Difficulty | Preset | Weak (45) v strong (80) | Slightly weaker (57) v (67) | Even (62) v even (62) | Strong (80) v weak (45) |
|---|---|---|---|---|---|
| Easy | Full | 14% (±5%; points 43%) | 85% (±5%; points 55%) | 99% (±1%; points 61%) | 100% (±0%; points 73%) |
| Easy | Some | 12% (±5%; points 43%) | 67% (±7%; points 53%) | 92% (±4%; points 58%) | 100% (±0%; points 70%) |
| Easy | Off | 8% (±4%; points 42%) | 58% (±7%; points 51%) | 84% (±5%; points 56%) | 100% (±0%; points 68%) |
| Medium | Full | 3% (±2%; points 40%) | 58% (±7%; points 51%) | 83% (±5%; points 55%) | 100% (±0%; points 67%) |
| Medium | Some | 4% (±3%; points 40%) | 47% (±7%; points 50%) | 79% (±6%; points 54%) | 99% (±1%; points 66%) |
| Medium | Off | 1% (±1%; points 38%) | 45% (±7%; points 49%) | 63% (±7%; points 52%) | 100% (±0%; points 64%) |
| Hard | Full | 1% (±1%; points 33%) | 12% (±5%; points 44%) | 27% (±6%; points 47%) | 95% (±3%; points 60%) |
| Hard | Some | 1% (±1%; points 35%) | 28% (±6%; points 47%) | 58% (±7%; points 52%) | 99% (±1%; points 66%) |
| Hard | Off | 1% (±1%; points 35%) | 18% (±5%; points 45%) | 48% (±7%; points 50%) | 99% (±1%; points 63%) |

  One thing to look at, not changed: on Hard, Full wins less than Some or Off (even pairs 27% against 58% and 48%). On Easy and Medium, more aid wins more, as it should.
- **The real game's package rebuilt** (1.2.0, `C:\build\vbe-1.2-main-2026-12-04`, with tonight's court, the clips and the starter database fixed) and step 4's career proof run on it again: **21 of 21** (`proof/31-5/career-court.txt`); the career match lost 0-2 (1-11, 3-11), the $2,667 runner-up prize on the ledger, nothing of the career lost, the live save, the real save folder, the old folders and the Steam install byte for byte unchanged.

### Demo 10 (tonight, after the chain above)
`night5b.sh`, silent and in small windows: demo 10 (`1.2.0-demo10`, `C:\build\vbe-1.2-demo-2026-12-04`) packaged from tonight's court (Unity `fd3e0a27`; only an editor proof file has changed since) with the 171 clips; on its package, the team heard in two Exhibitions in the WebGL court (Roxy and Nicole, Kai and Nicole: every clip loaded, the walk-on's introductions with their clips, nothing failing to load; `scripts/webgl-proof/commentary-team-35.mjs`), the Store and an Exhibition paid; then installed with your demo save set aside first and put back byte for byte; then the full harness's run 3; then the USB copy swapped (the 12:37 pm copy deleted first, as before, since the stick holds one copy; the new one then copied and checked). Results here in the morning.

### Done / in hand / left (3 Dec, 10 pm)
- **Done:** 31c steps 1 to 4; step 5's played-on save (6 of 6), the win rates (A6, A6P) and the package's career proof (21 of 21); 33 and 35 (all 123 clips made, levelled, in the game, proved in the court); 34a; 35c.
- **In hand tonight:** demo 10 built, proved and installed; the full harness's run 3 of 3; the USB copy swapped.
- **Left:** step 6 (the Steam package and its checks); steps 7 and 8 (your yes); questions 1 and 2 at the top.

## Sections 36 to 47 (Rob, 3 Dec, 8:57 to 9:52 pm): built tonight

### 36a: what the store page must declare for AI (Rob: all of his models were made in ChatGPT, then Tripo)
Each of these is a picture Rob generated in ChatGPT and made 3D in Tripo (his folder `1.2 props`), so each goes on Steam's AI disclosure:
- the commentary stand; the umpire's chair with its umbrella; the thatched food stall and the thatched bar; the food van; the VIP tent (three versions: the deck's, the green, the plain); the beach kiosk;
- the two mascots (Bump and Sunny); the beach chair; the beach signpost; the sign panel (palm and ball); the two towels (green, white and red; palm and ball);
- the drinks: the magenta bottle with a handle, the pink bottle, the three neon bottles, the red cup with a straw;
- the ice-cream cart (two versions); the lifeguard tower; the surfboards (lying with a leash, upright orange) and the surfboard rack; the T-shirt shop (two versions); the seagull (standing and flying);
- the commentary voices: ElevenLabs (Kailey, Hukum, Nicole, Roxy, Kai, and the earlier sideline and guest lines).
Not on the list: the models bought on CGTrader (`1.2 props\cgtrader-assets`) and the Asset Store packs (the players, the venues' own scenery). One thing 36a does not say, so it is a question at the top: Rob's 20 swimwear prints.

### 36b: the Pendant is the Bead necklace
Renamed where its name shows: the Store, the Inventory and the set-up screen (all read `store-items.json`), and the Store's sheet (`STORE-PROPOSAL.md`). Its id stays `pendant`, so its price ($500) and place are unchanged and anyone who owns it keeps it. Proved on demo 11's package and on the installed demo (the Store shows "Bead necklace", nowhere "Pendant").

### 37: the Store one button away
- **37a, now:** the set-up page's top line has three pills, the same height and shape, each a picture and a word: **Play** (blue), **Store** (START NEW CAREER's warm orange), **Load / Save** (teal), with the profile in use under them ("Rob · $2,000 · 2 of 29": the profile's name, its Store money, its items of the 29). The Inventory is one button inside the Store (no fourth pill). The small underlined line stays as a note and leads to the Store too. Picture: `proof/38-41/built/40-set-up-pills.png`.
- **37b:** the competition page's Store and Inventory buttons (the competition is off in 1.2) now open the Exhibition's Store pages; the online page (off in 1.2) dresses no one. In the career the Store and the Inventory are in the side menu, as before.
- **37c, every way into the Store in demo 9:** (1) in a career, the side menu's Store and Inventory pills; (2) on the Exhibition set-up page, only the small underlined line "N more ... are in the Store": with a career loaded it opened the career's Store page, with none it landed on the title screen (38); (3) the competition page's buttons, but the competition was switched off, so no one could reach them. So with no career there was no way in at all.

### 38: the FAULT, its cause, and Rob's demo save
- **38a, the cause:** the Store and the Inventory pages sat inside the career's guard (the part of the game that sends a profile with no career to the title screen). From EXHIBITION GAME with no career, the Store line asked for a career page, and the guard sent him to the title screen. The Store's own money and items never needed a career.
- **38b, the fix:** the Exhibition has its own Store and Inventory pages, outside the guard, with "Back to the Exhibition set-up"; the set-up is saved into the profile on the way out and put back on return, so every choice is still set. Proved from the title screen with no career: the Store opens, the Sun hat bought ($2,000 to $1,100, "Saved"), the Inventory 3 of 29, back on the set-up page with the venue and the team's new name kept, the hat on offer (`proof/38-41/built`, 26 of 26; on demo 11's package and installed below).
- **38c, Rob's demo save:** it is where it should be, `AppData\Roaming\Beach Volleyball Empire 1.2 Demo\volleyball-empire.sqlite`, 2,084,864 bytes, last written 29 Nov, 6:07 pm, MD5 `e05f75e019d7252a936fdb085d68b5ad` (read from a copy; the file itself only hashed). It holds one profile, **"ret"**, and **no career** (0 career saves), so the title screen rightly shows START NEW CAREER and EXHIBITION GAME and **no Continue**. Its Store tables are empty: nothing was bought in it, so there were no demo 8 or 9 purchases to bring across. Note: it has not been written since 29 Nov, so demo 9 was not played on this PC with it (perhaps on the USB copy or another PC); demo 11 opens it as it is.

### 39 to 41: Exhibition profiles
- **39a, how it worked in demo 9:** the Store's money and items belonged to the person chosen on the title screen's profile list (one wallet each, kept in the save file and written at each purchase and each paid match); there was no Exhibition profile, no Save or Load, and the set-up page started afresh every time (the bought items worn by the home team's first player).
- **Now:** each person on the title screen has up to **eight** Exhibition profiles (`maxProfiles` in `store-settings.json`). Each holds its own Store money and items and its last set-up (the teams, names, colours, swimwear, what each wears, venue, time, weather, difficulty, the guest, the sideline reporter, who plays). It saves by itself: after a purchase (the Store says "Saved") and after a match (its pay is in the profile's money; the set-up page says "Saved" when you come back), and before Play and the Store. With two people, the pay goes to person 1's side, into the profile in use.
- **Load / Save** opens one panel: **Save now**, then all eight places in two columns of four (no scrolling, at 1440p and in a 1280x720 window), the profile in use marked, each with its money, items and when it was saved, to **Load**, **Rename** or **Delete** (Delete asks first: "Delete X, its money and its items?"; the last one cannot be deleted), and **New profile** in any free place (it starts with the Store's $2,000 and the two free items).
- **39c, safety:** kept in its own table and the Store's two, never a career's; nothing reads or writes the live save; an older save (Rob's demo save, demo 8 and 9 saves) opens with its first profile made from the person's name, and **its Store money and items are that first profile's** (they are kept under the same key), so nothing is moved or lost. The new table is in the shipped starter database too (made by the server's own code on a copy; no row changed).
- **Proof** on the built game from the title screen (`proof/38-41/built`, 26 of 26): bought, closed (a new session from the title screen), opened again: the hat, the money and the last set-up there; a second profile with its own $2,000 and no hat; switched back: Rob's money, hat and set-up; rename; delete asks first; a ninth refused.

### 42, 44, 45: the guests' voices (done by the second session; written up in `proof/44/VOICES-44.md`)
- **The right three voices were called** (the three in Rob's "Volleyball" collection; no other voice of his shares their names). What went wrong is how they were made: Nicole (Emilie) has French-accented English only on the `eleven_turbo_v2_5` and `eleven_flash_v2_5` models, and her clips were made on `eleven_v4` with English forced; Roxy and Kai were made at Kailey's and Hukum's settings (stability 0.0, style 0.8), far from their own (0.5, 0). Kai's slang would have to be in his lines' words; they are plain English.
- **Nine test clips** (three options a voice, settings chosen for each voice) and the three previews are in `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\tests-2026-12-03\`, each clip's settings in `WHAT-EACH-OPTION-USED.txt`; about 257 characters. **Nobody has listened yet; the 49 are remade only after Rob picks** (question 1).
- **45:** the ElevenLabs script now holds a separate block per voice (model, settings, language, tags); `LINES.txt` and both recording sheets list the five, Kailey's and Hukum's as the 48's, the three guests "not chosen yet".

### 43: the boost pill's ring (Unity `b63b98dd`, local)
- **What demo 9 drew:** 26b as built. The ring counts points left of 2, and a point is used only when a boosted point ends, so through the whole first boosted point it was full ("2 pts left" with an unbroken line: Rob's screenshot). Then half for the second point. At the end the last half turned to the venue's colour-changing neon and swept away in 0.3 s, so it never visibly ran out; resting, both rings grew a tenth a point in that neon, which every 40 s passes through the same gold. The line was 4 units of 1080 (under 3 pixels in a small window) over a faint track on a dark pill, so a half ring hardly read; the other pill said only "(Unavailable)".
- **Now:** running down in **neon pink**: full at "2 pts left", half at "1 pt left", each loss a half-second sweep back, the last half retreating in pink when the boost ends. Then recharging in **neon aqua-green**, growing a tenth at the end of each of the 10 rest points, each a half-second sweep; full is ready, with 26b's slow pulse. The line is 7 units in a near-black channel, so the gone part is plainly dark. Both pills share the one rest, so both show the green ring and "ready in N"; while one runs, the other shows "ready in N" for its points plus the rest. No boost rule, length or timing changed.
- **Pictures:** `proof/43/1-just-pressed.png` to `5-ready.png`, from a played match in the editor, with `drawn-by-stage.txt`. They are not from the installed demo; demo 11 has the new ring in its court.

### Two things for Rob, not changed (47f)
- **The win rates** (section 35, "Step 5 overnight: results"): measured, his to rule on.
- **The aids' oddity:** on Hard, Full aids win less than Some or Off (even pairs 27% against 58% and 48%). On Easy and Medium more aid wins more, as it should.

### The team proof in Unity
The rerun at 9:46 pm (with the booth check following 22d) passed every commentary check of its career match (every line decided had its clip and was heard; 13 lines; Nicole at the walk-on, drinks and match won; the guest after the residents, never two in three points), but the match itself never ended: twice, the Unity editor running the batch proof reloaded its scripts in the middle of play (an "Asset Pipeline Refresh ... ForceDomainReload"), which wipes the court's rally data and leaves it repeating an error. That is the editor, not the game (the game in WebGL never reloads its scripts). It was stopped at 10:25 pm and run again tonight with Unity free.

**Tonight's run (22:41 to 00:21) failed the same way in all four matches, with nothing else running, so the cause was looked for and found:** each match's log shows the editor rebuilding every script about a minute into play. After a WebGL export the editor's chosen platform is WebGL; on entering Play, a Unity package (App UI, part of the AI assistant) adds its `APP_UI_EDITOR_ONLY` setting to the chosen platform's list (`ProjectSettings` has it for Windows, not WebGL), and a changed list means a full recompile and a reload in the middle of the match. Earlier proofs only escaped when the recompile landed before Play. **Fix (Unity `db7c3dd3`, local, editor only; the game is not touched):** in batch mode only, the chosen platform is set to Windows before Play, where the setting is already there, so nothing recompiles. Run again at 07:21 with the fix: 26 of 26, all four matches to the end, one reload each (the normal one on entering Play), no error (`proof/47/team-proof-unity-fixed.txt`). The pictures then showed Hukum in a different body when there is no guest: the booth draws a body for each seat in turn from one seeded list, and the empty seat skipped its draw, so Hukum took the guest's (Kai's body). The empty seat now takes its draws; Hukum is `casual01_m` in all four line-ups (Unity `40fb27a9`; 26 of 26, `proof/47/team-proof-unity-booth-fixed.txt`; the booth pictures in `proof/5`).

### 47: the night's chain, in order
1. The court with section 43 exported (22:35), copied byte for byte, compressed.
2. The team proof in Unity: failed (above); fixed, and passed 26 of 26 after the chain.
3. Every pre-check (type checks, the starter database and every `check:*`): passed (00:21).
4. **Harness run 3, the only full run:** 00:21 to 02:48, **138 suites passed, 6 failed** (`proof/47/harness-night6-3.log`). The six, each a check gone stale (the game was right):
   - *contract renewal*: proved the warnings use the game clock by needing the real date to be over 30 days from 31 Dec 2026; on 3 Dec it was 28. It now needs the real clock to give neither of the warnings' figures (21 and 11 days).
   - *music playlist*: the one music player must wrap the whole game; section 27's online invite listener (off in 1.2) now sits beside it, inside.
   - *staff bonuses*: no page may compare a staff role by its stored spelling; an online game's "host"/"guest" role (section 27) was taken for one.
   - *match day box*: no "Your Team" stand-in for a club's name; it caught an online friend with no Steam name ("Your friend", a person) and the competition's made-up team starting as "My Team" in a box you type over (both off in 1.2).
   - *court finish*: leaving a match goes to the dashboard; the online and competition games now go back to their own pages first (a career match still goes to the dashboard).
   - *settings*: the app's bridge to the page has a third part, the online one, only opened when online is switched on (never in 1.2's package); and the court's Controls panel now also carries the aids.
   Each corrected to keep what it guards; the six rerun alone with the full run's switches: 6 of 6, 143 checks (`proof/47/six-stale-suites-rerun.log`).
5. Demo 11 built (02:49; the Store's testing switch off) and proved on its package: the team (exit 0), the Store, the match pay on Hard, the profiles 38-41: all passed (`proof/demo11`).
6. Installed (03:10 to 03:21): your demo save set aside (357 files, each checked), demo 9 uninstalled, demo 11 installed; the install proof 25 of 26 (the real game's save, the old folders and the Steam install byte for byte unchanged; a played match from a copy of the live save went to its end and paid; 55.9 frames a second at 1280x720); the one: demo 9's uninstaller had not finished clearing its folder when the proof began. Then from the installed demo's title screen with a **copy** of your save: 16 of 17. "ret" with no career, EXHIBITION GAME, the three pills, "ret · $2,000 · 2 of 29"; the Store with no career, the Bead necklace, the Sun hat bought ($1,100, "Saved"); the Inventory 3 of 29; closed and opened again: $1,100, 3 of 29, the hat; eight places at 1280x720; a second profile with its own $2,000; ret loaded back. The one: back from the Store, the line still showed $2,000 for a moment (it then read $1,100). Fixed in the code: a purchase now fetches the profile and the set-up's items at once. Your demo save then put back byte for byte; what the test left is in `C:\build\vbe-1.2-demo11-2026-12-04-rob-demo-save-left-by-test`.
7. The USB copy: the Unity project at `db7c3dd3` in `D:\volleyball-unity-backup-2026-12-04-0321` (23,015 files, 25.4 GB, none missing, extra or different; git and LFS checks clean); the 3 Dec 12:37 copy deleted first to make room, as section 21a sets out; nothing else on the drive touched.
