# 1.2 demo 5: Rob's checklist

Demo 5 is `C:\build\vbe-1.2-demo-2026-11-29\Beach Volleyball Empire 1.2 Demo Setup 1.2.0-demo5.exe`. **It is installed on this PC** (Start menu: "Beach Volleyball Empire 1.2 Demo"). Before the install test your demo save was copied aside, and afterwards it was put back byte for byte (`docs/update-1.2/proof/demo5/`), so your demo careers carry on.

**New in demo 5:**
1. **Every venue is an arena now** (12b). Each venue keeps its own sea and landmark, inside a "Centre Court":
   - raked stands on three sides, close to the court, the north end open to the sea;
   - sponsor boards all round, flags along the stands' tops;
   - a big screen showing the score at one corner of the open end, the band at the other;
   - the VIP marquee on a deck in the middle of the end stand;
   - the commentary stand on top of the main stand, with Nicole below it at the edge of the clear zone;
   - the fan village behind the main stand (the kiosk, the T-shirt shop, the food van, the ice-cream cart, the juice bar), with the mascots at its entrance;
   - real people in the first three rows, cards behind.
   - **Look for:** does it feel like an event? From each fixed view (1 to 6), is the background crowd and sky? On the island the open end looks to the hotel, not the sea: the island's sea is out of sight from the court (see the status file, 12b).
2. **The look** (12a): shadows from everything near the court, soft contact shading (ambient occlusion) at High, a colour grade for each time of day, ripples and footprints in the sand, damp sand and foam at the water's edge on the five continents.
3. **Settings → Display → Graphics:** High, Medium or Low. High is the default and costs this PC no more than Low (11a).
4. **The camera pill** (top right): step through the views with the arrows (or the D-pad), zoom with − / + (or LT / RT). The court sits in the middle of every fixed view at any window size.
5. **Section 11's snag list:** nothing within 6 m of the court but the net, the posts, the umpire's chair, the racks and the boards; your new umpire's chair, juice bar, towels and commentary stand; the mascots Sunny and Bump; sunsets warmer and cleaner; the crowd in beach clothes; the Manual badge on one line.

**Things to check by hand:**
- **A real Xbox or PlayStation controller.** Still untested on a real pad: only the keyboard and Unity's virtual pad in proofs. Start Manual (the court's button, or Tab / View / Share); left stick moves her, A/Cross digs, X/Square sets, Y/Triangle spikes; the D-pad steps views, LT/RT zoom.
- **The frame rate on your friend's PC.** On this PC the worst runs are in the status file's demo 5 table. Medium or Low in Settings → Display if it stutters.

**Installing demo 5 on another PC:** copy the Setup .exe across and run it. Windows will warn that it is from an unknown publisher (it is not code-signed): **More info → Run anyway**. It installs beside the real game and the Steam version and never touches them or their saves.

**As before:** the Exhibition Game from its pill on the title screen (clubs or custom teams, who plays whom, the venue, time, weather, difficulty, swimwear and prints, sunglasses and lenses, the commentary guest); the band; times of day and weather; the drinks break; crowd banners; a new profile and career with **Next match → Watch Match**; Manual play (J dig, K set, L spike; WASD; H hides the help); Settings → Exit game.

**Known and not fixed for the demo:**
- **Commentary:** the new lines are written but not recorded; until you record them, an existing line stands in or the line is skipped in silence.
- **The arenas are a first build:** plain concrete steps with your seats, and plain boxes for the screen, the decks and the commentary platform. The asset report (`docs/update-1.2/ASSET-REPORT.md`) lists what to replace, worst first.
- **Some venue pieces repeat:** South America's towers are your two hotel models, Europe's villas your luxury hotel scaled down, the desert resort plain white blocks.
- **Match length:** the walk-on, the drinks break and 3–4 s between points make matches longer than 1.1.3. Use the skip switches if that drags.
