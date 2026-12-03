# Update 1.2: Rob's additions, Fri 27 Nov 2026

Written up from Rob's chat with Claude on 27 Nov so nothing is lost. Read this together with
`UNITY-REBUILD-BRIEF.md`. Where the two differ, this file is newer.
The brief's rules of engagement apply to everything here. Hands off: the live save, Steam, `main`, and the win rates.

## 0. Do this before anything else: the editor froze (27 Nov, 9 pm)
Rob opened the Unity editor to import the three packs he bought (Citizens Pro 2024, Hats Collection,
Santa Hat Pack +100 Prefab). The editor hung for 28 minutes on
`EditorApplication.delayCall: GrandstandCreator.<OnValidate>b__20_0` ("Waiting for user code in
Assembly-CSharp.dll"), holding 20 GB of memory with the PC at 98%. Rob ended it from Task Manager.
Citizens Pro was still downloading at the time. He does not know which packs finished importing.
- Find out why `GrandstandCreator`'s OnValidate ran away in the editor and fix it so opening the project in
  the editor is safe again. Do not just delete the crowd: section 1b still needs it for the free fixes.
  Proof: the editor opens the V19 scene and settles, with the time it took and the memory it held.
- Check the project is undamaged after the forced close: `git status` in the Unity repo, and report any
  half-imported pack folders in `Assets`. Remove half-imported folders.
- Import the three packs yourself if their downloads are complete in Rob's Asset Store cache
  (`C:\Users\rbonn\AppData\Roaming\Unity\Asset Store-5.x\`, Citizens Pro is under `AGLOBEX-Mobile`).
  If a download is incomplete or missing, do not guess: list which ones Rob must download again and carry on.
- **The packs Rob got on 27 Nov** (all downloaded, so all should be in the Asset Store cache): Citizens Pro 2024,
  Hats Collection, Santa Hat Pack +100 Prefab, Cowboy Hat_1, fun hat, Musical Motions, Female Lounge Singer,
  two packs whose names start "Musical Instrument" (one is NOT_Lonely's Musical Instruments Pack),
  Modular Stage, Arena Stage Venue, Food Pack Mixed, Turnstile Fare Gate. Rob is buying nothing more:
  anything still missing he will build himself in Tripo, so list it for him.
- **Clean the coffee game.** Rob downloaded these through the coffee game project
  (`C:\Users\rbonn\Game_Dev\CoffeeGame`) and some were imported into it by mistake. On 27 Nov at 9:36 pm its
  `Assets` held, among others: `Citizens PRO`, `Cowboy_Hat`, `Female_Lounge_Singer`, `Food Pack Mixed`,
  `Hats Collection`, `Santa_hat_Pack+100`, `UrsaAssets`, `LoafbrrAssets`, `Mia Bikini`, `Beach - resort`.
  Use `git status` in the coffee game repo to find which folders are new and untracked today. Remove only
  those (folder and its `.meta`), touch nothing git already tracks, change nothing else in that project, and
  list what you removed. If you are not sure a folder is one of today's volleyball packs, leave it and ask Rob.
  Never touch `main` there either.
- Nobody checked the three packs against this project's editor version before Rob bought them. Citizens Pro's
  store page says it was made in Unity 6000.0.40; the two hat packs were not checked. After each import, report
  the pack's Unity version against `ProjectSettings/ProjectVersion.txt`, any compile errors or console errors
  it causes, and whether its materials draw in URP. If a pack breaks the project, remove it, say so plainly
  and carry on without it.

## 1. Two fixes from Rob's first look at the demo (do these before Part D)

**1a. The ball is too big.** At the serve it covers the server's whole head.
- Measure the visible ball's diameter in the scene and report it. A real beach volleyball is 21 cm.
- Set the visible ball to 21 cm, and make sure the size the match engine uses (`Court.BallRadius`) agrees with what is drawn.
- Rerun the A1 ball flight proof and one whole played match (`harness/played-match.mjs --unity-full`).
- Proof: a picture at the serve with the ball beside the server's head, and one mid-rally, in both the TV and Game looks.

**1b. The crowd and every other person in the venue must match the players' quality** (updated 27 Nov, 2 pm).
Rob: "they look shit against our players." He also wants the crowd to MOVE, and not all dressed alike: now they
all wear white shirts and black trousers. Mix the clothing, with some in the two teams' colours or national colours.
Work in this order and stop at the first step that fails, reporting why.
1. Report what the crowd is made of now, how many spectators there are, and what they cost in frame rate.
   Do the same for the people standing round the venue (see 6a).
2. Free fixes first, using the crowd pack already in the project (Stadium Crowd Generator, Aikodex). Its store
   page says it can colour the crowd from a texture grid, offset animation timings so motion looks random, and
   build the stands in several styles (steel beams, wooden bleachers, concrete steps, with or without railings).
   - Try the colour grid: mixed clothing colours, with a share of each stand in the two teams' colours taken
     from the match data. Try the timing offsets so the crowd does not move in step.
   - Try the stand styles and show Rob a picture of each one that suits a beach event (this also answers 6f).
   - Proof: before and after pictures from the TV look, the Game look and one replay angle. Say plainly whether
     the spectators still look low-poly beside the players after this.
3. Audit the realistic people already owned (IdaFaber, Abandoned World Base Humans, Swimwear Girl 3, Mia Lock,
   Serah Fei) and say which could stand near the court as reduced-detail bystanders.
4. Rob may buy ONE people pack for the front rows and bystanders. If a new people pack is in `Assets`, check
   its rig converts to Humanoid first, then use it: real 3D people only in the rows the cameras get close to,
   flat animated picture cards of the same people for the rows behind. If no new pack is there, do not build a
   second low-poly crowd. Leave steps 2 and 3 in place and list what is missing for Rob.
- Keep the crowd's reactions and audio working (B4).
- Measure the WebGL frame rate before and after with the roaming camera on. It must not drop.

Then rebuild the demo to `C:\build\vbe-1.2-demo-2026-11-27b\`, version `1.2.0-demo2`, still a separate app with
its own save folder.

## 2. Look and speed (applies to all of Part D)
Rob: the venues must look impressive without creating lag.
- Keep one realistic style. Do not mix low-poly or cartoon scenery with the realistic players and court.
- Spend detail near the court. Simple geometry and painted backdrops for the far background.
- Bake the scenery lighting. Only players and the ball cast real-time shadows.
- Cap textures and report each venue's download size.
- Measure the frame rate of every venue at every time of day in the WebGL build, roaming camera on. Report the
  lowest figure for each. If a venue drops below 60 fps on the beast, cut scenery until it holds and say what was cut.
- Rob owns more packs than are in `Assets`. In the D1 audit, list what each continent is missing so he can import
  from: Beach - resort (Mixall), Hawaii Beach House, Island Assets (Lylek), Pavilion, Rock and Boulders 2,
  Free Island Collection, URP Stylized Water Shader, Colonial Ship, Free General Ambience Sounds.
- Do not stop to wait for missing assets, and do not fake a continent with the same props in another colour.
  Mark it as waiting on Rob and carry on.

## 3. Props Rob made in Tripo
All are in `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\`. Each is a Tripo FBX with a `.fbm` textures
folder (some as folders, some as zips to unzip). None has a rig or animation. Every one comes out of Tripo
1 metre tall with 4096 textures, so each needs: import, textures capped (1024 for scenery, 512 for small
items), scaled to real size, static, and added to the camera keep-out. Place scenery well back from the court,
the run-off and the camera paths. Say plainly if any looks poor up close so Rob can remake it.

| File or folder | What it is | Triangles | Real size | Notes |
|---|---|---|---|---|
| `seagull-fbx\` | standing seagull | 8,812 | about 0.6 m long | a few on the sand in each venue. Ignore `seagull-standing.glb` |
| `thatched-bar-fbx\` | tiki bar: bamboo counter under a thatched roof | 8,520 | about 3 m tall | dress the counter with the drinks below |
| `bve-kiosk-fbx\` | kiosk with a blue awning and a sign | 8,285 | about 3 m tall | sign fix below |
| `surfboard-rack.zip` | about six boards in a timber rack | 8,354 | about 2.2 m tall | |
| `surfboard-upright-orange.zip` | board standing on its tail | 17,948 | about 2 m tall | |
| `surfboard-lying-with-leash.zip` | board on its side with leg rope | 18,688 | about 2 m long | |
| `beach-signpost.zip` | post with direction signs and an umbrella top | 18,924 | about 2.5 m tall | sign fix below |
| `beach-chair.zip` | beach chair | 17,942 | about 0.9 m tall | several around the bar and sideline seating |
| `lifeguard-tower-yellow.zip` | yellow lifeguard tower on stilts | 61,958 | about 4 m tall | one per venue at most. Reduce if you can and report the count |
| `drink-bottle-pink.zip` | pink sports bottle | 8,956 | about 25 cm | reduce to under 1,500. The players' bottle for the drinks break, tinted to team colour |
| `drink-bottle-magenta-with-handle.zip` | bottle with handle and spout | 64,500 | about 25 cm | bar dressing. Reduce to under 2,000 before placing more than one |
| `drink-cup-with-straw-red.zip` | takeaway cup with dome lid and straw | 64,446 | about 18 cm | bar dressing. Reduce to under 2,000 before placing more than one |
| `drink-bottles-three-neon.zip` | three bottles fused as one object | 8,830 | tallest about 25 cm | table dressing only |

- **Drinks on the bar:** make 4 to 6 colour versions of each drink by hue-shifting its texture, and line the tiki
  bar and kiosk counters with a mix. If a drink cannot be reduced, place one and tell Rob it needs re-exporting.
- **Kiosk sign:** the lettering is AI-mashed. Cover it: a flat sign panel just in front of each sign face, sized to
  hide the old lettering, showing the game's own wordmark (`steam/store-assets/bve-library-logo-1280x720.png`,
  or the cleanest "Beach Volleyball Empire" logo in the repo). No other text.
  Proof: a close picture of each sign face and one from match distance.
- **Signpost:** the lettering is fine except the surfboard-shaped sign, which reads "SAND & SURP". Cover that one
  with a panel in the same style reading "SAND & SURF". Leave the other signs alone. Proof: a close picture.
- **Not to be used yet (too heavy as exported; Rob is re-exporting them lighter):** a red pop-up canopy tent
  (1,497,356 triangles), a classic car (989,733), four boats (fishing boat, luxury yacht, speedboat, classic
  wooden speedboat, about 565,000 to 585,000 each) and a red sports car (196,536). They are not in the props folder.
- **Proof for the props:** one picture per venue with a gull in shot, and each prop's size beside a player.

## 4. Drinks break between sets
Add a short drinks break when a set ends, before the next one starts. Both teams walk to their own side, each
player uses the drinks idle that is already built (`pose-strip-Drink.png`) or a stretch, the TV camera takes one
slow shot of each team, then play resumes. About 6 seconds, skippable with the same key as the other moments.
Never during a rally. Hands are empty again before the serve.
Rob's rule for anything held: only when the ball is not in play. No alcohol, cigarettes or real brands in a
player's hand.
Proof: a picture of each team at the break, and the B5 skip check still passing.

## 5. The commentary team: CONFIRMED by Rob, Sat 28 Nov, 10 pm. Build it.
Rob's team, for the Exhibition Game AND the main game (career matches):
- **Kailey and Hukum**, the two resident commentators, as now. Nothing of theirs changes.
- **Nicole Dupont**, the sideline reporter: a French voice speaking English. She speaks only in breaks: the
  walk-on, the end of a set, the drinks break, before a deciding set, and when the match is won.
- **A celebrity guest in the booth, one per match:** **Roxy Calderwood** (action-comedy film star: "The Dog or
  Him?" and "Sabotage 3: We Didn't See It Coming") or **Kai Brennock** (a retired champion from another sport).
  Both are invented; no real person. ElevenLabs stock or designed voices only, never an imitation of anyone.

**The lines** are in `docs/update-1.2/COMMENTARY-TEAM-LINES.md`: 57 new lines with file names, when each is
said, and where Rob's voice samples are. Nothing is recorded yet. Rob records them.

**What to build:**
- The court knows the match's team: residents always; the sideline reporter on or off; the guest (Roxy, Kai or
  none). All from data, so a new guest later is a data change and a folder of clips.
- **Exhibition:** the player picks the guest on the pick screen (Roxy, Kai or no guest) and can switch the
  sideline reporter off.
- **Career matches:** the sideline reporter is on. The guest is Claude's default, for Rob to change: Roxy or
  Kai at random per match, with one switch in Settings, "Guest commentators", to turn them off.
- **When they speak.** A guest line follows the residents' call of the same play, never over it, and not on
  every point: at most one guest line in three points, and never the same line twice in a set. A sideline line
  is introduced by a resident hand-over line when one is recorded. Nothing is ever said during a rally.
- **The commentary tent (9e)** now has people in it: three seated at the desk (two residents and the guest)
  from Citizens Pro, and one more Citizens Pro person standing courtside with a microphone as Nicole. The
  "commentary booth" shot shows the three; add a "sideline reporter" shot for her lines.
- **Until Rob records a line, nothing breaks,** exactly as for B4's 42 lines: a missing clip is skipped in
  silence and the residents carry on. Once a clip is in the folder under its file name, it plays.
- Level every clip to the existing clips' loudness when it is added (Rob's samples differ by about 8 dB).
- Music: as section 9d. Never touch the songs.
- Proof: a harness check that walks every line in the sheet and names the clip it expects; a match log in each
  mode showing who would speak at each moment with clips missing; and the booth and sideline shots.

## 6. Venue features Rob wants in (27 Nov, 13:20)
Rob: "we need commentary, a band and a food stand and maybe a juice bar and I think we're done. Once we can get
all that into the game we'll decide what is a hard asset and what will be a buyable one."
So build each of these as its own venue feature that one line in a data file can switch on or off per venue.
Do not wire any of them to the store yet.

**6a. What is already in the scene and the project. Check these first.**
Rob built a lot of scenery for the original match with his own Tripo models. They are in
`Assets/my assets/Environment/`, and `proof/scene_survey.txt` (14 Sep) shows many placed in the V19 scene:
a food van, a T-shirt shop (also filed as "clothing store"), a scaffolding tower beside the court, a VIP tent,
a signpost, a seaside hotel about 100 m away, a dock, umbrellas with chairs, beach chairs, towels, flags,
surfboards and two kinds of palm tree. Also in the folder but not seen in that survey: `media tower.fbx`,
a luxury hotel, an overwater bungalow, a helicopter, national flags, a lifeguard tower zip and
`stadium+bleachers` (a 58 MB FBX).
- Rob: "if they're any good use them. If the poly is too low or the image looks shit just ask me to regenerate."
- **Report first, with pictures.** For every one of Rob's models: a close picture, a match-distance picture, its
  triangle count, and a plain verdict (use / too rough up close / too heavy). Put the list in the status file
  under "For Rob to regenerate".
- **Things to check from that survey** (it is from September, so confirm against the scene as it is now):
  - The T-shirt shop's box ran from 1.55 m below ground to 1.55 m above, the VIP tent from 2.16 m below, the
    signpost 0.96 m below and the scaffolding tower 0.46 m below. If they are half-buried, sit them on the sand.
  - The two palm models are 50 MB and 53 MB FBX files, each placed 12 times. Report their triangle counts and
    what the 24 palms cost in frame rate. If they are heavy, say so and replace them with lighter palms.
  - The people standing round the venue are low-poly (`casual_Male_G`, `Swimwear_Female_YoungAdult_*` and
    others). They clash with the players the same way the crowd does. Treat them under fix 1b.

**6b. Commentary stand.** Rob thinks he made one for the original game. Find it: the scaffolding tower by the
court and `media tower.fbx` are the candidates. Show Rob both. Whichever is used becomes the commentary
position: a visible booth the TV camera can cut to, with seats for the commentary team from section 5.
No commentator characters until Rob confirms the team.

**6c. Food stand.** Use the existing food van if it passes 6a.

**6d. Juice bar ("maybe").** The tiki bar from section 3, dressed with the drinks, is the juice bar.
Do not build a second bar unless Rob asks.

**6e. Band.** Rob wants a band at the beach event with the game's own soundtrack coming from it:
"pretty fucking cool", and no other volleyball game has it.
- Build now: a small stage placed well back from the court, and make the soundtrack play from the stage's
  position, louder near it, so the roaming camera hears it move. Skip and volume keep working as they do now.
  Never change, trim or fade Rob's songs.
- **Update 27 Nov, 9:30 pm: Rob has now downloaded band assets.** They are in his Asset Store cache
  (downloaded through the coffee game project, NOT imported anywhere): one or more stage packs (one is free),
  **Musical Motions** (UrsaAnimations: playing animations and instrument props, URP; its store picture shows
  double bass, trumpet, drum kit, saxophone and keyboard) and **Female Lounge Singer** (RamsterZ: singing
  animations). He may also buy **Musical Instruments Pack** (NOT_Lonely: electric guitar, bass, drum kit,
  microphone and stand, guitar stack, monitors). Import whichever of these are in the cache, with the same
  version, error and URP checks as section 0.
- Build the band from them: the stage (pick the stage pack that suits a beach event and show Rob the others),
  musicians taken from Citizens Pro in beach-appropriate clothes, each on an instrument that Musical Motions
  has a playing animation for, and a singer at a microphone if a microphone model is there.
- First report exactly what each pack contains: every animation clip and every instrument model. A musician
  is only added where the animation and the instrument match. Do not fake a player with an unrelated
  animation, and do not show an instrument nobody plays. List anything missing for Rob.
- Check both animation packs retarget to the Citizens Pro rig before building on them.
- The band plays (animates) while a song is playing and stands idle between songs and when the music is skipped
  or muted. The band is scenery: well back from the court, in the camera keep-out, and inside the frame-rate rule.
- Proof: a close picture and a match-distance picture of the band, and a short note on how each musician looks
  in motion.

**6f. Crowd stands.** Rob asked whether the stands can be fixed or need a new asset. He has not yet said what is
wrong with them. As surveyed there are two stands, each about 14 m long, 6.4 m deep and 4 m high, both on one
side of the court. Plain bench stands are simple shapes and can be built without buying anything.
Wait for Rob to say what he wants before changing them.

**6g. Wearables and props already owned.** Go through every pack in `Assets` and list what could be worn or
placed: hats, sunglasses, towels, bags, jewellery, drinks, umbrellas. Give the pack, the item, its triangle count
and whether it is a separate object. This feeds the store (D4) and the scenery.

## 7. Ideas raised, NOT decided. Do not build.
- **Store items Rob is collecting:** hats (Hats Collection, Santa Hat Pack, a free cowboy hat on his Asset Store
  list), plus ideas for ball skins, ball trails, celebration emotes from the unused KAWAII animations, and
  seasonal sets. When the store is built, produce a fitting sheet: every hat on a player, front and side.

## 8. Demo 3, for Rob's friend (updated Sat 28 Nov, 8 pm)
Rob wants a demo with everything built so far in it: the band, the venue features, times of day, weather,
the drinks break, crowd banners, the Exhibition Game, and the three items in section 9 below.
**Do section 9 first, then make a new WebGL export, then package demo 3.**
**After demo 3 is packaged and proven, do section 5 (the commentary team), then section 10 (the five venues).**
- Output: `C:\build\vbe-1.2-demo-2026-11-28\`, version `1.2.0-demo3`, the same separate demo app and its own save
  folder as before. Never the real game, never Steam, never the live save.
- **Do NOT install it, uninstall anything, or touch the demo's save folder
  (`AppData\Roaming\Beach Volleyball Empire 1.2 Demo`).** Demo 3 has the same app id as demo 2, so installing it
  would replace the demo Rob is using and the install test moves his save aside. Rob installs demo 3 himself.
  So skip the install test this time and say plainly that it was skipped.
- Proof, in headless Chrome against the built files only: one whole watched career match (the band and booth
  shots, the drinks break, a banner in the crowd) and one Exhibition match started from the pick screen with a
  custom team in one of Rob's new prints and tinted sunglasses. Pictures of each, and the frame rate.
- In that Exhibition match, also prove the fix from this morning that was never checked in the browser: the
  songs play from the band's stage at the band's loudness (not full volume), and no career ceremony opens over it.
- Tests: the suites that cover what section 9 touches first (exhibition, store, played match, presentation),
  then the full harness, capped at 3 runs. It may run overnight.
- Update `DEMO-CHECKLIST.md` for demo 3: how to install it over demo 2, and a short "what is new to show"
  list (Exhibition Game from the title screen, the new prints and sunglasses, the band, V for the TV camera,
  times of day and weather, the drinks break between sets). Keep item 1, the real controller test.

## 9. Six items from Rob after reading your overnight report (Sat 28 Nov, 8 to 9:15 pm)

**9a. Tint the sunglasses.** The pack's sunglasses have clear lenses. Give them dark tinted lenses that still let
the eyes show faintly, as real sunglasses do. In the Exhibition pick screen and the store, the lens tint is a
choice alongside the frame colour: at least black, brown, blue mirror, amber and rose. Proof: a close picture of
a player in each tint, in sun and under the night lights.

**9b. Rob's swimwear prints** (updated 28 Nov, 9 pm: twenty-three swatches, the last of them, and Rob's colour rule).
Rob made the swatches himself. They are in
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\swimwear-prints\` (each 1774 x 887). More may come, so
build this so that a new print is one picture dropped in a folder and one line in a data file, with no code change.

**Rob's rule: a print with three colours or fewer can have its colours changed by the player. A print with
more than three colours is shown exactly as painted, with no colour change.** He kept the designs simple for
this reason. Rob's own colours are each print's default. The pick screen shows a colour picker per colour
(one, two or three) for the changeable prints and none for the fixed ones.

| File | Colours | Colour change |
|---|---|---|
| `hibiscus-white-on-red.png` | 2 | yes |
| `hibiscus-red-on-white.png` | 2 | yes (the same flower with the colours swapped: one mask covers both) |
| `stripes-navy-white.png` | 2 | yes |
| `pinstripe-navy.png` | 2 | yes |
| `polka-dots-red-white.png` | 2 | yes |
| `houndstooth.png` | 2 | yes |
| `zebra.png` | 2 | yes |
| `tiger-flat.png` | 2 | yes |
| `cow.png` | 2 | yes |
| `palm-leaves-green-cream.png` | 2 | yes |
| `gingham-red-white.png` | 3 (red, pink, white; the pink is the two crossing) | yes |
| `camouflage.png` | 4 | no |
| `leopard-fur.png` | full colour | no |
| `tiger-fur.png` | full colour | no |
| `snakeskin.png` | full colour | no |
| `hibiscus-tropical-on-black.png` | full colour | no |
| `ditsy-floral.png` | full colour | no |
| `retro-floral-orange.png` | full colour | no |
| `tie-dye-rainbow.png` | full colour | no |
| `paisley-blue.png`, `paisley-green.png`, `paisley-pink.png`, `paisley-orange.png` | full colour | no: Rob made the four colourways himself. Show it as ONE print, "Paisley", with these four colour choices. These four are 829 x 464 |

- I counted the colours by eye. Count them properly from each picture and tell Rob if any count differs.
- **Rob's art replaces every code-drawn print of the same kind:** leopard, hibiscus, stripes, polka dots, palm
  leaves, camouflage, tie-dye and zebra. Remove the code-drawn versions (no dead code left behind).
- **Seams.** Measured edge to edge, most of these do not wrap. Close to tiling: `leopard-fur`,
  `hibiscus-tropical-on-black`, `camouflage`, `pinstripe-navy`. Clearly not: `cow`, `zebra`, both two-colour
  hibiscus, `palm-leaves`, `gingham`, `houndstooth` top to bottom, `polka-dots` top to bottom, `stripes` top to
  bottom, `snakeskin`, both tigers, `ditsy-floral`, `retro-floral`, `tie-dye`. No visible seam or hard join may
  show on a swimsuit. Fix it your way (mirrored repeat, blending the edges, or for the regular patterns
  cropping to a whole number of repeats) and show it. Do not repaint Rob's art; if a swatch cannot be made to
  work, say so.
- **Tie-dye** is one spiral, not a repeat: place a single spiral on the garment, do not tile it.
- **Scale.** The pattern must read at match distance and not look giant close up: about three or four leopard
  spots, or one hibiscus flower, across a bikini top; ditsy floral small, as on a real fabric. Show Rob the
  scale you chose for each.
- **The colour picker** (for plain swimwear and for every changeable print): offer bright full colours AND
  pastels, not just one muted set. At least twelve brights (red, orange, yellow, lime, green, teal, cyan, blue,
  navy, purple, magenta, hot pink) and twelve pastels (their soft versions), plus white, black and grey. Show
  the palette on the proof sheet.
- Cap the imported size (512 or 1024) so the download does not grow by the swatches' 40 MB.
- Proof: a new sheet like `proof/D6/d6-prints.png` with every print on a swimsuit and a bikini, close and at
  match distance; each changeable print also in a second colourway; and a close-up of a seam area for each.

**9c. The ball at the serve.** In the serve hold the ball rests at her head, so with a sun hat on it looks as if
the ball sits on the hat. You also noted that in Auto the ball floats beside the server's head before each
serve. Put the ball in her hand in the serve hold, in both played and Auto matches, clear of her head and of
any hat. This is where the ball is drawn while she holds it only: do not change the serve's flight, timing or
any match result. Rerun A1 and `--unity-full`, and show the serve hold with and without a sun hat.

**9d. The music: Rob's ruling.** Rob has approved what you built: the songs play from the band's stage and on
through the match. His one condition: the player must be able to turn the music down or off whenever they
choose, from the game's Settings and from the court's own settings during a match, and the choice is
remembered. If that control already exists and does this, prove it and change nothing. Never change, trim or
fade the songs themselves.

**9e. The commentary tent.** Rob does not want to generate a new model for this. Take a second copy of his
yellow lifeguard tower (`lifeguard-tower-yellow`, the light 19,940-triangle copy), recolour it, and use it as
the commentary tent in place of the scaffolding tower (6b). The yellow one stays as the lifeguard tower.
- **Colours: blue, white and orange, to match Rob's new T-shirt shop (9f).** Recolour by changing the
  texture's colours on a copy, not by repainting the model. Show it beside the T-shirt shop and the yellow tower.
- The desk and three seats go in it, and the TV camera's "commentary booth" shot points at it. If three seats
  do not fit, say how many do and show it.
- The scaffolding tower stays on file and in the venue data as an option, switched off.

**9f. Rob's remade props (updated 28 Nov, 9:35 pm).** In
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\` as zips (FBX + textures, 4096 textures, 1 m as modelled).

| Zip | What | Triangles | Use |
|---|---|---|---|
| `vip-tent.zip` | marquee: a pyramid roof on four posts, open sides, white canvas, timber | 61,196 | **use it:** replaces the old VIP tent, which you found too rough up close |
| `ice-cream-cart-light.zip` | three-wheeled ice-cream cart with a canopy, blue and cream stripes | 32,532 | **use it:** replaces the untextured ice-cream cart; place it in the venue as a prop (data flag, like the others) |
| `ice-cream-cart.zip` | the same cart, heavier export | 62,898 | not used: on file only |
| `tshirt-shop.zip` | open timber stall with a pitched roof and shirts on racks, blue, white and orange | 65,576 | **use it:** replaces the old T-shirt shop ("clothing store"), which you found too rough up close. Rob meant to send a 35,000 export; if `tshirt-shop-light.zip` is in the folder when you get here, use that one instead |

- **The cart and the shop:** import into `Assets/my assets/Props 1.2`, cap the textures at 1024, real size.
  Keep the detail close up, as for the tent: the full model near the camera, a lighter `MeshReduce` copy at
  distance. Both textures have small patches of AI lettering (the shirts' labels, a red script on the cart):
  look close, and where lettering is mashed cover it the way you covered the kiosk sign, or say it is fine.
  The old T-shirt shop model stays on file, out of the scene. Proof: each beside a player at real size, close
  and at match distance.

**The VIP tent, two jobs:**
1. **Keep the detail.** Rob could only export it at about 600 or about 35,000 faces and chose detail. Do not
   replace it with one reduced copy. Use the full model when the camera is close and a lighter copy
   (`MeshReduce`, about 20,000) further away, switching by screen size as you did for the palms. Cap the
   textures at 1024. Put it at the old VIP tent's size and place.
2. **Square up the back.** Rob: "the back of the tent looks a bit drooped, square it up so it doesn't look so
   dropped off." Measured from the FBX (model units, Z up, 1 m tall, peak at the centre, 0.721 high):
   - the front (the -Y side) roof ends at Y = -0.40, where its edge is 0.40 high;
   - the back (the +Y side) roof is the same down to Y = +0.40 (0.399 high), but then carries on out to
     Y = +0.50 and falls to about 0.30 high: an extra tenth of the tent's length hanging a tenth of its
     height lower than the front. Along that back edge the corners sit lower again (0.306 against 0.36 mid-edge);
   - the two sides (X = +/-0.45) end about 0.31 to 0.34 high.
   Fix it on a copy of the mesh by moving vertices only (no new geometry, the texture mapping untouched): bring
   the back edge of the roof up and in so the back matches the front, level from corner to corner, and the
   tent reads as square from the side and from behind. Keep the back posts upright under the corrected edge.
   If the canvas stretches or tears visibly, say so and show it rather than hiding it.
   Proof: before and after from the side, from behind and from the TV camera, the two side by side.
   The original zip stays on file untouched.

- The commentary tent's colours (9e) are blue, white and orange, to match the T-shirt shop.
- The media tower is no longer needed (9e). **Rob says not to worry about the over-water bungalow: nothing
  may depend on it.**

## 10. The five venues still to build (Sat 28 Nov, 9 pm) - after demo 3
Rob has downloaded the packs you listed as missing, "plus a few extras that might help, like sand textures".
They are NOT imported into the project: as of 9 pm neither `Assets` folder had them. They are in the Asset
Store cache (`C:\Users\rbonn\AppData\Roaming\Unity\Asset Store-5.x\`), which now holds 36 publishers
(it held 4 on 27 Nov), among them Lylek Games, Nobiax Yughues, Tanuki Digital, Manufactura K4, Nature Library,
Baldinoboy, BitGem, RetroStyle Games, Mixall, Falcon3DStudios and 3D Everything.
- List every pack in the cache that is not in the project yet, check each download is complete, and import
  the ones a venue will use, with section 0's checks (Unity version, errors, URP). Report the rest unused.
- Build north_america, south_america, europe, asia and africa_middle_east to the looks in your own D1 audit
  table, each as its own venue bundle, with sections 2, 3 and 6 applied (one realistic style, the venue
  features by data flag, frame rate measured at every time of day).
- No continent faked with the same props recoloured. If a venue still lacks a piece after the new packs, build
  what you can, list the missing piece for Rob (he will make it in Tripo, he is buying nothing more), and say
  plainly how finished that venue is.
- Asia is built WITHOUT the over-water bungalow (Rob: do not worry about it). Use the downloaded packs for
  its resort lagoon. The VIP tent is Rob's new one (9f).
- Use the sand textures if they improve the court surround and the beach without costing frame rate; show
  before and after.
- Proof per venue: a wide picture, the TV look and one Game view at two times of day, the frame-rate table,
  and the bundle's size. Then one more demo package, `1.2.0-demo4`, to
  `C:\build\vbe-1.2-demo-2026-11-28b\`, under the same no-install rule as section 8.
- The full harness after this section counts toward the same cap of 3 runs.


## 11. Snag list from Rob playing demo 4 (Sun 29 Nov; Rob's rulings at 7 pm). Build this.
Rob played demo 4 and ruled on every item below. His summary: "I dumbed down the poly count and it shows:
the game runs seamlessly but looks haggard. I want the best I can get without losing performance. I don't
want it super fast but looking like shit." Do 11a first: it sets the budget for everything after it.

**11a. Sharpen the graphics: find the headroom and spend it.**
- **Measure the real headroom.** The 57 fps you report is the test browser's ceiling, so it says nothing about
  how much is spare. Measure the GPU and CPU time per frame on the beast in the installed app (not headless),
  at every venue, in the Game view and the TV look, and say how many milliseconds of the 16.7 are used.
- **Then raise quality until the worst case sits at about 12 ms,** leaving a margin, in this order of what the
  eye notices: texture size on everything near the court (the caps are 1024 now: try 2048, and 4096 on the
  players' own props and the tents), the distance at which the lighter copies swap in (later), anti-aliasing,
  texture filtering at glancing angles (anisotropic), shadow resolution on the players, the number of real
  3D people in the crowd, and the full-detail models of Rob's props in place of the reduced ones.
- **Rob will regenerate any asset at a higher poly count if it helps.** Give him a table of every Tripo asset
  in the game: its triangles as sent, as used, and the count you want him to export it at, with a one-line
  reason. Say which would gain nothing from more triangles (their weakness is the texture or the shape).
- A quality setting in Settings (High, Medium, Low) so slower PCs can step down. High is what Rob sees.
- Proof: the same four camera shots before and after, side by side at full size, and the frame-time table.

**11b. A clear zone round the court.** Rob: yes. Nothing stands within 6 m of the court's lines except the
net, posts, umpire's chair, ball racks, sponsor boards, the players' chairs and drinks, and the crowd stands
where they are now. Everything else (tents, stalls, carts, towels, bystanders) is outside it, in all six venues.

**11c. Cameras.** Rob: "ensure that in every camera angle the court is in the middle of the screen. This
doesn't include the roving camera, just the fixed camera positions. Pan out if need be."
- Every fixed view frames the whole court centred in the picture, at 16:9 and at the window sizes in 11j,
  pulling back as far as it needs to.
- **The camera pill** (Rob's request): a small pill on the court screen by the speed buttons: a camera icon,
  a left and a right arrow that step through every view the player may choose, the current view's name, and
  **zoom in and zoom out** on the same pill (Rob: "we have a zoom option, maybe add with the camera icon").
  It wraps round, the view and zoom are remembered, V still works, and it has controller buttons with their
  hints shown. It must not cover the score or the boost buttons.

**11d. The VIP tent: too big and too close.** It was built 9.5 m across and 7.5 m tall with its deck on the
sideline. Make it a real marquee's size: about 5 m across, about 4 m to the peak. Put it at one END of the
venue, 15 m or more from the court's lines, out of the middle of every fixed view. All six venues.
- Rob also sent a **green VIP tent** (`vip-tent-green.zip`, 33,522 triangles) "just in case you can't make
  the white one work". Show Rob both in the venue, the same shot. Use the white one unless it still looks
  wrong at the new size; say which you used and why. The other stays on file.

**11e. The band: Rob could not see it.** Put the band stage at the OPPOSITE end of the venue from the VIP
tent, scaled to suit, set back further than now, and facing the court so the TV look and the Game view both
show it. In front of the stage, **three rows of people standing and watching the band, their backs to the
court**: they are the band's audience, not the volleyball crowd. They sway or clap while a song plays and
stand easy between songs. Citizens Pro people in beach clothes. All six venues.

**11f. The commentary stand.** Rob sent a new model: `commentary-stand.zip` (33,042 triangles): a raised
timber platform with a pitched roof, blue and white stripes, and steps up the side. Use it as the commentary
stand in all six venues, with the desk, the three seated commentators and the "commentary booth" shot. If
three do not fit at the desk, say how many do and show it; do not cram them in.
- **The lifeguard tower is for the lifeguard only** (Rob). Remove the blue recoloured copy from the venues.
  Its files stay on file. The scaffolding tower stays switched off.

**11g. The food van: ON HOLD (Rob, 29 Nov, 7:36 pm: "don't worry about the food van until we get the
counts").** Do not build it this pass. The old food van stays in every venue.
- Rob has made a new van with an awning, but it exported at 4,748,820 triangles (a 163 MB FBX). He will
  export it again once your table in 11a says what count to aim for, so **put the food van in that table**
  with the count you want.
- For when it comes: the roof of the van is to be painted cream, and the blue and white stripes belong on the
  awning only.

**11h. The ice-cream cart.** Remove the palm tree so the cart stands alone (Rob). Check every prop in all
six venues: nothing may pass through anything else.

**11i. The signs.** Rob: "fix the signs so they are seamless and don't look like obvious patches." That is
the kiosk's grey board and the cart's yellow card. Each cover becomes part of the object: its own colours,
its own material and lighting, set flush into the fascia with a frame, the lettering in a style that suits
it. From any camera it must read as the object's own sign. The signpost's "SAND & SURF" cover too.

**11j. The court screen's labels.** Fix the cut-off label (Rob). In his screenshot the label top left reads
"ou: Annika Bauer" for "You: Annika Bauer". Nothing on the court screen may be cut off at any window size:
check at 1280 x 720, 1920 x 1080 and 2560 x 1440, and at Rob's own window (his screenshot is 2276 x 1424).

**11k. Sunsets.** Rob: "fix sunsets, too hard on the eyes." The whole scene goes a deep red-brown. Sunset
should be warm and low with the court lines still near white and skin and swimwear colours still readable.
Before and after at every venue.

**11l. Bystanders' clothes.** Remove the business suits or replace them with surf wear (Rob). Beach clothes
only in every venue. The seated commentators may wear smart casual.

**11m. More new models from Rob, 29 Nov** (all in `1.2 props`, FBX + 4096 textures, 1 m as modelled).
Rob's rule for all of them: **"if the new assets look better, replace; if not, file away for later
retrieval."** Claude named these from their shapes and textures without Rob saying what each is: if a name
is wrong, go by the model.

| Zip | What it appears to be | Triangles | Replaces, if better |
|---|---|---|---|
| `commentary-stand.zip` | the commentary stand (11f) | 33,042 | the recoloured lifeguard tower: Rob's order, not a comparison |
| `vip-tent-green.zip` | a green marquee with a logo | 33,522 | the white VIP tent, only as 11d says |
| `umpire-chair-with-umbrella.zip` | a tall umpire's chair with a ladder, under a sun umbrella, blue and white | 34,078 | the scene's umpire's chair |
| `thatched-food-stall.zip` | a stall with a thatched roof and a counter with food on it | 58,184 | nothing: a new stall (a venue feature, by data flag) unless it beats the juice bar or kiosk |
| `beach-towel-palm-and-ball.zip` | **a beach towel (Rob, 29 Nov: "#4 is a towel, not a sign")**, blue and orange with a palm tree and a ball | 34,934 | the towels on the sand. `sign-panel-palm-and-ball.zip` in the same folder is the same file under Claude's wrong name: delete that copy |
| `beach-towel-green-white-red.zip` | a flat striped beach towel | 60,686 | the towels on the sand |

For each: a picture of the new one beside the one it would replace, at real size beside a player; your
verdict; Rob's rule applied. Nothing is deleted either way.

**11n. Scale check of every prop, against a 1.75 m player.** Rob says some assets are out of scale. One
sheet: every prop and building in the venue kit beside a player, with its height and width in metres and
what the real thing measures. Fix the wrong ones, say which you changed, and Rob rules on the rest.

**11o. The mascots: Sunny and Bump** (Rob, 29 Nov, 7:30 pm). In `1.2 props`:

| Zip | Who | Triangles |
|---|---|---|
| `mascot-sunny.zip` | **Sunny**: a character with a sun for a head (rays all round), shorts, in a T-pose, yellow and blue | 62,770 |
| `mascot-bump.zip` | **Bump**: a character with a volleyball for a head, sunglasses, in a T-pose, blue, white and yellow | 61,668 |

- Both FBX files carry a skeleton and skinning (bone nodes and a skin deformer are in the files) and at least
  one animation take. Check whether each rig converts to Humanoid. If it does, give them life from the
  animations already owned: an idle, a wave, a clap and a cheer when a point is won, a little dance while the
  band plays. If a rig does not convert, say so and stand them in a relaxed pose, never the T-pose.
- Size: a person in a mascot suit, about 2 m tall. Keep full detail when a camera is close.
- Where: outside the clear zone (11b), on the crowd's side of the court, one near each end, where the TV
  look and the Game view catch them. They walk on with the players and react with the crowd.
- Each is a venue feature by data flag, in all six venues. Rob may send more mascots: adding one is a data
  line and a folder.
- Proof: each beside a player, close and at match distance, and a short clip or picture sequence of each
  animation.

**Proof for the whole list:** before and after pictures per item from the same camera, the frame-time table
from 11a after everything is in, and then demo 5: `1.2.0-demo5` to `C:\build\vbe-1.2-demo-2026-11-29\`.
**Build it AND install it** (Rob, 29 Nov, 7:47 pm: "get Claude to also build and install"; he is working on
assets, not playing). Section 8's no-install rule is lifted for demo 5. Before installing, copy the demo's
save folder (`AppData\Roaming\Beach Volleyball Empire 1.2 Demo`) aside; run the full install test; then put
Rob's demo save back exactly as it was and prove it is unchanged. Never the live save. Full harness capped
at 3 runs.
- **The harness fix you asked Rob about** (`ai club economy`: the suite's club runs out of players): Rob has
  not ruled. Do not change it. Report it again if it fails.

## 12. The look: Rob's order to stop patching and rebuild the scene (Sun 29 Nov, 7:47 pm)
Rob, in his words: "When I said I wanted to rebuild it, I mean totally rebuild so it seems seamless and
meant to be. This meant rebuilding the whole scene completely different if need be. We are still working to
the same layout as the present Unity game: same court size, tents and assets in the same position. Make it
look 1000% better. If that means changing the shape or configuration of assets, so be it. If it's more
visually appealing to have the stands at either end, I'm not fussed. I want ours to look more visually
appealing and have more playability than Volleyball Unbound. Don't be held to any constraints. Build what
you think, or at least show me what you think would look best." His aim is a game good enough to be put up
for Steam's awards.

**You are released from the old scene's layout.** The positions of the stands, tents and props inherited
from the V19 scene are no longer a constraint. Section 11's fixes still stand, but where 11 says where to put
something in the old layout (11d, 11e, 11f, 11m, 11o), put it where 12b says in the concept venue.

**What does NOT change:** the court is a real 16 x 8 m court and the played engine, its timings and the win
rates are untouched (they are measured in real metres; a different court would undo Part A). The live save,
Steam and main stay off limits. Rob's music is never altered.

**12a. Why it looks haggard now (Claude's reading of your own status file; correct it if a line is wrong).**
It is not mainly the triangle counts.
- Nothing in the venue casts a shadow: only the players and the ball do (your decision 40). Tents, stands,
  stalls and bystanders sit on the sand with no contact shadow, so they read as pasted on.
- The status file records no post-processing at all: no anti-aliasing, no ambient occlusion, no tone mapping,
  no colour grading, no bloom.
- The sand is one flat colour over a huge empty plane, and the sea shows its grid.
- The props are in three or four different art styles, and the Tripo textures carry baked blotchy shading.
- The cameras sit far back, so the players are small on screen and their detail is thrown away.
**Do, inside the frame budget 11a measures:** soft shadows from everything near the court (real-time for the
near props and stands, cheap blob or baked contact shadows further out); ambient occlusion; anti-aliasing;
tone mapping and a colour grade for each time of day; sand with real surface detail, footprints near the
court and darker damp sand at the waterline; shore foam; a sky that matches the sun. Then the camera: bring
the fixed views closer and lower with a longer lens so a player fills far more of the picture.

**12b. Rebuild every venue as a "Centre Court" arena.** Rob saw the plan on 29 Nov and said: "I like your
setout better already" and "let's let Claude Code rebuild everything." Build the island venue first and
prove it; then rebuild the other five the same way, each with its own landmark, sea colour and ground.
The old layouts stay in git and on file so they can be brought back; they are no longer in the game.
- **An arena, not a beach with things scattered on it.** Raked stands, 8 to 10 rows, close in on three sides:
  both long sides and one end. Their front rows start at the edge of the 6 m clear zone. From every fixed
  camera the background is then crowd, sky and a slice of sea, never empty sand.
- **The fourth end is open to the sea.** That is the signature view, and where each venue's landmark shows
  (the pier, the sugarloaf, the ship, the islets).
- A ring of sponsor boards at the edge of the clear zone all the way round. Flags along the top of the
  stands. A big screen at one corner of the open end showing the score.
- **The band stage at the other corner of the open end,** angled to the court, its three rows of audience in
  front of it, without blocking the sea view.
- **The VIP marquee on a raised deck in the middle of the closed end stand,** at 11d's size.
- **The commentary stand** on top of the main side stand at the halfway line, where a real broadcast booth
  sits. Nicole stands at the edge of the clear zone below it.
- The umpire's chair, the players' benches under umbrellas with their drinks, and the ball racks inside the
  clear zone, as now.
- **A fan village behind the main stand:** the T-shirt shop, food van, ice-cream cart, juice bar, kiosk and
  food stall in a row with towels and sunbathers between them and the mascots at its entrance. It is seen
  in the walk-on and by the roving camera, and it no longer clutters the court.
- The crowd: real 3D people in the first three rows on every side, the cards behind.
- One style: where a prop's style fights the rest, leave it out of the concept and list it.
- **Proof:** for the island, the same exhibition match in the old layout and the new, side by side from
  every fixed view at all four times of day, at full size. For each of the other five, every fixed view at
  two times of day. The frame-time table for all six. All six in demo 5.
- **Do not stop after the island.** Carry on through all six. If the island's arena fails its own proof
  (frame time, or it plainly looks worse than the old venue in the side-by-side), stop there and tell Rob why.

**12c. What Rob should buy or make.** Rob, 29 Nov, 7:49 pm: "If you need bought assets to improve then I will
buy them. I just want a game people go 'yeah damn, that looks good' and is fun to play." He had said he was
buying nothing more; that no longer holds where it lifts the look.
- Build the concept from what he owns first. Then give him a short shopping list: each asset or pack that
  would lift the look most, what it replaces, why what he owns falls short, its price, its Unity version and
  whether it draws in URP and in a WebGL build. Rank it by how much it shows on screen.
- Likely candidates to assess, not to assume: a stadium or grandstand kit in a realistic style, a sand and
  beach material set with footprints, a water and shoreline shader that runs in WebGL, a sky set, and a
  spectator pack with more seated animations.
- Buy nothing yourself and assume nothing is coming. Mark clearly what the concept would gain from each.

**12d. The asset report, at the end** (Rob: "can he make a list at the end and let me know what assets are
good and what fail, what poly count I can push it to and what needs replacing"). One table, every asset in
the game that is seen in a match: Rob's Tripo models, his older models, and each bought pack's pieces.

| Column | What goes in it |
|---|---|
| Asset | its name and a small picture |
| Verdict | **good** (fits the look as it is), **fix** (usable after a named fix), or **fail** (replace it) |
| Why | one line: the shape, the texture, the style, or the lettering |
| Triangles | as sent, and as used near and far |
| Push it to | the triangle count Rob should export it at next time, from 11a's measured budget, or "no gain" |
| Texture | its size now, and whether a sharper one would show |
| Replace with | for a fail: remake in Tripo (say what to ask for), or a bought asset from 12c's list |

Sort it worst first, so Rob works down it. Say plainly how much of the frame budget is left once everything
is in, in triangles and in milliseconds.

**12e. "AAA+ graphics if possible": say honestly how far this engine route goes.** The court is a Unity WebGL
build running inside the Electron app. Report, with your reasons, what that route cannot do that a native
Windows Unity build could (lighting and shadow quality, post-processing, memory, texture sizes, frame
pacing), how close to the ceiling 12a gets, and what it would take to run the court as a native Unity
window inside the game: the work, the risks, and what it would do to the download and to Steam. A report
only. Do not start it.


## 13. Polish list from Rob playing demo 5 (Mon 30 Nov, 9:40 am)
Rob: "I'm super happy with the court so far. Well done to the both of you, it looks good. Just a few
polishes and check controls and I think we're ready to move to online play." He also reports **no lag at
all** on the beast. Items marked (Claude) are what Claude saw in Rob's nine screenshots; Rob has not ruled
on those.

**First: push the Unity repo.** Its `update-1.2` is ahead of origin (local `745e1fe0`, origin `5ba7f1c3`,
unchanged since Sunday 10:21 pm). The arenas exist only on this PC. Push, and say why it was not pushed.

**13a. The court screen.**
- **Remove the controls box at the bottom left** (the big "MANUAL CONTROLS" panel drawn over the court). The
  Settings panel now lists every control, so it is not needed. H and D-pad down open Settings at Controls.
- **Round the corners** of the main score box (the bar with both teams and the points), the tag above it
  ("ATTACK ERROR"), the commentary line's box, and the big score banner at the top. Then **every square-edged
  box on every screen of the game**, not just the court: one corner radius throughout, the one the Settings
  panel already uses. List each box you changed, by screen.
  - Rob, 30 Nov, 11:05 am, with a screenshot of the end of a match: "square boxes need rounding". On that
    screen: the result panel ("... WIN", the set scores), the **Continue** button, the **Controls** button
    bottom left, and the label strip top left ("MANUAL · View / Share: Auto").
- **Move the camera pill to the bottom left corner, on the same line as the boost buttons.** Its hint line
  stays with it.
- **The boosts: Rob's ruling, 30 Nov, 10:37 am.** "Let's lose boost on Manual, leave only for Auto, and
  measure boost. There needs to be a noticeable difference or there is no point having them. But I like that
  it gives you 'a little' control in the AI-played matches."
  - Remove the two boost buttons, and their keys, from Manual. Keep them in Auto.
  - Measure what an attack boost and a defence boost each change in an Auto match: what the code changes,
    for how long, and what it does to the chance of winning the next point and the match, over enough matches
    to be sure (as A6 was measured).
  - **If the difference is not noticeable, do not retune it yourself:** the win rates are off limits. Give Rob
    the numbers and two or three proposed strengths, each with what it would do to a point and to a match,
    and let him pick. Rob wants "a little" control: enough to see and feel, not enough to decide a match.
  - Whatever the strength, the player must be able to SEE it work: a clear cue on the court and in the
    commentary line when a boost is used and when it helps win the point.
- (Claude) The top score banner covers the arena's own big screen and the weather box overlaps it (Rob's
  first and third screenshots). The score now shows three times: the banner, the bar at the bottom and the
  arena screen. Show Rob one picture with the top banner at half its height; change nothing until he rules.

**13b. Nothing may block a fixed view.** In "Side-on at the net" a flag on its pole fills a third of the
picture (Rob's third screenshot). Move, lower or remove whatever blocks any fixed view, in all six venues,
and check every fixed view at every venue.
- (Claude) In the same shot the crowd in the foreground is blurred picture cards a few metres from the
  camera. Any crowd within about 8 m of a camera must be the 3D people, or the camera sits above them.

**13c. The maroon umbrella.** There is a dark red umbrella right of centre that seems to float and is only
seen from one angle (Rob's fourth screenshot shows it between the band and the east stand). Find what it
belongs to. Stand it on the ground with its pole and base, or take it out. All six venues.

**13d. Remove the two white wire ball baskets at the top of the court** (the square cages of grey balls by
the net posts). The ball racks by the umpire's chair stay.

**13e. The band.** It feels detached from the court.
- Move the stage a little to the left as the TV look sees it, and a little closer to the court. Not much.
- **Twice as many people watching the band** (42, from 21), inside the frame budget: the still copy beyond
  30 m as now.
- **The director cuts to the band at the end of each set and at the end of the match:** a few seconds of the
  live band playing, then back.

**13f. The ball's speed and the players' movement in Auto.** Rob has only watched Auto so far: "the ball
flight is quick and player movement is jinky." **Investigate before changing anything**: the engine's timing
and the win rates are still off limits.
- Measure, in the installed demo, an Auto match's ball flight times and the players' run speeds, and set them
  beside A1's real-world numbers and beside demo 4's. Check the court is playing at real time (not at a
  faster time scale since 11a's web build changes), and check whether the players' animation or position is
  updated at less than the frame rate, snaps between positions, or slides.
- If something changed by accident since demo 4, fix that and show before and after. If the numbers are
  right and it only looks quick from the higher, wider views, say so and show Rob a clip from a lower view.
- Either way give Rob the numbers. Do not retune.

**13g. People in the umpire's chair and the VIP tent.** One umpire seated in the chair, in an official's
polo and shorts, watching the play. Six to eight guests in the VIP marquee, seated and standing, smart
casual. Citizens Pro people. All six venues.

**13h. (Claude) The scene is still too dark and brown.** In all nine of Rob's screenshots the sand is a
dark red-brown and the players are nearly silhouettes in the close-ups (the weather box says "Sunny, 28 C").
11k was meant to fix this. Find which time of day and light Rob's career match was using, and why the
installed demo looks darker than your own proof pictures of the same venue. Show his shot and yours side by
side, then fix it so skin, swimwear and the white lines read cleanly at every time of day, with a soft fill
light on the players in close-ups.

**The background** (the trees and shrubs, the blank sand, the beach and the sea) is section 14 and follows
this list.

**Proof:** before and after per item from the same camera in the installed app, the frame-time table after
it all, then demo 6 (`1.2.0-demo6`, `C:\build\vbe-1.2-demo-2026-11-30\`), built and installed with Rob's
demo save guarded as for demo 5. Full harness capped at 3 runs.

## 14. Rebuild the background of every venue (Rob's go-ahead, Mon 30 Nov, 10:37 am). After sections 13 and 15.
Rob: "There is a lot of blank sand. Can we move the trees and shrubs closer? Even in the desert the event
would be held near trees; in more jungly parts of the world, duplicate trees and fill the area. It feels
disjointed. You're still working to the original island's size and shape: rebuild completely different. I'm
super happy with the court so far but it feels out of place with the background. I can't see the beach. It
is beach volleyball."

**The court and the arena stay exactly as they are** (section 12b, with 13's polish). Everything outside
the stands is rebuilt from nothing in all six venues. The old grounds stay in git; none stays in the game.

**14a. The rules for every venue.**
- **The arena stands on a beach.** Its open end faces the sea, with the waterline 45 to 60 m beyond that
  baseline: dry sand, then the damp band, then foam and moving water. From every view that looks toward
  the open end, the sea fills the top of the picture.
- **Where the player can choose, the default view looks toward the sea.** If "behind your baseline" faces
  the closed end for one side, say so and show Rob both.
- **No empty sand.** In every direction the view ends in sea, trees or buildings within about 80 m of the
  court. The test: in each fixed view and in the TV look, bare ground outside the arena fills less than a
  tenth of the picture.
- **A thick belt of trees and shrubs hard up behind the three stands**, starting within 5 m of their backs,
  20 to 40 m deep, in each venue's own planting. Duplicate freely: 12d found triangles are not the limit.
  Use Rob's palms and the lighter copies; do not merge them into one mesh (11a: that took the island's
  download from 81 MB to 1.48 GB).
- **The fan village sits inside the tree belt** behind the main stand, on a boardwalk or a path, in dappled
  shade, not on open sand.
- **Beach life between the open end and the water:** towels, umbrellas, deck chairs, the lifeguard tower at
  the waterline, surfboards in a rack, seagulls. People there only as still, posed figures (12d: animated
  people are the budget).
- **A skyline behind the trees** that says where in the world this is, 80 to 200 m out, and each venue's
  landmark placed where the open end shows it.
- **Ground that changes:** dry sand, damp sand, the boardwalk, a path, grass or scrub under the trees. No
  single texture running to the horizon.

**14b. Each venue's character.** Rename the island venue's look: there is no round island any more.

| Venue | The beach | Trees and planting | Skyline and landmark |
|---|---|---|---|
| Oceania (was the island) | a lagoon beach, turquoise shallows, a reef line offshore | coconut palms, thick tropical shrubs | a low resort hotel in the palms; small islands on the horizon |
| North America | a wide city beach with a boardwalk | tall thin palms in rows, beach grass | the pier out over the water; beach houses and low buildings behind the boardwalk |
| South America | a curved bay | broad palms, dense green | apartment towers behind the promenade; the sugarloaf across the bay |
| Europe | a Mediterranean cove | pines and shrubs on rocky ground, some palms on the promenade | villas up a hillside; the sailing ship at anchor |
| Asia | a jungle-backed bay, green water | thick jungle to the sand's edge: palms, broad leaves, layered | limestone islets offshore; a temple-style roofline in the trees if Rob owns one |
| Africa and the Middle East | a desert shore | a date-palm grove, an oasis, hard up to the arena; dunes behind it | a white resort beyond the palms; dunes to the horizon |

Build each from what Rob owns and the packs already imported or in the Asset Store cache (36 publishers).
Where a venue lacks a piece, build the rest and list the piece for Rob with the Tripo wording to ask for,
always ending "clean flat colours, no baked lighting" (12d's finding), and the triangle count to export at.
The desert resort's white blocks failed in 12d: do not use them near the camera.

**14c. The sea.** Make the most of what the web build allows: colour by depth (pale at the shore, deep
further out), a moving surface, foam at the waterline on every venue (the old island had none), and the
sun's glitter at midday and sunset. If a bought shader from 12c's list (ranks 7 and 8) would lift it
further, say which and by how much: Rob has said he will buy what clearly helps. Do not wait on a purchase.

**14d. The budget.** The frame time stays inside demo 5's: every venue, time and look at or under 13.5 ms
median and 16.7 ms at the 95th percentile on the beast, measured the same way. Report each venue's download
size beside its size now (the six total 979 MB). If a venue must grow, say by how much and why before
shipping it in a demo.

**14e. Order and proof.** Oceania first: the same match from every fixed view and the TV look, old ground
beside new, at midday and sunset, and one high wide picture of the whole venue. It must plainly look better
and pass 14a's tests and 14d's budget; if it does not, stop and tell Rob. Then the other five, each with
the same set of pictures and its own wide picture. Then demo 7 (`1.2.0-demo7`,
`C:\build\vbe-1.2-demo-2026-11-30b\`), built and installed with Rob's demo save guarded. Update the asset
report for anything added. Full harness capped at 3 runs.


**14f. Free packs Rob collected for this job (Mon 30 Nov, 12:45 pm).** Rob's words: "the sand looks weird
at the moment". He added the packs below to his Unity account today (all free; his account now lists 141
items, so there are more than these). He has been asked to download them only, so look in the Asset Store
cache (`AppData\Roaming\Unity\Asset Store-5.x`) and import only what you use. Names are as his account
page shows them; some are cut short there.

- **Ground and sand:** Outdoor Ground Textures (A Dog's Life Software); World Materials Free (Avionx);
  Nature Materials vol.2 (Mosaicoo Studio); Stylized Grass Texture (LowlyPoly); Grass Flowers Pack Free
  (Objective Environment); Yughues Free Nature Materials, Rock Materials, Cobble Materials, Pavement
  Materials, Concrete Materials, Wooden Floor Materials, Bark Materials, Architectural Materials, Manmade
  Materials, Metal Materials, Fabric Materials, Fur Materials, Precious Metals, Grids & Nets, Normal maps.
- **Terrain blending:** MicroSplat (Jason Booth).
- **Sea:** Simple Water Shader URP (IgniteCoders); WebGpu interactive water (AbstractOcclusion).
- **Sky:** ColorSkies (Pulsar Bytes); Skybox Series Free (Avionx).
- **Plants and rocks:** Yughues Free Bushes; Free Rocks (Triplebrick); Lemon Trees (Numena); Japanese
  Garden Pack (Waldemarst).
- **Buildings and dressing:** Urban Architect Standard (Ricky's Software); Parking Garage - Complete
  (255 Pixel Studios); Wood Set Pieces (Eternal Echoes); Old Rowboat (Gabro Media); Plastic Trash Bins
  (Spacezeta); Guitar And Amp (Sakari Games); Mini Cargo Truck (Macrobian Games); Ice Cream Car Low_Poly
  (Sidra Max).
- **Probably no use here, leave unless you see a need:** Earth Rendering Free, Rain Maker, Industrial
  Storage Tanks, Fork Loader Lowpoly, Gardening Tools Pack, STC7 and STC8 shaders, MS Advanced Camera
  Controller, UMotion Community, Mocapless.

What to do with them:

1. **The sand first, on every venue.** The court and beach sand reads as one texture with a repeating
   footprint pattern. Fix it with these: no visible repeat from any fixed view or the TV look, dry sand up
   the beach, darker damp sand at the waterline, grain that shows close up. The court stays 16 x 8 m and
   its lines stay sharp. Show old sand beside new from the same views.
2. Use the ground, timber, paving, concrete and rock materials for 14a and 14b: boardwalk, promenade,
   paths, ground under the trees, the cove's rock, and the plain stands that 12d called first to replace.
3. Check every pack before relying on it and report a table: pack, does it work in URP on the web build,
   is it seamless, used or not, and why. Several are old and built for the Built-in pipeline, so expect to
   convert materials. Confirm for yourself: whether MicroSplat's free core works in URP without a paid
   module (do not ask Rob to buy one without the numbers), whether the WebGpu water runs in our WebGL
   build at all, and whether Skybox Series Free is space skies rather than beach skies.
4. Nothing here changes the rules: frame time inside 14d, download size reported, and anything that looks
   worse than what it replaces is filed, not used.
5. Still not covered, as far as Rob's screenshots show: date palms, a white desert resort, villas, pines.
   Keep those on the list for Rob as 14b says.


**14g. More free packs, and the buildings (Rob, Mon 30 Nov, 1:04 pm).** Rob: "i think i found pine trees,
but villas and resorts are big money". He will not buy buildings for the background.

- Added to his account since 14f: Realistic Pine Tree Pack (Hipernt); Foliage Pack Free (Jake Sullivan);
  Essential Nature Pack (Polyeler); Big Poplar Tree FREE (Objective Environment); 3D Stylized Palm Trees
  (Sara Bellio); Fabric Material Pack (Sillet 3D Art). Check them the same way as 14f item 3. The pines
  are for the Mediterranean cove.
- He has been pointed at three more free packs and may add them: Modular House Pack 1, Palm Tree Pack
  Free, Yughues Free Palm Trees. Use them if they are in the cache; do not wait for them.
- **Villas, apartment towers and the desert resort are background pieces, 60 m or more from the court.**
  Do not ask Rob to buy any. Build them from what is free: Urban Architect Standard, Modular House Pack 1
  if present, and plain block shapes dressed with the Yughues architecture, concrete and pavement
  materials: white or cream walls, terracotta or flat roofs, balconies, rows of windows, awnings. Judge
  them only from the match views and the high wide picture, never close up. If a building still looks
  wrong from those views, list it for Rob with the Tripo wording and the triangle count, as 14b says.
- Date palms: use the closest palm Rob owns for the oasis and say plainly in the report whether it reads
  as a date palm. If not, it goes on Rob's Tripo list.


**14h. Free CGTrader models, for testing only (Rob, Mon 30 Nov, 1:56 pm).** Rob downloaded some free
models from CGTrader and asked for them to be tested for use in the Unity game. They are filed at
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\cgtrader-assets\`. Read `NOTES.md` in that
folder first: it has each model's triangle count and what came with it. More may be added there.

- Test each one in Unity and add it to the pack table from 14f item 3: does it import, does it look right
  in URP on the web build, used or not, and why.
- Motel (62,281 triangles, no textures): a candidate background building. It needs materials.
- Fishing boat (330,440 triangles): too heavy as it is. Use it offshore only if you can cut it to a
  sensible count for a distant boat without wrecking it; otherwise file it.
- Resort (SketchUp .skp, no FBX in the download): test whether this Unity version imports it. The 14
  photos beside it show the scene. If it imports, it may give villas, bungalows and a pool for 14g.
- LA beach (.blend): Unity needs Blender on the beast to import it. Do not install Blender without
  asking Rob.
- Added at 2:01 and 2:07 pm (Rob has now finished collecting):
  - Two modern houses (28,376 and 49,146 triangles, textures included): the villa candidates for 14g.
  - Hotels (23,401 triangles) and two curved hotel blocks (98,282 triangles): candidates for the resort
    hotel and the bay's towers. Neither came with its textures; use Rob's free materials.
  - A tall building (129,122 triangles): tower candidate. Its textures are named after textures.com, which
    normally does not allow passing them on: use Rob's free materials instead and do not ship those files.
  - A hotel plants set (3,290,892 triangles in total, built for still renders). It includes a Canary
    Island date palm, the one tree 14g has no source for, plus royal palm, areca palms, bird of paradise,
    ferns and grasses. Use the date palm and any others only if you can cut each to a count the 14d budget
    can carry across a whole grove; say what count you reached and show it beside the palms Rob owns.
- `flat-plan-not-3d`: every point is at one height, so it is an outline, not a model. Probably no use.
- **Coconut palm: do not ship it.** The texture paths inside the file point to SpeedTree's paid tree
  library, so the uploader may have had no right to give it away. It is also 223,564 triangles for one
  tree. Leave it filed until Rob decides.
- Nothing from this folder goes into a demo unless it passes 14d's budget and looks better than what it
  replaces from the match views.


**14i. The pier sits too high (Rob, Mon 30 Nov, 2:11 pm).** Rob, playing demo 5: "a new jetty or pier, it
sits too high above the sand". The pier is kept in the rebuild (North America, 14b), so fix it there: its
landward end meets the boardwalk or the sand at walking height with no gap under it, its legs go into the
sand and the water with none floating, and its deck is a believable height above the sea. The same rule
goes for every structure in every venue (jetties, decks, stairs, stalls, towers, buildings): nothing
hovers, nothing is sunk, everything meets the ground. Check each venue from the high wide picture and
from a low view along the sand, and show the pier before and after.


## 15. Manual play: Rob's first session on a real pad (Mon 30 Nov, 11 am). Do this after demo 6 and BEFORE section 14.
Rob played Manual on demo 5 with a controller. Music and commentary are fine. Dig and set respond. He has
not judged the spike yet "because the set-up is chaotic". His findings, in his words where quoted:

**15a. The two circles.** "There are two circles around your players, a white and a yellow. That's
confusing." Say in the status file what each one means now. Then make it readable at a glance: one ring
under the player you control, a different shape (not another ring) for where the ball will land, and a
small mark on your partner only when the next touch is hers. A short legend in Settings under Controls.

**15b. The receiver does not move.** "When white circle received she didn't move, so was open to a short
soft shot. No way to counter." Find out what happened: was she the controlled player waiting for Rob's
stick, or the partner standing still? Then fix it under 15d's assists so a short ball can be reached.

- **Seen again, 11:21 am, with more detail:** "Once again they served, I received and dug the ball. The
  player on the left with the white circle was frozen in place." So after Rob's own dig, the other player
  of his pair (the one in the white circle) did not move to the ball to set it. Reproduce exactly that: the
  opponents serve, the human digs, and log what the partner is told to do and why she stays put. Whether
  control was meant to pass to her (waiting for Rob's stick) or she was meant to act by herself, she must
  never stand frozen while the ball is in play on her side: with Positioning on (15d) she goes to the ball
  herself; with it off, the screen must make it unmistakable that she is now Rob's to move.

**15c. The first pass goes nowhere useful.** "Dig doesn't seem powerful enough. When returning serve, the
first dig only puts the ball close to the digger, not the setter." A well-timed dig must send the ball to
the setter's spot near the net, as a real pass does. Poor timing sends it short or off line, as A3's
grades already decide. Show where the ball lands for each timing grade, before and after.

**15d. Assists, as in motorcycle games (Rob's request).** "Can we add AI assistance like you find in
motorcycle games, and as you get better and your timing gets better you can wind it off: things like
positioning."
- **Separate aids, each On or Off, with three presets on top: Full, Some, Off.** A new player starts on
  Full. The presets and the aids live in Settings under Controls, changeable during a match.

| Aid | What it does when On |
|---|---|
| Positioning | the player you control runs to where the ball will come down by herself; you can still steer her |
| Player switching | control passes to whichever of your pair should play the next ball |
| Pass aim | a dig goes to your setter, a set goes to the hitting spot; Off, your stick aims it |
| Spike run-up | she makes the approach and the jump herself; you choose the moment and the direction of the hit |
| Timing window | wider, so a slightly early or late press still makes a good contact |
| Serve | the power bar stops itself in the good zone unless you stop it first |

- **With every aid on, a newcomer can rally by pressing one button at roughly the right time.** With every
  aid off it is the Manual of today, with 15c's pass fixed.
- **Skill must still pay.** With aids off, a perfectly timed touch should do a little more than the
  assisted one (a faster pass, a harder spike). Propose how much, with numbers. **Do not set it yourself:**
  it moves the player's win rate, and the win rates are Rob's. Measure the played-match win rate at each
  preset on Easy, Medium and Hard (as A6 was measured) and put the table in front of him.
- The Auto/Manual switch, the engine's timings and the match length do not change.
- Proof: a played match at each preset in the installed app with a pad's inputs, the landing spots for
  15c, and the win-rate table. Then it goes into the next demo.

**15e. The guests and the sideline reporter.** Rob is "still waiting to hear from the guest speaker". They
are silent because none of the 57 team lines is recorded yet (section 5). His request: "at the start of the
match, introduce our celebrity guest speaker and our sideline commentator." The lines for that are already
in the sheet (`A_guest_roxy_1`, `A_guest_kai_1`, `A_tosideline_2`, the guests' `C_intro_*` and `D_intro_*`,
Nicole's `S_walkon_*`). Make the walk-on always run in this order once the clips exist: Kailey welcomes
the guest, the guest answers, Kailey hands to Nicole, Nicole speaks. Until a clip exists, show that line's
words in the commentary box with the speaker's name, so Rob can see the team is there. Change nothing else.

**15f. "The result could not be sent."** Rob's Manual match on the installed demo 5 ended with the result
panel saying: **"The result could not be sent; the game will finish this match from the last score."**
(30 Nov, about 11:05 am, a career match, Berlin Sand Queens 0-2 Barcelona Playa Elites, sets 1-11 and 1-11,
Manual.) Find out why from the demo's own logs for that match (its save folder; read only, do not change
Rob's save). Say whether the played result was lost and what the game recorded in its place. Check first
whether your own work on this PC at that time stopped or blocked the demo's local server or its port
(4174); if it did, say so plainly and make sure nothing you run can do that to an installed game. If it was
a fault in the game, fix it and prove a Manual match's result reaches the dashboard and the ledger.

**15g. Rob lost both sets 1-11 in Manual.** That is the measure of how hard Manual is without aids for a
first-time player. Use it as the starting point for 15d: with the Full preset, a first-time player should
be able to win points and have real rallies on Easy.


**15h. The ball does not meet the hands.** Rob, 30 Nov, 11:11 am, with a close-up from the TV camera:
"There are gaps between ball and hands, especially at service, noticeable close up." **His picture is a
player about to serve** (Rob: "she's about to serve"): she is bent forward with her forearms together, as
if to dig, and the ball hangs about a ball's width in front of her hands, touching nothing. So two faults
show in it: the ball is not in her hand, and the pose before a serve is a dig stance, not a server holding
the ball. Before a serve she stands upright behind the baseline with the ball held in one hand (or
bounced), then tosses it. He also says the spike looks good: a jump with a visible overhead swing.
- At every contact the drawn ball must touch the part of the body that plays it: the forearms for a dig,
  the fingertips of both hands for a set, the open palm for a spike and a serve, and the holding hand
  while she waits to serve (9c put the ball in her hand; Rob still sees a gap at service, so check 9c in
  the installed demo, in both Auto and Manual).
- Do it by bringing the arms and hands to the ball at the moment of contact (reach the hands to the ball's
  position), not by moving the ball. **The ball's flight, the contact times and the results do not change.**
- Check it where it shows: the TV camera's close-ups and the replays, for each kind of touch, from two
  angles, for players of the shortest and tallest heights in the game.
- Proof: a close-up still at the contact frame for each kind of touch, before and after.

**15i. The face buttons must never move the camera.** Rob, 30 Nov, 11:14 am: "What's fucking me up is the
buttons on the controller, A X Y B, are changing the camera angle when not playing the point. Can we change
that to a different button, a bumper or a trigger?"
- **How it happens, in Rob's words (11:17 am):** "When I play a point, win or loss, I press one of the
  buttons in anticipation and it changes the camera angle as they serve the next point, disorientating me
  and hampering me winning."
- **So the rule for the serve:** every point in Manual starts from the view Rob chose, and it is on screen
  and still before the server begins her motion, with at least a second to read it. No button press, cutaway
  or replay may leave him in a different view when the ball is served. If a cutaway is still playing when
  the serve is due, the cutaway ends early; the serve never starts under it.
- Find out what A, X, Y and B do between points now (stepping the view, skipping the cutaway so the picture
  jumps, or something else) and say so in the status file.
- **In Manual, A, X, Y and B (Cross, Square, Triangle, Circle) do nothing but play the ball,** at any moment
  of the match: in a rally, between points, during replays, close-ups and the walk-on. A player hammering a
  button to be ready for the next ball must never change what he sees.
- **Camera on the triggers:** the right trigger (RT / R2) steps to the next view, the left trigger
  (LT / L2) to the previous one. The D-pad's left and right may stay as a second way. L3 keeps switching
  between TV and Game. Skipping what plays between points stays on R3 only.
- Check nothing else is doubled up: list every pad button and what it does in a rally and between points,
  in Manual and in Auto, in one table, and fix any button that does two unrelated things.
- Update the Controls list in Settings and the camera pill's hint line to match.
- Proof: a played match in the installed app with a pad's inputs: A, X, Y and B pressed repeatedly between
  points with the view logged as unchanged; the triggers stepping the views.

**15j. The start of a match.** Rob, 30 Nov, 11:27 am: "Before the match starts, I thought they walk on to
court. They are just starting on court with no sand, so it loads later, it populates properly." So the
players are shown standing on the court before the venue's ground has arrived, the venue fills in
afterwards, and Rob saw no walk-on. **This is a loading-order fault, not a background fault: do not leave
it for section 14 to cure.**
- Nothing of the match is shown until the venue is completely loaded: its ground, arena, crowd and sky.
  Until then show a proper loading screen (the venue's name, the two teams, a progress bar), not a
  half-built court.
- Then the walk-on plays: the players walk out to the court, with the team's introductions (section 5's
  order, 15e). Find out why Rob saw none: was it skipped by a button press (15i), switched off, or never
  played in a career match? It can be skipped only with R3 or Enter.
- Time it in the installed app on the beast and on a cold start (the first match after opening the game):
  how long from pressing Play to the venue being complete, and what the player sees in that time.
- Proof: a recording or a picture every half second from pressing Play to the first serve, cold and warm,
  showing no frame with players and no ground.


## 16. Standing rule: tests run in a small window, not full screen (Rob, Mon 30 Nov, 1:22 and 1:23 pm)

Rob: "can you stop claude code from launching full screen tests, its popping up and covering all my work"
and then "i dont care that hes testing but can he do it in a minimise box instead of full screen".
He works on the beast all day while you build. Testing in the daytime is fine. From now on, every section:

- Every test, capture and measurement window (the game, the demo, the harness, anything Unity launches)
  opens as a small window in a corner of the screen, about a quarter of the screen or less. Never full
  screen, never maximised, and it must not jump in front of Rob's windows or take his keyboard or mouse.
- Small, not minimised to the taskbar: a truly minimised browser window stops drawing, so the test would
  prove nothing. If a small window in a corner changes a result, say which and why.
- Proof pictures can be captured from the small window only if they come out at the same size and quality
  as before. If they do not, treat them like the next item.
- Frame-time measurements are the exception. They are judged at 2560 x 1440 full screen, and a small
  window draws far fewer pixels, so its numbers would flatter the game. Save those up and run them in one
  batch overnight. Do not skip or shorten them; hold the demo's sign-off on speed until that batch has
  run and say so in the status file. If you need the full screen in the daytime, ask Rob and wait.
- This changes how tests are shown, not what is tested. The budgets, the proof pictures and the cap of 3
  full harness runs all stand.


## 17. USB backup of the Unity project (Rob, Mon 30 Nov, 3:12 pm)

The Unity repo cannot be pushed: GitHub's free large-file storage (10 GB a month, shared by both repos)
is used up, and Rob has chosen not to pay for more for now. His words: "it might be better to use usb for
the moment". He will plug a USB drive into the beast. When he tells you it is in:

1. Find the USB drive and report its letter, name and free space. If it is not obviously the USB drive
   (removable, just plugged in), stop and ask Rob which drive to use. Never write to an internal drive
   for this, and never delete or overwrite anything already on the USB.
2. At a clean point (everything committed in the Unity repo, no build or import running), copy
   `C:\Users\rbonn\Game_Dev\VolleyBall Empire\volleyball` to a new folder on the USB named
   `volleyball-unity-backup-YYYY-MM-DD-HHMM`. Include the `.git` folder (with its `lfs` folder) so the
   whole history and every large file is in the copy. Leave out what Unity rebuilds by itself:
   `Library`, `Temp`, `Logs`, `obj`, `Build`, `Builds`, `UserSettings`.
3. If the drive is too small, do not copy part of it. Tell Rob the size needed.
4. Verify the copy before calling it done: the HEAD commit hash read from the copy matches the working
   repo, `git fsck` and `git lfs fsck` pass on the copy, and the file count and total size match the
   source for the folders copied. Report the folder, size, commit hash and the checks.
5. Repeat at the end of each demo (6, 6b, 7) as a new dated folder while the USB is plugged in, keeping
   the two most recent folders and telling Rob before removing an older one.
6. Still try `git push` for the Unity repo once after 1 December, when the monthly allowance resets, and
   report whether it went through. Do not change any GitHub billing setting.

This does not change the order of work or pause the build.


## 18. Standing rule: no full harness while the court is being built (Rob, Mon 30 Nov, 3:20 pm)

Rob: "why is it always doing the 30 year harness run. i thought we were going to rebuild as an exhibition,
fine tune, then when happy put into the main game, then do all the testing and fine tuning. its time
consuming... how much does it change". He is right, and the earlier lines in this file that end a section
with "full harness capped at 3 runs" caused it. **This section replaces every one of those lines.**

- The full harness (all 100 suites, the 30-season runs included) is **not** run after a section or before
  a demo while the work is on the court, the venues, the look, the controls or the demo app. Its last two
  full runs gave the same answer (143 of 144, the same one check), and this work does not touch the
  career engine.
- If a full run is in progress when you read this, let it finish and record it. It is the last one until
  the point below.
- For each section, run only what the change can break: the court proofs, and the quick suites for the
  code you touched (match, exhibition, court screen, settings, demo save). Name them in the status file
  with their time. This should take minutes.
- If a change does touch code the career relies on (the match engine, the result hand-back, the save or
  the database), run the suites that cover that code, not all 100, and say which.
- The full harness comes back once, at the point Rob set from the start: when he is happy with the court
  in Exhibition and it goes into the main game. Then it runs overnight, capped at 3 runs as before.
- A demo's sign-off no longer waits on the full harness. It waits on the section's own proofs and, for
  speed, on section 16's overnight frame-time batch.


## 19. BUILD FIRST. Rob's order of work from here (Mon 30 Nov, 3:24 pm). This overrides the order and the proof lists in every section above.

Rob: "it just feels like i only do a hours work each day. i want to rebuild unity scene, do store
integration next then build online multiplayer then and only then when everything is built do i want to
start testing and polishing, lets just build the fucking thing first".

He set the same rule on 14 Oct for Update 1 (no builds or test runs between items, one build and test at
the end). The brief drifted from it by asking for proof sets, measurements and harness runs after every
section. From now on:

**The order.**

1. **Now:** commit what is already done (section 13, the 15a, 15f and 15i fixes), install demo 6 as it
   is, and move on. Do not wait for the frame-time batch or a harness run to install it.
2. **The scene (section 14, including 14f to 14i).** All six venues. This is the next job and the main
   job. Demo 7 at the end of it.
3. **The Store.** It is already built: D4, 28 Nov, wallet and page done and shipped closed behind one
   switch. So this stage is short. Open the Store in the demo app only (the switch stays closed in
   anything headed for Steam) so Rob can see and use it; check it against his 23 Nov rulings in
   `UNITY-REBUILD-BRIEF.md` (accessories off the models and sold for in-game cash, hat colours, crowd
   banners with 10 slogans and a custom one, the prints) and build whatever is missing or was added to
   the game since (the 23 swatches, tinted lenses, the new hats). List what you added in two or three
   lines. It gets its own demo (demo 8) after Rob has played demo 7.
4. **Online play** (`ONLINE-SCAFFOLD.md`). Two people playing each other is Manual play, so section 15's
   faults are built here, first, because online cannot work without them: the frozen partner (15b), the
   dig that does not reach the setter (15c), the result that could not be sent (15f), the face buttons
   moving the camera (15i), the match starting before the venue has loaded (15j), and the assists (15d)
   as a feature. Then the network, the lobby, the tournaments and the chat.

   **Rob's ruling on the network (3:28 pm): Steam, and no ongoing cost.** "id be using steam, enquire on
   pricing before build, if its a ongoing cost we might drop the online play and just create a mini
   tournament in exhibition instead."
   - Build online play on Steam's own services only, player to player: Steam's lobbies for finding each
     other and for the chat, Steam's relay for the match traffic, Steam's leaderboards if a ladder is
     wanted. No rented server, no paid relay, no outside account, no monthly bill of any kind.
   - Claude (the checker) looked this up on 30 Nov: Valve's Steamworks pages describe lobbies that live
     on Steam's servers and work like a chat room, and a relay network open to Steam partners through
     the Steamworks SDK; other developers' write-ups call these free for games on Steam. Confirm it
     yourself from the Steamworks partner documentation before writing any network code, and give Rob
     one short page: what is free, what is not, and anything that would cost money later (for example at
     high player numbers). **If any part needs an ongoing payment, stop and tell Rob before building it.**
   - Design the tournaments so they need no server: a live knockout among the players in a lobby, with
     the host's PC running the bracket. A tournament that runs over days with players coming and going
     needs somewhere online to keep the bracket; if that cannot be done on Steam's free services, do not
     build it, and say so on the page.
   - Online play will only work for people who own the game on Steam, and the first two-house test will
     need a private test branch and a key for Rob's friend. That touches the "no Steam uploads" rule, so
     ask Rob at that point; do not upload anything without his yes.
   - **The fallback if online is dropped:** a mini tournament inside Exhibition on one PC (up to four
     people, the AI filling the other seats, a knockout bracket). Do not build it unless Rob says so.
5. **Only then: testing and polishing.** Everything in the list below waits for this stage.

**What "build" means until stage 5.** Build the thing, make sure it runs, and move on:

- It compiles, the game starts, and one match plays from start to finish in the part you changed. That
  is the whole check. Minutes, not hours.
- One picture per item so Rob can see it exists. Not every venue from every view at every time of day.
- Commit and push the game repo as you go. Write two or three lines per item in the status file, not a
  report.
- If something you built does not work, fix it then: a broken build is not "polish". If something works
  but could be better, write one line in a list called `POLISH-LATER.md` in this folder and keep going.

**What waits for stage 5** (do none of these before then, whatever an earlier section says):

- the full harness and every 30-season run (section 18);
- the frame-time tables and the overnight measurement batches, with one exception below;
- before-and-after proof sets across every venue and view;
- win-rate tables, boost-strength measurements, assist tuning and skill-bonus numbers;
- the asset report rewrite, the pack table beyond one line per pack (used or not), download-size tables;
- rounding, spacing, wording and other finish on screens, unless the screen is being built anyway.

**The one measurement that stays.** While building the scene, take one frame-time reading per venue in
the overnight batch (section 16) and compare it with 14d's budget. A background that is too heavy has to
be rebuilt, so that is cheaper to learn now than at the end. One reading per venue, nothing more.

**Rules that do not change:** hands off the live save, Steam, `main` and the win rates; never alter
Rob's songs; tests in a small window (section 16); the USB backup (section 17); never say something is
done unless you ran it.

**Demos, and Rob's own testing (Rob, 3:25 pm: "i am willing to test between rebuilding scene and shop and
then testing after shop integration but no full runs").** One installed demo at the end of each stage,
built overnight, Rob's demo save guarded: demo 7 when the scene is done, demo 8 when the Store is open,
then the online build. Rob plays each one himself and sends his findings; that is the test between
stages. What he finds that is broken gets fixed before the next stage starts; what is finish goes in
`POLISH-LATER.md`. No full harness runs at any of these points. No demos in between unless Rob asks.


## 20. Before demo 7: the backgrounds' gaps, then the controls (Rob, Mon 30 Nov, 5:02 pm)

Rob, on your order question: "hold tonights build until controls are built properly with ai assistance.
Fix those before I play again or I'll just get shitty and feel nothing has been done. But lets look at
backgrounds first."

**This changes one thing in section 19:** all of section 15 (15a to 15j, the assists included) is built
now and goes into demo 7. It does not wait for the online stage. Demo 7 is not built tonight unless both
parts below are finished; build it the night they are. Everything else in section 19 stands (build
first, no full harness, small test windows, the Store after demo 7, then online).

**20a. The backgrounds first.** Claude (the checker) looked at the six `proof/14/*-view1-wide.jpg`
pictures. The sea, the waterline, the umbrellas and the tree belt are in and the blotchy sand is gone:
that is the step forward Rob asked for. These are gaps against 14b, not polish, so they are fixed now:

1. **From the match view the six venues look almost the same.** Same sand, same sea, same umbrellas; only
   one far object differs (the ship, the rocks, two islands). North America and Africa and the Middle
   East cannot be told apart. 14b gave each venue its own shore, trees and far view. Each venue must be
   recognisable from fixed view 1 and from the TV look without reading its name.
2. **The buildings cannot be seen from where the match is watched.** No villas, towers, resort, pier or
   boardwalk appears in any view 1. Put each venue's landmark where the open end and the gaps beside the
   stands show it: the pier running out into the sea in North America, the towers along the bay and the
   sugarloaf across it in South America, the villas up the headland in Europe, a resort roofline in the
   palms in Oceania, the white resort and dunes in Africa and the Middle East, the jungle and a temple
   roofline in Asia.
3. **South America's towers** show in the wide picture as grey faceted lumps. Find out why (missing
   material, wrong mesh, a broken import) and fix or replace them.
4. **Europe's headlands** are bare brown mounds with nothing on them. They need rock, scrub and pines,
   and the villas.
5. **Africa and the Middle East does not read as a desert shore.** It is the same palm beach as the
   others. It needs dunes behind, the oasis grove close in, drier ground, and the resort.
6. **Edges that show from above:** the tree belt stands on a dark rectangle of ground with straight
   sides (worst in Europe), the lagoon's colour ends in a straight line, and South America has a flat
   yellow strip on the horizon. The roving camera and replays look from above, so break these up: ragged
   planting, a ground that blends out, a shoreline with a curve.
7. **The clouds** read as flat white discs from above. Lift or soften them so the roving camera does not
   show them that way.

8. **A dark band across the stands, half way up (Rob, 5:09 pm).** "theres also a dark shadow on our
   stadiums half way up. I dont care if its a cloud moving overhead but if its not it needs fixing."
   It is not a cloud. Claude checked: the upper rows of every stand are darker than the lower rows, with
   a straight line between them, in every venue and every view, and it is in the old pictures from
   before section 14 too (`proof/14/oceania-old/old-midday-view3.jpg`), so the new palms did not cause
   it. Find the cause (the far rows' still copies being lit or coloured differently from the near rows,
   a shadow cut-off, or the stand's own shading) and fix it so a stand reads as one crowd from top to
   bottom. A real shadow that moves or has a soft, natural edge is fine.
9. **Rob's props cannot be seen from the fixed views (Rob, 5:09 and 5:10 pm).** "take some images from
   other camera angles to see if we can see any of the other assets... otherwise we can move either
   food van or tshirt shop in the gap between big screen and band." Claude looked at views 2 to 6 and
   the TV look in all six venues: only the band stage, a thatched stall, the tower behind the main
   stand and the commentary desk show. The T-shirt shop, ice-cream cart, kiosk, tiki bar, mascots,
   surfboards, towels and the rest are hidden behind the stands and trees. Do as Rob says: stand the
   T-shirt shop in the gap between the big screen and the band (the food van is still on hold; use the
   thatched food stall or the ice-cream cart if a second piece fits), and bring more of his props to
   where the open end and the corners beside the stands show them. Nothing may block the court, the
   sea or the big screen from any fixed view (13b's rule).
10. **The VIP deck** shows in views 3 and 6 as a plain brown box with steps. It needs to read as a VIP
    area: the VIP tent or a shade, railings, tables and its guests.
11. **Views 2 to 6 are the same picture in every venue:** stands with palm trunks behind. Whatever makes
    each venue its own (item 1) must show from these views too, above and beside the stands: the cove's
    pines and headland, the bay's towers, the desert's dunes, the jungle.

12. **Umbrella colours per venue (Rob, 5:11 pm).** "change the colour on the umbrellas when youre at a
    different beach, you only used red and blue, we want each event to look different enough." Give
    each venue its own set of beach-umbrella colours and patterns, and carry that set through the
    venue's towels, sun loungers, flags and bunting so the whole beach reads as that event: for example
    turquoise and coral for the lagoon, red, white and blue stripes for the city beach, green and yellow
    for the bay, white and navy for the cove, orange and jade for the jungle bay, sand, white and
    terracotta for the desert shore. These are examples; pick sets that look good against each sea and
    sky. The umpire's umbrella keeps its own colours (13c). No real brands or logos.

13. **The trees are all one height (Rob, 5:15 pm).** "all the trees are the same height, surely there
    were some different sized trees in all my packs, it looks weird." Mix them: several species and
    sizes per venue from the packs Rob owns, with each tree's height, lean and turn varied (some young
    and low, some tall above the stands), in clumps with gaps, not an even grid. No two neighbours the
    same.
14. **The big screen looks 2D in a 3D world (Rob, 5:15 pm).** "can we put colour changing neon lights
    around big screen." Give it depth: a proper cabinet and frame, legs or a truss it stands on, and a
    strip of colour-changing neon light round its edge that cycles slowly (and glows at sunset and
    night). The neon must not flash hard or pull the eye off the ball in play.
15. **The open end, laid out by Rob (5:15 pm).** "across the end where the sea is, have from left to
    right: big screen, tshirt shop, stage, food van, and crowd all through that area, the crowd in front
    of the band and people walking to van and shop." Build the open end in that order, left to right as
    fixed view 1 sees it. People throughout: the band's listeners in front of the stage (13e), and
    people walking to and from the shop and the van, queuing, carrying food and bags. This replaces
    item 9's "T-shirt shop in the gap".
    - The food van: Rob sent a new one at 5:30 pm (item 16). Use it here.
    - Rob (5:21 pm): "i think we'll be right with walling off sea, i think you'll still be able to see
      it ok." So build his row as he set it out and do not stop to ask. Keep gaps between the four
      pieces so the waterline shows between them, and include fixed view 1 and the TV look of the
      finished row in the proof so Rob can judge it.
    - The walkers count against the skinned-vertex budget (section 12): use the cheap far copies where
      they are far from the camera.

16. **Two new models from Rob, and the VIP end (5:30 pm).** "new van at about 65000 poly and new vip tent
    to put on top of brown box. Also paint brown box white and put beach volleyball logo on the front.
    Id like to fit the juice store in but i think were shit out of luck." Both are filed in
    `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\`; Claude measured them:
    - `food-van-57k.zip`: the new food van, 56,672 triangles, one 4096 texture set. It has a serving
      hatch with an awning and a sign on the roof. **This ends the hold on the food van (11g):** use it
      at the open end in item 15's row in place of the thatched stall. Check Rob's earlier ruling against
      it (cream roof, blue and white stripes on the awning only) and say if the model differs.
    - `vip-tent-for-deck-60k.zip`: a new VIP tent, 59,968 triangles, one 4096 texture set. A peaked tent
      on its own deck with a potted palm at each front corner and steps at the front. **It stands on top
      of the brown box** in the end stand, sized to the box, with the VIP guests (13g) under it.
    - **The brown box is painted white, with the Beach Volleyball Empire logo on its front face.** Use
      the game's own logo art, sharp and centred, not a stretched texture.
    - The bare grey steps behind the box need seats and people, or planting, so the VIP tent does not
      sit in an empty patch of concrete.
    - This replaces item 10. Rob's earlier VIP tents (`vip-tent.zip`, `vip-tent-green.zip`) stay on file.
    - **The juice bar** (6d: the tiki bar dressed with the drinks) is hidden behind the main stand. Rob
      would like it in view and thinks there is no room. Try two places and show him one picture of
      each: at the open end beyond the food van, and in a corner beside the stands at the VIP end. If
      neither works without crowding the row or blocking a view, leave it where it is and say so.

Proof for 20a: for each venue, fixed view 1, the TV look and the high wide picture, old (today's) beside
new. Three pictures a venue, no more. Then the one overnight frame-time reading per venue.

**20b. Then the controls: all of section 15.** As written there. Rob's test is simple: when he picks up
the pad again his partner moves, the dig reaches the setter, the buttons never move the camera, the match
does not start before the venue has loaded, and the assists are there with the Full, Some and Off
presets. The win-rate tables and tuning numbers still wait for stage 5; the assists themselves do not.

**The manager "hert" in the demo folder:** Rob (5:09 pm) says it might have been him typing a random
profile. Treat it as his. Do not delete it.


## 21. Rob's two answers after demo 7 (Tue 1 Dec, 10:04 am)

Rob: "replace the backup on the usb. dont worry about hert, it can be deleted."

**21a. The USB backup: one copy, replaced each time.** This changes section 17 item 5 (which said keep
two). The drive only has room for one.

1. Make sure everything in the Unity repo is committed and no build or import is running.
2. Delete only your own earlier folder, `D:\volleyball-unity-backup-2026-11-30-1647`. Nothing else on
   the drive is touched.
3. Copy the project to a new dated folder and verify it exactly as section 17 item 4 says (HEAD hash,
   `git fsck`, `git lfs fsck`, file count and size).
4. Between steps 2 and 3 the USB holds no backup, so do them back to back with nothing else in between,
   and do not start other work until the new copy has passed its checks. If the copy or a check fails,
   stop and tell Rob at once.
5. Do the demo 7 copy now, then the same after each later demo.

**21b. "hert" can go.** Delete the kept copy of the manager "hert" (the folder you set aside at
`C:\build\vbe-1.2-demo-2026-11-30\test-saves\first-run`). Delete that and nothing else: Rob's demo
save ("ret"), the live save and every other folder stay exactly as they are. Say in the status file
what was removed.


## 22. Rob's play-test of demo 7 (Tue 1 Dec, 10:48 and 11:17 am). Fix these before the Store.

Rob played demo 7 in Exhibition, Manual, with the assists on, at the lagoon (Oceania). He lost 1-11,
8-11. His verdict on the controls: "assists are working great, players moving to where the ball is, dig
set and spike work fine... as you can see the aids are working because i was more competitive, almost
winning." The big screen "looks good". The food van "looks good". Holding Y fills the spike meter with
the run-up assist on, and the hit is visibly harder.

His screenshot of the end-of-match screen (view "Behind your baseline") is what the items below refer to.

**22a. Faults (fix first).**

1. **The band on the crowd is still there.** Rob: "still got shadow band on the crowd." In his
   screenshot the upper rows of every stand are a different crowd from the lower rows: flatter, brighter,
   more saturated shirts above a clear line, the real people below. Lifting the cards' light (20a item 8)
   moved it from too dark to too bright; it did not make the two match. Make the far rows and the near
   rows read as one crowd: the same mix of clothes, the same colour and contrast, the same light, and no
   straight line where one becomes the other (stagger the change row by row or blend it). Show a stand
   from view 1 and view 3 at full size, before and after.
2. **The spike is not reliable.** Rob: "70% of the time she will jump high with the overhand arm movement
   to spike, 30% its a tiny jump and her arm doesnt move, need to tighten up animations to make more
   reliable." Find what decides which one plays (the timing of his press against the clip, the run-up
   assist's jump, a state that is skipped when the ball arrives early or late, the charge time) and make
   every spike the full jump with the arm swing, timed so her hand meets the ball. A soft tap is still a
   softer hit, but it is still a jump and a swing. Count it: 50 spikes in a played match, how many are
   the full move, before and after. The same goes for any other touch that sometimes plays no animation.
3. **Something large blocks the bottom of "Behind your baseline"** (Claude, from Rob's screenshot). A
   wide beige roof and a big pink flag fill the bottom centre of the picture, over the near baseline:
   it looks like the new VIP tent's roof and a flag on it, standing in front of the camera. 13b's rule
   stands: nothing blocks a fixed view. Lower or move the camera's start, or lower the tent and move the
   flags, and check all six fixed views and the TV look at both ends in every venue.

**22b. The open end, as Rob wants it now.**

4. **Remove the long jetty** (the timber walkway running out to the overwater bungalows at the lagoon).
5. **The overwater resort has no colour.** Rob: "does the floating resort have colour in it." It shows as
   a grey-brown mass. Give it colour and life: warm thatch, timber decks, white trim, coloured awnings or
   doors, lit windows at sunset and night. (POLISH-LATER already notes that four copies read as one
   mass: space them or vary them so they read as separate bungalows.)
6. **Square the stage up:** its front parallel with the baseline. Do not move it to do this.
7. **Double the people in front of the stage** (42 becomes 84 or so). They are posed still, as now, so
   they do not add to the skinned-vertex cost.
8. **A banner on the top rigging of the stage.** Rob: "can we make a banner to put on the top rigging of
   stage." Use the game's own art (the Beach Volleyball Empire logo and "LIVE" or the tour's name), wide
   and readable from view 1. No real band names or brands. Rob can change the wording.
9. **Shuffle the row to the left.** Rob: "shuffle juice bar a little bit closer to the screen, square up
   the stage and move the same distance to the left that the juice bar does, then we can move food van
   over more to left and make it more visible." (The stall beside the big screen is the T-shirt shop; Rob
   called it the juice bar. The move is the same either way: the stall next to the screen.) So: that
   stall a little closer to the screen; the stage the same distance to the left; then the food van
   further left until all of it shows clear of the right-hand stand from view 1 and the TV look.
10. **The lifeguard tower** moves to where the surfboard rack is now. **The surfboard rack** moves so it
    is still on the beach but behind the stage.

Items 6 to 10 apply to every venue, since the open-end row is the same in all six; items 4 and 5 are the
lagoon's. Proof: view 1 and the TV look of the open end in each venue, old beside new. Then one new
installed demo (`1.2.0-demo7b`) so Rob can play it; build it overnight if it is not ready by evening.

**22c. Still open from Claude's check of demo 7 (do with 22a):**

- **The ball at the serve is not in her hand.** In `proof/20b/15h-serve-hold.jpg` the ball floats beside
  her left hip while her hand rests on her thigh. The status file calls this fixed; it is not. Her hand
  must be under or round the ball, held in front of her, as a server holds it.
- **Speed.** Every venue reads 17.2 to 17.5 ms a frame at 2560 x 1440, against 14d's 13.5 ms, and the TV
  look in a small window dropped 128 frames in a minute (demo 6: 14). Rob has not complained of lag, so
  this is not a stop, but do not let 22b make it worse: take the one reading per venue again after 22b
  and say what the biggest costs are, so Rob can choose what to trade if it has to come down.


**22d. Rob's second look, from the other end (11:58 am).** He played again at sunset and sent three
screenshots: the walk-on from "Behind your baseline", the VIP end during play, and a close-up of the
courtside.

**Faults (do these with 22a):**

11. **The set does not work well.** Rob: "set doesnt seem to work well, ai partner is not setting or
    controls are not going over to her." After his dig, either control is not passing to his setter or,
    when it does not pass, she is not setting the ball herself. Play it through with each assist preset
    (Full, Some, Off) and with Player switching on and off: after every dig the ball must be set, by him
    if control passes and by her if it does not, and the screen must make plain which of the two it is.
    Count it: 50 digs in a played match, how many were followed by a set, before and after. This is the
    same family as 15b (the partner who froze); check that fix did not move the problem from the dig to
    the set.
12. **There is a delay on the dig button.** Rob: "there is delay when pressing the dig button." Measure
    the time from his press to the first frame her arms move, and to the contact, for the dig, the set
    and the spike. Find where the wait is (the input being read late, the animation's wind-up, the
    touch waiting for its timing window, the hand-reach step added in 15h, the slower frames in demo 7)
    and take it out: she must start moving on the frame after the press. Report the three times before
    and after.
13. **The shadows do not agree with each other.** Rob: "still issues with shadowing. On the left there is
    shadow band on lower. If the whole court has a shadow cast over it then the whole lhs stand should
    be in shadow, correct. Plus shadow on vip tent and on umpires umbrella is weird." In his sunset
    screenshot the lower rows of the left stand are in dark shadow and the rows above them are bright,
    with a hard line between. This is the same seam as item 1 seen the other way: the real people take
    the scene's shadows and the far rows' picture cards do not. One rule for everything: if the sun is
    low and the court is in shade, the whole stand on that side is in shade, top to bottom, cards and
    people alike, and the VIP tent, the umpire's umbrella and the players are shaded the same way with
    soft, believable edges. Check midday, sunset and night in one venue, then the rest. Show the left
    stand, the VIP tent and the umpire's chair at sunset, before and after.

**Changes:**

14. **Move the "MANUAL" pill.** Rob: "can we put the pill that says manual on the opposite side of
    commentary box to camera controls? On the same line as camera controls, just on the rhs of
    commentary box." So the bottom line reads, left to right: the camera controls, the commentary box,
    the Manual pill (MANUAL, you: the player's name, Tab: Auto, H: controls). It leaves the upper left,
    where it sits over the picture now. Same height and rounded corners as the camera pill; it must not
    cover the commentary box at any window size.
15. **The woman standing on the sand by the boards.** Rob: "why is that woman there? Replace her with a
    mascot." (A woman in a blue dress and boots, standing courtside in front of the sponsor boards, in
    his third screenshot.) Say in the status file who she was meant to be. Take her off the sand and
    stand one of the mascots (Sunny or Bump) there, outside the clear zone. If she was meant to be Nicole
    the sideline reporter, tell Rob so; do not put her anywhere else without his word.
16. **The juice bar in the corner (Rob, 12:00 pm).** "whats that in the corner? the juice bar? if so
    square up the building and move it back, that way we'll see more of the building." It is the juice
    bar (its sign shows), wedged at an angle in the corner between the side stand and the VIP end, with
    the stand's crowd and the palms covering most of it. Turn it square to the court, facing in, and
    move it back from the corner until its whole front, roof and sign show from view 2 and from the
    view looking at the VIP end; clear any palm fronds hanging over it. Proof: that view, old beside new.
17. **The flags (Rob, 12:03 pm).** "flags are dull, make them brighter colours. Can we make them move?
    Then it would show if its windy." The flags on the VIP tent and along the stands are pale grey, pink
    and teal. Give them bright, clean colours (each venue's own set from 20a item 12 is a good source),
    and make them fly: they ripple and stream with the match's wind, the same wind the weather box shows
    (still and hanging in a calm, lively at 8 km/h, straining in a strong wind), all pointing the same
    way. Do it the cheap way (a wave in the flag's shader or a few bones), not a cloth simulation, so it
    costs almost nothing per frame. Bunting and the banners on the stands can take the same wind.
18. **The ice-cream bike (Rob, 12:03 pm).** "move ice cream bike under big screen, you cant see it where
    it is." It sits behind the screen's truss now. Rob (12:05 pm, with a screenshot): "you can see there
    is room in front of the big screen for ice cream." Stand it on the open sand in front of the big
    screen, between the truss and the courtside boards, where view 1 and the TV look see it, with someone serving or a small queue. It must not hide the screen's score.
19. **The umpire's umbrella in "Side-on at the net"** (Claude, from Rob's screenshot). From that view the
    umbrella and chair stand in the middle of the picture and cover the net and the centre of the court.
    13b's rule: nothing blocks a fixed view. Raise or shift that view's camera so the play at the net is
    clear over the umbrella, and bring the whole big screen into the picture or leave it out; it is cut
    in half at the right edge now.
20. **The second mascot (Rob, 12:11 pm).** "put the other mascot in this corner." The corner is the one in
    his screenshot `09-corner-for-second-mascot.png`: on the far side from the umpire, where the side
    stand's boards meet the next run of boards and there is a gap between the two stands. Whichever
    mascot is not used for item 15 stands there, outside the clear zone, doing what the mascots do.

**22e. The boosts do not make a noticeable difference (Rob, 12:11 pm). His ruling.**

Rob: "attack and defense buttons dont really make a difference. Ive seen it twice, both times my team won
3-2, so its not really working. How about to make it noticeable: if when attack is pressed they win at
least 80% of points in the allotted time, and defense would be the opponents score 20% of the allotted
time."

This is Rob's number, so it is built as he says (the win rates are his to set, and he has set this one):

- **Attack boost:** while it is running, Rob's pair wins at least 80% of the points played.
- **Defence boost:** while it is running, the opponents win no more than 20% of the points played.
- This replaces 13a's "6 points in 100 for the next 3 points". Boosts stay Auto only (13a).
- What is seen must match: under Attack the serves and spikes are plainly faster and land; under Defence
  the pair covers more ground and blocks more. Keep the visible cue from 13a so the player knows a boost
  is running and when it ends.

Build it as above, and with it give Rob four facts in a short note (minutes of work, no harness; do not
wait for his answer before building):

1. How long a boost runs now (the "allotted time": how many points or seconds) and how long it rests.
2. How many points a match has on average, so how much of a match can be played under a boost if the
   player presses each one as soon as it is ready.
3. Whether the AI's teams use boosts too. If they do, say what happens when both sides boost at once.
4. A small table: the player's chance of winning a match between equal teams on Easy, Medium and Hard,
   with no boosts and with both boosts pressed whenever ready, at Rob's 80% and 20%. Work it out from
   the engine's own odds or a quick simulation of match scores, not a 30-season run.

Claude's note for Rob, said once: with these numbers both boosts move the score by the same amount (80
points in 100 either way), so the difference between them is in what you see, not in the result; and if
a boost can cover most of a match, Auto matches in the career become near-certain wins. The four facts
above are there so Rob can set the length and the rest time with that in view.

**Rob (12:13 pm): "shorten boost time if need be."** So the 80% and 20% stay as he set them, and the
length is what gives way:

- In the table (fact 4), show three boost lengths side by side: the length it has now, a shorter one and
  a shorter one again, each with its rest time and the player's chance of winning an even match on Easy,
  Medium and Hard when both boosts are pressed whenever ready.
- Build it at the length where a boost is plainly felt (a run of points goes the player's way) but the
  two boosts together cover no more than about a quarter of a match's points. That quarter is Claude's
  starting point, not Rob's number: say which length you built and why, and Rob picks from the table.
- A boost is counted in points, not seconds, so a long rally does not use it up.

**22f. The Exhibition set-up screen (Rob, 12:20 pm).**

21. **Remove the Shoes choice.** Rob: "remove the shoes pill, we dont need them." Take the "Shoes" drop-down
    (none, Sandals, Beach shoes) off each player's accessories on the Exhibition set-up screen, and close
    up the gap so the remaining choices sit in even rows (Hat, Sunglasses, Bracelet, Earrings, Necklace,
    Leg piece). Players are barefoot on the sand. Keep the two shoe models on file; do not delete them.
22. **The team colour pickers stay as they are.** Rob: "i love the colour match."

**Rob's screenshots for this section** are in `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\rob-screenshots\2026-12-01\` (outside both
repos, so they do not use the LFS allowance), numbered and
named for what each shows. Use them to find the exact spot or fault each item means.

Claude's note from the second screenshot: the VIP end (white box, logo, tent, guests) and the juice bar in
its corner are in and show from that view. Rob has not commented on them yet.


## 23. For the Store stage (stage 3 of section 19): how accessories are unlocked (Rob, Tue 1 Dec, 12:20 pm)

Do not build this now. It is Rob's direction for when the Store is opened after demo 7b.

Rob: "at the moment you have accessible accessories available, good for testing now, but i think default
will be empty, maybe only 2 to start, then purchase from store in game. That keeps them playing because
players like to collect everything, open every door to say the least. No need to charge for a DLC, just
make the gamer work to collect."

- **Now, for testing:** every accessory stays open on the Exhibition set-up screen, as it is.
- **The finished game:** a player starts with almost nothing: an empty set, or about 2 items. Everything
  else is bought in the in-game Store with money earned by playing.
- **No paid DLC for accessories.** They are earned, not sold for real money. Collecting them all is the
  reason to keep playing.
- This changes Rob's 23 Nov ruling that Exhibition has everything open at no cost. The Store and its
  wallet stay outside the career's finances, as he ruled then.

For Rob to settle when the Store stage starts (give him one short page with a proposal for each; do not
choose for him):

1. Which items are free at the start (none, or which 2).
2. How the money is earned before online play exists: for example a payout for each Exhibition match
   (more for a win, more on a harder difficulty), so there is something to work towards on one PC.
3. Rough prices, so the full set takes a satisfying amount of play to collect: say how many matches the
   whole collection would take at the proposed payouts and prices.
4. Whether the swimwear prints, hats, sunglasses tints and crowd banners are all part of the collection,
   or only some.
5. A switch that opens everything, for testing, which never ships switched on.


## 24. The shape of the game's three modes, and the online competition (Rob, Tue 1 Dec, 12:32 pm). Not built yet.

Do not build this now. It is Rob's direction for the Store and online stages, written down so it is not
lost. The design below it is Claude's first sketch for Rob to react to; nothing in the sketch is decided.

Rob: "yes earn all the way, but include an auto save option so players dont lose the goods they bought
between games. Im thinking of online multiplayer: as its no cost from steam, we wont build weekend comps
needing servers, lets just build a 3 tier comp just for multiplayer contained within the game. So we have
our main game where we're swapping out unity section and maybe fine tune again with ai and win/loss and
hiring; exhibition is a one off game, but can be played online with a friend; then we have our
multiplayer online game, where it can set up 3 comps and you earn the goods. Im not sure how to go about
that, i have ideas but not sure how to form them."

**What Rob has decided:**

- **Three modes.** (1) The main game, the career, which gets the new Unity match in place of the old one
  and may be fine-tuned again later (the AI, win and loss, hiring). (2) Exhibition: a one-off match,
  playable on one PC or online with a friend. (3) An online multiplayer competition inside the game.
- **The online competition has three tiers** and lives inside the game. No weekend competitions or
  anything else that needs a rented server. Steam's free services only (section 19).
- **Everything in the Store is earned by playing** (section 23). Answer to section 23's question 2: yes,
  earn all the way.
- **Auto-save.** What a player has earned and bought is saved by the game itself, so nothing is lost
  between matches or sessions.

**Claude's first sketch, for Rob to change (none of it is decided):**

- **Three leagues, one ladder.** Every online player starts in the bottom league. A win adds ladder
  points and a loss takes a few away; enough points promotes you to the next league. The ladder is kept
  on Steam's leaderboards, which are free, kept on Steam's servers, and can be made by the game itself.
- **Finding a match.** Press Play Online: the game looks in Steam's lobbies for someone in your league.
  If nobody is waiting after a short time, you play one of the AI's pairs at your league's strength for
  a smaller reward, so there is always a match. A small game will often have nobody else online.
- **Seasons with no server.** The ladder restarts each month by the calendar: the game simply uses a new
  leaderboard named for the month. Finish a season in the top league and you keep a badge or a special
  item.
- **Earning.** Coins for every online match (more for a win, more in a higher league), a little for an
  Exhibition match, and a few items that cannot be bought at all, only won by reaching a league.
- **Auto-save.** Coins and items are written to the player's save after every match and every purchase,
  and that save is copied to Steam Cloud (free) so it follows the player to another PC or a reinstall.
- **A cup, later.** When four or eight players are in one lobby, one of their PCs runs a knockout on the
  spot. No server needed. This can wait until the leagues work.
- **Said once:** with no server of our own, a determined cheat could edit their coins or ladder score.
  For hats and bikinis that is a small risk; it would matter if real money were ever involved, and it
  is not.

Open for Rob: the names of the three leagues; whether a loss costs coins or only ladder points; whether
Exhibition online with a friend earns anything; what the unbuyable league rewards are.

**Rob's answers (12:38 pm):** "like a relegation system, start at the bottom and earn your way. I like all
your ideas. I want to add 2 players can play on one team, so you and a mate can be a team rather than 2
separate teams. Im unsure of seasons without a server, id like to do that but can we?"

So the sketch above is now Rob's direction, with these added:

- **Promotion and relegation.** Everyone starts in the bottom league and earns their way up; a player who
  falls far enough goes back down.
- **Two people on one team.** You and a mate can each play one of the two players in the same pair,
  against another pair or against the AI's pair. This is on top of one person playing a whole pair.
- **Seasons: yes, Rob wants them, if they can be done with no server.** Claude checked Steam's own
  documentation on 1 Dec and they can:
  - The game can find a leaderboard by name and Steam makes it if it does not exist, so each month's
    ladder is a new board named for the month and the league (three leagues times twelve months is 36
    boards a year; Steam allows 10,000 per game).
  - Steam gives the game its own server clock, so the month cannot be changed by setting the PC's clock.
  - Last month's boards stay on Steam, so when a player next opens the game it reads where they finished,
    moves them up or down a league, and hands out the season's reward. Nothing has to run while the
    player is away.
  - What a server would add and this cannot: stopping a cheat from writing a false score, sending a
    message to a player who is offline, and anything that must happen at one moment for everyone.
- **Build order inside the online stage (Claude's advice, said once):** one person against one person
  first, each playing a whole pair, since that needs two PCs in a match; then two people on one team,
  which puts up to four PCs in one match and is the harder job. The leagues, coins and seasons sit on
  top of either.
- A match played as a team of two credits both players' own ladder places and coins; Steam's ladder holds
  one entry per player, not per team.

## 25. Finish section 22 and install demo 7b (Rob asked for a check, Wed 2 Dec, 1:11 pm)

Rob asked how the build went. Claude (the checker) read `UNITY-REBUILD-STATUS.md` as it stood at
8:35 pm on Tue 1 Dec, both repos' logs (game `e416bffb`, Unity `ec6fd01e`, each the same as its origin)
and the pictures in `proof/22/`. Most of section 22 is built and its pictures bear it out. What the
status file does not record:

**25a. Demo 7b.** The status file has no entry saying demo `1.2.0-demo7b` was built, installed and
tested. If it has been, write that entry now (when, the checks passed, Rob's demo save "ret" back byte
for byte) and go to 25c. If it has not: do 25b, then build and install it as section 22 says, with
Rob's demo save guarded, and write the entry. Do not hold demo 7b for the speed breakdown in 25d.

**25b. Section 22f is not in the status file.** The Shoes drop-down removed from the Exhibition set-up
screen, the colour pickers left as they are. Do it before demo 7b is built, and say so in the status file.

**25c. The USB copy after demo 7b** (section 21a's swap), once demo 7b is installed and everything in
the Unity repo is committed. Checked the same way as before.

**25d. Speed.** The status file says the in-editor breakdown did not run and no frame time was read from
demo 7b. Section 16 still stands: the full-screen speed readings run overnight, not while Rob is
working. Report one frame time per venue against demo 7's 17.2 to 17.5 ms and the 13.5 ms budget, and
what the 90 m shadows cost. If the shadows' reach is what puts it over, say so and give Rob the choice;
do not shorten it without him.

**25e. One thing from the pictures.** In `proof/22/serve/15h-dig.png` the ball is hard against her
chest with her forearms behind it, not on forearms held out in front of her. Check where her platform
is at the contact in a dig and say what you find; fix it if her arms are not under the ball.

**25f. Still Rob's to decide; do not build until he says.** These are listed so they are not lost:

1. The boost length, from the table in the status file's 22e (built: 2 points on, 6 points' rest, an
   even Auto match won about 88% of the time when he boosts whenever ready).
2. Whether the partner should set for him under assists Off when he does not press Set.
3. Whether view 1 gets a little zoom-out back, with the VIP tent's roof at the foot of the picture.
4. The four ground files of 50 to 69 MB in plain git: move them to LFS or leave them.

Section 18 still stands: no full harness. Tests in a small window in a corner (section 16).

## 26. The boosts: Rob's length, and a recharge light on the pill (Rob, Wed 2 Dec, 5:58 pm)

This settles item 1 of 25f. The other three items of 25f are still Rob's to decide.

**26a. The length: 2 points on, 10 points' rest.** Rob: "2 on 10 off". It replaces 2 on, 6 rest. The
rest of section 22e stands: while a boost runs his pair's chance of each point is at least 80% (Attack),
or the other pair's is 20% or less (Defence); Auto only; a boost pressed mid-rally starts at the next
serve.

- Run `harness/boosts.mjs` at the new length and put the figures in the status file: an even match, 10
  rating points weaker, 10 stronger. Claude (the checker) worked out about 79% for an even match with
  both boosts pressed whenever ready, by a quick count of its own that matched four rows of the 22e
  table to within 0.1; the harness's figure is the one that counts. If it comes out more than 3 points
  away from 79%, say so plainly.
- This is Rob's own choice of length. Do not retune it or anything else to reach a number.

**26b. A recharge light around each boost pill.** Rob: "can we do a timer or a light bar that goes
around the pill indicating the boost recharging".

- A bar of light runs around the edge of the Attack pill and the Defence pill.
- **While resting:** the bar fills around the pill as the rest is played off. The rest is counted in
  points, so it fills in 10 equal steps, one at the end of each point, each step sweeping in smoothly
  (about 0.3 s) so it reads as charging, not as a jump.
- **When full:** the pill is ready. Make ready plain at a glance: the whole edge lit and a slow pulse.
- **While the boost runs:** the bar drains in 2 steps, one per boosted point, in a second colour, so he
  can see how much boost is left.
- **Pressed mid-rally** (armed, waiting for the next serve): the pill shows it is armed, so he does not
  press again.
- If the two boosts share one rest, both pills show the same bar; if each has its own, each shows its own.
- Colour: the venue's neon, the same family as the big screen's frame. It has to read on every venue at
  midday, sunset and night, and in a small window.
- It is drawn by the game's screen layer, not the 3D scene, so it must cost nothing measurable in frame time.
- This goes in demo 7b if demo 7b is not built yet. If demo 7b is already built and installed, build
  this as `1.2.0-demo7c`, installed the same way with Rob's demo save guarded.

**Proof, kept short (section 19):** one picture of the pills resting part-way, one ready, one running,
at midday and at night; and the harness figures from 26a.

## 27. Rob's order to the finish (Wed 2 Dec, 6:13 pm). This replaces the stages of section 19 from the Store onward.

Rob: "we might hold off on 3 tier online comp, letrs build the exihbition... nearly done. the shop with
acessories and money sytstem, online so you can play with a mate, house to house, 2 player option in the
game, small 10 round robin exhibition comp with auto save, intergrate unity into the main game and then
package for steam. we'll come back in the new year for the online comp." And: "i want to have 90% of
volleyball knocked over by tomorrow" (Thu 3 Dec), so that next week goes to the coffee game.

**The order:**

1. **The Exhibition, finished:** sections 25 and 26, demo 7b installed.
2. **The Store, with accessories and the money system:** section 23 stands (start with nothing or about
   two items, the rest earned by playing, no paid DLC, a testing switch). The Store was built on 28 Nov
   (D4) behind a switch. Section 23 asked for a one-page proposal first (the free starting items, how
   coins are earned, prices, what is in the collection); to save a day, write that page with your own
   recommended answer filled in for each question, build to those answers, and keep every one of them a
   number in one settings file so Rob can change it without a rebuild of the logic.
3. **Online with a mate, house to house:** Exhibition only, one friend against one friend, each playing a
   whole pair. Steam's free services only (lobby, relay), no rented server, no monthly bill of any kind;
   if any ongoing cost appears, stop and tell Rob. The one-page Steam cost confirmation still comes
   before any network code. The two-house test needs a private Steam test branch, and that needs Rob's
   yes when it is ready; no upload before it.
4. **A 2 player option in the game.** Rob's words; he has not yet said whether this means two people at
   one PC, two people on one team online, or both. **Ask him before building it.** Section 24 already
   records "two people on one team" as wanted for online.
5. **A small round robin Exhibition competition with auto save.** Rob: "small 10 round robin exhibition
   comp". Claude's reading, to be confirmed by Rob: ten rounds, every team plays the others, a table, a
   winner; the competition saves itself after every match so it can be left and picked up. Offline; no
   Steam needed.
6. **Unity into the main game:** the new court replaces the old one in the career. This is where section
   18's hold on the full harness ends: the full runs, capped at 3, and the speed batch belong here, overnight.
7. **Package for Steam.** No upload without Rob's yes. `main` is still not touched until he says.

**Parked until the new year:** the three-league online competition of section 24 (leagues, promotion and
relegation, seasons, cup). Section 24 stays in this file as its design. Build nothing from it now, and
do not build anything in steps 3 to 5 in a way that would have to be torn out for it: the same lobby,
the same match code, the same coins.

**How long it may take (Rob, 6:13 pm, a second message):** "i dont care if it builds all weekend. i want
our work to be majority completed by tomorrow". So the date of Thu 3 Dec is for Rob's and the checker's
part: the decisions made and this brief complete. The building may run through the weekend. Build in
this order; do not shorten any step to reach a date; long runs overnight; at each stop, write in the
status file which steps are done, which is in hand and what is left, in plain words Rob can read in a
minute. Step 3 cannot be finished until two houses have played each other, which needs Rob.

**Where a step needs an answer from Rob that is not in this brief yet,** do not wait on it: go on to the
next step that does not need it, and list the question at the top of the status file.

**Standing rules unchanged:** hands off the live save; no Steam upload without Rob's yes; never touch
`main`; do not change match length or game timing; win rates are Rob's; tests in a small window; long
runs overnight; Rob's demo save guarded on every install; USB copy swapped after each demo.

## 28. Rob's answers for steps 4 and 5 of section 27, and three of 25f's items (Wed 2 Dec, 6:26 pm)

Rob's words are quoted; where Claude (the checker) has had to read between them it says so, and those
readings are Rob's to correct.

**28a. Where two players are allowed: the Exhibition and the Exhibition competition only.** "only for
exhibition not main game"; "main game is still a single player game where one play has 1 team and ai
does the rest". Nothing in this section touches the career.

**28b. The 2 player option (step 4): both kinds, on one PC with two controllers.** "if im sitting at
home with a friend we both can play on my console"; "either have it so two players can play on the same
team or that 2 players 2 controllers 1 pc can both play in the round robin comp as seperate teams, ai
fills in the gaps, i play ai he plays ai, we play each other ai plays ai".

- **Same team:** two people, two controllers, one pair: each plays one of the two players. No Switch
  needed between them; each has his own player indicator.
- **Separate teams:** each person has his own pair. In a one-off Exhibition they play each other. In the
  competition each plays his own fixtures against the AI's teams, they play each other when the draw
  puts them together, and the AI's teams play each other.
- The AI fills every place a person does not hold.
- Online with a mate, house to house (step 3) stays as section 27 has it. Claude's reading: the same two
  choices (same team, or a team each) should be offered online once step 3 works, since the match code
  is the same; build one PC first.

**28c. The Exhibition competition (step 5).** "shgape say 12 rounds down to a final with prize money for
wins and prizemoney and for loss".

- **Shape:** about 12 rounds, then a final. Rob said "say 12", after "10" earlier, so the number is a
  setting, not a fixed figure. Claude's reading: a round robin table through the rounds, then the top two
  play the final. Propose the number of teams that fits and say it in the status file.
- **Prize money, win or lose:** "money is paid win or loss win pays alot higher and loss pays very lowly".
  No contracts, no training, no wages: "we dont need to bolance with contracts or training or money".
- **The Store takes that cash:** "they can buy from the store with cash". So in the competition the money
  system of section 27's step 2 is this prize money. This fits section 23 (earned by playing, no paid DLC).
- **At the end of a competition:** "asstes or bought items are savedd and kept but cash resets to starting
  balance whatever that is $2000". Bought items stay his for good; the cash goes back to the starting
  balance. $2,000 is Rob's example; keep it a setting.
- **The squad:** "you dont needd to buy players they are picked at the start 2 players and a reserve".
- **Injuries:** "injuries count for the comp if accrued and reset when new comp starts".
- **An inventory pill:** "just need an inventory pill showing what weve bought".
- **Auto save** after every match (section 27).
- Prices, prize amounts and the starting balance go in one settings file with your recommended figures,
  so that a win buys something worth having and a loss still pays a little. Give Rob the table.

**28d. Assists Off (25f item 2): the partner does not set for him.** Rob: "no thats the skill of learning
to play we just need our player indicator to switch when ball is in flight". So under Off nothing is
added to help the set. What is needed: the indicator showing which player he controls changes over while
the ball is in flight, so he can see who he has before the ball arrives. Check it does that under every
preset and fix it if it changes late or not at all. This closes the open item under Off in the status
file's section 22.

**28e. View 1 (25f item 3): "zoom baack a little".** Give view 1 a little zoom-out back. The VIP tent's
roof may show at the foot of the picture; the roof and the flags must not cover the court or the players.

**28f. Still open from 25f:** item 4, the four ground files of 50 to 69 MB in plain git. Leave them as
they are until Rob says.

**Order:** 28d and 28e are small and belong in the next demo build with sections 25 and 26. 28b and 28c
are steps 4 and 5 of section 27 and are built in that order.

## 29. Rob's answers to the five questions at the top of the status file (Thu 3 Dec, 8:29 am)

Rob read the five questions with the checker's recommendation beside each and said: "yes allk good".
The answers he agreed to:

1. **The Store's figures: keep them** as they are in `store-settings.json` ($2,000 and the Sunglasses
   and Bangle to start; a win on Medium $250, a loss $30; the prices; the competition's pay). They stay
   one settings file so he can change any of them later.
2. **The competition's shape: yes.** Twelve teams, each plays the other eleven once, then the top two
   play the final. The number of teams stays a setting.
3. **Steam online: go ahead** with step 3's network code, on the free lobbies and relay only. Section
   27's rule stands: if any ongoing cost appears, stop and tell Rob. The two-house test still needs his
   yes before anything is uploaded to a private beta branch.
4. **The leftover folder: delete it.** `C:\build\vbe-1.2-demo-2026-12-02\test-saves-run1` only. Before
   deleting, check once more that Rob's demo save and the live save are where they should be and
   unchanged; delete nothing else.
5. **Speed: leave it as it is.** 16.3 to 16.8 ms a frame is accepted for now; Rob has not noticed lag.
   Nothing seen is traded for speed. Put it on `POLISH-LATER.md` with the figures, for step 6 or after.

Take these five off the "Questions for Rob" list at the top of the status file.

**Then carry on in section 27's order.** If demo 8 is not installed yet, finish and install it (Rob's
demo save guarded, the USB copy swapped after), and write its entry in the status file so Rob knows
which demo to play. Then step 3, step 4 (28b), step 5 (28c), step 6, step 7.

## 30. The Store's and Inventory's item pictures (Rob, Thu 3 Dec, 9:17 am)

Rob looked at the Store page (`proof/27/store/27-store.png`) and said: "i was thinking just the item not
on a model so that the item isnt obscured by hair, clothing etc, the bracelet looks tiny because you
panned back to show the arm, remove the body part and enlarge the item on all items".

**30a. Every accessory is pictured on its own.** No head, arm, leg or body in the picture; nothing in
front of the item.

- All nine: Sun hat, Sunglasses, Bangle, Charm bracelet, Earrings, Chain necklace, Pendant, Ankle
  chain, Leg band.
- **The item fills the tile.** Frame each one to its own size so the small pieces (the bangle, the
  bracelets, the earrings, the ankle chain) are as easy to see as the hat. As a guide, the item takes up
  about three quarters of the tile's width or height, whichever it reaches first.
- Turn each item to the angle that shows what it is: the sunglasses from the front and a little to one
  side, the hat from a little above, the chains and bracelets laid as they hang so the links and charms
  can be seen.
- Lit so the metal and stones read against the tile's background; the same plain background for all.
- The pictures are made from the game's own models, as they are now. Nothing new is bought or downloaded.
- The same pictures are used in the Store, the Inventory and anywhere else an accessory's picture is
  shown (the set-up screen, if it shows them).
- The swimwear prints are patterns, not pieces on a body; leave their tiles as they are unless a body
  part is in them.

**30b. The Inventory page's empty space (the checker's point, under Rob's standing rule on empty space
on every screen).** In `proof/27/store/27-inventory.png` the items are small tiles in one column down
the left with the rest of the page empty. Lay the Inventory out like the Store: tiles the same size as
the Store's, running across the page, grouped by kind. Rob has not been asked about this one; if he
says otherwise, his word stands.

**Proof, kept short:** the Store page and the Inventory page pictured again on the built game.

**When:** fit this in before the next demo is built. It does not hold up step 3's network code.

## 31. What ships as 1.2, and what waits (Rob, Thu 3 Dec, 9:29 am). This replaces the order of section 27.

Rob: "lets get 2 player in and do what youve suggested, i want the new game on steam, lets do that. thenm
finish coffee game and releasse then we might add online before starting a new project, on line testing
with my friend will be better between Dec 20 and jan14 as he has the time off".

What the checker had suggested, and Rob agreed to: put the new court into the career ahead of online,
test it, try it on a private Steam test branch, then swap it on Steam as 1.2; online follows later.

**31a. 1.2 is: the new court, the Store, and two players on one PC.**

**31b. Stop step 3 now.** Online with a mate is not in 1.2. If any network code has been started, commit
what is there on its own, leave it switched off and out of the 1.2 package, and write one paragraph in
the status file on where it stands. Do not delete it. The Steam cost page stays as written.

**31c. The order to the 1.2 release:**

1. **Section 30** (the Store's item pictures, the Inventory's layout).
2. **Two players on one PC** (section 28b): Exhibition only, two controllers, both kinds: the two on one
   team, or a team each against one another. The career is untouched and stays single player.
3. **A demo with 1 and 2 in it** for Rob to play (demo 9), installed the usual way, his demo save guarded,
   the USB copy swapped and checked after.
4. **The court into the career** (section 27's step 6). The new court replaces the old one in the main
   game. The Store, the Exhibition and the two-player option come with it.
5. **The long tests,** overnight, the full harness capped at 3 runs (section 18's hold ends here). They
   must include: a real 1.1.3 save opened by 1.2 and played on, with nothing lost; a copy of the live
   save, never the live save itself; win rates measured and given to Rob as a table, not retuned.
6. **The package for Steam** (section 27's step 7), with these checks written into the status file:
   - **Nothing that must not ship is in it.** Section 14h: the coconut palm (SpeedTree paths) and the
     tall building's TexturesCom textures are not to ship. Say what replaced them.
   - **A list for Rob of every CGTrader and other free model that is in the package,** by name and
     where it is used, so he can confirm each licence. He has not done this yet; the release waits on it.
   - **The commentary lines:** say plainly which of the 57 team lines and 42 resident lines are in the
     package as recorded audio and which are missing, and what the game does where one is missing.
   - The Store's testing switch is off; no real brands or logos; no alcohol or cigarettes in a player's hand.
7. **A private Steam test branch,** so Rob installs it as a player would and tries it on a copy of a real
   save. **Ask Rob for his yes before the upload;** nothing is uploaded without it.
8. **The swap on Steam,** only on Rob's yes, and on a Tuesday (his standing rule: nothing important goes
   out on a Monday). `main` is not touched until he says.

**31d. What waits, as a later update (1.3):** online with a mate, house to house. Rob: "we might add
online before starting a new project", after the coffee game is finished and released. His friend is
free for the two-house test between 20 Dec and 14 Jan, so that is the window to aim the test at. The
checker's reading, for Rob to correct: the round robin Exhibition competition (28c) goes with 1.3 as
well, since he named only the two-player option for 1.2. The three-league competition (section 24)
stays parked until the new year, as section 27 says.

**31e. Build nothing in 1.2 that 1.3 would have to tear out:** the two-player option on one PC uses the
same match code that online will, with the second player's controls coming from a second controller
now and from the network later.

All standing rules stand.

## 32. The CGTrader licences are confirmed, and where the commentary lines stand (Rob, Thu 3 Dec, 11:47 am)

**32a. The four CGTrader buildings in the game are cleared to ship.** Rob opened each model's page and
sent screenshots; the checker matched each to its file. All four show "Royalty Free License (no AI)",
"Free for personal and commercial use": the two villas (Semi Modern House 2 and 1, by HT-3d-World), the
curved towers (Apartment Building concept, by gordiichuk) and the motel (by iyad-nasra). The record,
with model IDs and the screenshots, is in
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\cgtrader-assets\NOTES.md`.

This closes that item of 31c step 6 for these four. What the licence asks of the package:

- The models are built into the game and cannot be pulled out as stand-alone files by a player. The
  raw FBX files are not in the package or anywhere a player can download them. Say in the status file
  how the package holds them.
- These files are not fed into any AI model-making or training tool ("no AI").
- If any other downloaded model has gone into a scene since 14g, or goes in later, name it in the status
  file so Rob can check it the same way. Step 6's list is still wanted, so nothing is missed.

**32b. Rob's own models:** the food van and the VIP tent were made by Rob in Tripo from pictures he
generated with ChatGPT. No licence to check. They count as AI-made content for Steam's AI disclosure;
list them, with the ElevenLabs voices, in the status file under what the store page has to declare.

**32c. The commentary lines.** Only the original 48 clips are in the game. Rob is to generate the 99 new
lines in ElevenLabs (57 in `COMMENTARY-TEAM-LINES.md`, 42 in `COMMENTARY-NEW-LINES.md`) and save them,
named as the sheets say, in `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\recorded\`. The
checker will tell you when a batch is there. Then: check every name against the sheets, level each clip
to the existing clips' loudness, copy them into the game's commentary folder, and report which lines are
in and which are still missing. Do not generate any voice yourself.

## 33. The commentary lines: Claude Code makes them, and more variety for Kailey and Hukum (Rob, Thu 3 Dec, 12:00 pm)

This replaces 32c. Rob: "ok lets go with claude doing it but i ask the question can we record a dozen
extra lines... kailey and hukum repeat a bit so i dont want 4 voices saying the same thing".

**33a. Rob's yes: Claude Code generates the commentary clips** with `scripts/elevenlabs-commentary.mjs`,
the way the first 48 were made. This lifts "no audio is made" for these lines only. The limits:

- Rob's own ElevenLabs account and the key already set up on the beast. If the key is missing or is
  refused, stop and tell Rob; do not look for another way in.
- Voices that are already in his account only. No new sign-up, no change of plan, no purchase. If the
  account has too few credits left for the batch, stop and tell Rob how many characters are needed.
- The same settings as `LINES.txt` records for the first 48 (model, stability, style, the [excited] and
  [shouting] tags as the sheets say).
- Report in the status file how many clips were made and how many characters they used.
- Never touch Rob's music. These are speech clips only.

**33b. What can be made now: Kailey's and Hukum's lines.** Their voices are known to the script.

- The 42 lines in `COMMENTARY-NEW-LINES.md`.
- The 8 hand-over lines at the end of `COMMENTARY-TEAM-LINES.md`.
- The 24 new lines in 33d.

**33c. What waits for Rob: Nicole, Roxy and Kai** (15 + 17 + 17 lines in `COMMENTARY-TEAM-LINES.md`).
Rob is finding the three voices again in ElevenLabs; the files he downloaded were not kept there. His
four samples are in `1.2 props\voices\` (1 Roxy, English; 2 Kai, Jamaican; 3 and 4 Nicole, French). The
checker will give you the three voice names when Rob has them. Do not choose voices for them yourself.

**33d. Twenty-four more lines, so the residents repeat less.** The checker's reading of Rob's "a dozen
extra lines": a dozen each for Kailey and Hukum, on the six kinds heard most. Written by the checker;
Rob may change any. None repeats a line the guests or Nicole say.

| File | Voice | Line |
|---|---|---|
| `A_serve_4.mp3` | Kailey | Here's the serve, and it's a good one! |
| `A_serve_5.mp3` | Kailey | She tosses, she swings, and over it goes! |
| `A_dig_4.mp3` | Kailey | Up it comes! Brilliant reflexes! |
| `A_dig_5.mp3` | Kailey | She gets under it just in time! |
| `A_set_4.mp3` | Kailey | Soft hands! That's a beautiful set! |
| `A_set_5.mp3` | Kailey | Set up nicely, right by the net! |
| `A_spike_4.mp3` | Kailey | She's up, and she lets it fly! |
| `A_spike_5.mp3` | Kailey | Full power on that swing! |
| `A_point_4.mp3` | Kailey | That's another one on the board! |
| `A_point_5.mp3` | Kailey | Point! Just listen to this crowd! |
| `A_rally_4.mp3` | Kailey | Back and forth, and nobody gave an inch! |
| `A_rally_5.mp3` | Kailey | I need to catch my breath after that! |
| `B_serve_4.mp3` | Hukum | Good pace on that serve, and it's dipping! |
| `B_serve_5.mp3` | Hukum | She's picked her spot with that one! |
| `B_dig_4.mp3` | Hukum | Low platform, good angle, and it's up! |
| `B_dig_5.mp3` | Hukum | She was in the right place before the ball was! |
| `B_set_4.mp3` | Hukum | That's exactly the height the hitter wants! |
| `B_set_5.mp3` | Hukum | Nice and calm on the set under pressure! |
| `B_spike_4.mp3` | Hukum | She's hit that at the top of her jump! |
| `B_spike_5.mp3` | Hukum | Plenty of arm on that attack! |
| `B_point_4.mp3` | Hukum | They earned that one the hard way! |
| `B_point_5.mp3` | Hukum | That's how you finish a point! |
| `B_rally_4.mp3` | Hukum | Both pairs emptied the tank in that rally! |
| `B_rally_5.mp3` | Hukum | You won't see many rallies better than that! |

Add these 24 to `LINES.txt` and to the recording sheet so there is one list.

**33e. In the court:**

- The court plays clips 4 and 5 of a kind as it plays 1 to 3. If the number per kind is fixed at three
  anywhere, make it read what is in the folder.
- **No voice says the same line twice in a row, and no two voices say the same words.** The court does
  not pick the clip it last played for that kind while another is there.
- "They earned that one the hard way" (`B_point_4`) is not said after an ace or after an error.
- Level every new clip to the loudness of the first 48.

**Proof, kept short:** the list of clips made, with any that failed; a match's commentary log showing
the new lines being picked and no line repeated back to back.

**When:** now, alongside section 31c. It does not wait for Nicole, Roxy and Kai.

## 34. Tests run silent; and the three guest voices will be new ones (Rob, Thu 3 Dec, 12:05 pm)

**34a. No sound from tests while Rob is working.** Rob: "why is the crowed noise coming the my speaker".
Crowd noise was coming out of his speakers while he worked on something else. If that is a test or proof
run of the game: every test, proof and harness run of the court or the app runs muted from now on (the
game's own sound off for that run, or the window muted), the same way section 16 keeps them in a small
window. A run that has to check sound says so in the status file first and runs overnight. If nothing of
yours was running at 12:05 pm on 3 Dec, say so in the status file so the cause can be looked for elsewhere.

**34b. Nicole, Roxy and Kai get three new voices.** Rob could not find the voices he used for the samples
in ElevenLabs, so he is choosing three more. 33c stands: wait for the three names from the checker; do
not choose for him. His four samples in `1.2 props\voices\` stay on file as what he was aiming for.

## 35. The three guest voices, and answers to questions 1 and 4 (Rob, Thu 3 Dec, 8:52 pm)

**35a. The voices.** Rob has saved five voices in his ElevenLabs account, under My Voices, in a
collection named "Volleyball". His screenshot of that page is at
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\elevenlabs-my-voices-2026-12-03.png`.
Rob: "denzel is kai. emilie is nicole and lizzie is Roxy, hukum and kailey are there as well".

| In the game | File letter | The voice's name in his account, as the page shows it | Shown as |
|---|---|---|---|
| Nicole Dupont, sideline reporter | `S` | Emilie - Pro | French, Parisian |
| Roxy Calderwood, celebrity guest | `C` | Lizzie - Cockney Character | English, British |
| Kai Brennock, celebrity guest | `D` | Denzel Authentic Jamaican Gangster | English, Jamaican |
| Hukum | `B` | Hukum – Sports Commentary: High... (the name is cut short on the page) | English, Indian |
| Kailey | `A` | Kailey | English, Australian |

- Find each voice in his account by its name and use that one; if a name matches more than one voice, or
  none, stop and say which, and do not pick a near match.
- Kailey and Hukum stay on the voices the first 48 clips used. If the script's voice for either is not
  the one in this list, say so before making anything.
- Emilie is a French voice. Nicole's lines are in English with a few French words: she is to speak them
  in English with her accent. If a take comes out in French, or the English cannot be understood, say
  so and keep the take for Rob to hear; do not swap the voice.
- These replace the voices of Rob's four samples, which he could not find again (34b). The samples stay
  on file.

**35b. Question 4 at the top of the status file: yes.** Rob said yes in chat at 12:00 pm ("ok lets go with
claude doing it") and repeats it in the prompt that brings you here. Make the clips with his ElevenLabs
key, within 33a's limits:

- the 74 for Kailey and Hukum (33b);
- the 49 for Nicole, Roxy and Kai (15 + 17 + 17 in `COMMENTARY-TEAM-LINES.md`), now that 35a names them.

That is all 123. Report the characters used. If the credits run short part-way, stop, keep what was
made, and say how many characters the rest needs.

**35c. Question 1: the round robin competition is in 1.3, not 1.2.** Rob, 9:32 am: "no leave the comp for
later release". Leave it built and switched off.

**35d. Questions 2 and 3** (the other models of section 11 for Steam's AI disclosure; the Pendant's
name) are with Rob. Carry on meanwhile.

**After the clips are made:** put them in the game as 33e says, and build them into the next demo so Rob
can hear the team. Tell Rob in the status file which demo that is.

## 36. Answers to questions 2 and 3 (Rob, Thu 3 Dec, 8:57 pm)

**36a. Question 2, Steam's AI disclosure: yes, all of them.** Rob: "all were generated in chat gpt and
made 3d in tripo by me and the ais. i figure if i generate the image instead of grabbing and image then
theres issue witth copyright of image". (The checker reads the last part as: there is then no issue
with copying someone else's picture.) So every model Rob made for section 11 goes on the list with the
food van and the VIP tent: the commentary stand, the green tent, the umpire's chair, the thatched stall,
the towels, the mascots, and any other prop of his in the scenes. Each is a picture generated in ChatGPT
and turned into a 3D model in Tripo. List them by name in the status file under what the store page has
to declare, with the ElevenLabs voices.

**36b. Question 3, the Pendant: "call it a bead necklace".** Rename the item to **Bead necklace**
everywhere its name shows (the Store, the Inventory, the set-up screen, the settings file, the sheets).
Its price and its place in the collection do not change. Anyone who already owns it keeps it under the
new name; check Rob's demo save still shows what it owned.

Take both off the "Questions for Rob" list.

## 37. A big, clear Store button on the Exhibition set-up page (Rob, Thu 3 Dec, 9:07 pm, playing demo 9)

Rob's screenshot: `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\rob-screenshots\2026-12-03\01-exhibition-setup-store-link.png`.
It shows the Exhibition set-up page. The only way to the Store he could see is the small underlined
line "7 more accessories and 20 swimwear prints are in the Store." Rob: "if this is the only way to the
shop its not very clear can we add a shop button to this page big and clear".

**37a. A Store button on the Exhibition set-up page.**

- A proper button, not a line of text: the word **Store** with the bag picture, as large as the page's
  main buttons, in the game's accent colour, placed where the eye lands first (the top of the page,
  beside the page's heading or beside the play-mode pills), not buried under the notes.
- Beside it, his Store money (for example "$2,000") so he can see what he has before he goes in, and an
  **Inventory** button of the same size.
- The small line about how many items are in the Store may stay as a note, but it is no longer the way in.
- Coming back from the Store returns him to this page with everything he had chosen still set.
- The page's boxes stay lined up and no gap is left (Rob's standing rule on empty space).

**37b. The same on every screen that leads to a match or to dressing a player.** Wherever a player's
accessories or swimwear are chosen, the Store is one clear button away. In the career (when the court
goes in, 31c step 4) the Store and the Inventory have their own entries in the main menu.

**37c. Say in the status file every way into the Store that exists in demo 9,** so Rob knows whether the
small line really was the only one on this page.

**Proof, kept short:** the Exhibition set-up page pictured again with the button.

**When:** in the next demo, with the commentary clips.

## 38. FAULT in demo 9: the Store link sends Rob to the title screen (Rob, Thu 3 Dec, 9:11 pm). Do this before section 37.

Rob, on the Exhibition set-up page in the installed demo: "i click that underline 7 more accessories and
it takes me back to attached not to a store page". His screenshot is at
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\rob-screenshots\2026-12-03\02-store-link-lands-on-title-screen.png`.

What the screenshot shows (the checker's reading of it, not a guess at the cause):

- The title screen, with **START NEW CAREER** and **EXHIBITION GAME**, and under them "Signed in · Set
  up your team to begin."
- No Continue button and no sign of his save "ret".
- The window's title bar reads "Beach Volleyball Empire".

So as Rob used it tonight, **he cannot reach the Store at all.** The Store's proof (`proof/27/store/`)
was taken with a save loaded; Rob came in through EXHIBITION GAME from the title screen.

**38a. Find the cause on the installed demo, by doing what Rob did:** open the demo, click EXHIBITION
GAME on the title screen, click the Store line on the set-up page. Say in the status file what happens
and why.

**38b. Fix it so the Store and the Inventory open from the Exhibition with no career loaded.** The Store
money, what is owned and what is bought there belong to the Exhibition as section 23 and 28c describe;
they must not need a career save to exist. Buying an item there, going back to the set-up page and
finding it on offer has to work from the title screen's EXHIBITION GAME, start to finish.

**38c. Check Rob's demo save.** The title screen offered only START NEW CAREER. Say plainly whether his
save "ret" is still in the demo's own save folder, unchanged, and whether the title screen is supposed
to offer it (a Continue or Load button). If the save is there and the screen does not offer it, that is
a second fault: fix it. If the save is not there, stop and tell Rob at the top of the status file before
doing anything else. Do not touch the live save.

**38d. Then section 37** (the big Store button), tested the same way: from the title screen, through
EXHIBITION GAME, with no career loaded.

**38e. From now on, every proof of a screen Rob will use starts from the title screen of the installed
demo,** the way he starts, not from a state set up by a script.

Rob has been told not to click START NEW CAREER in the meantime.

## 39. Save and load for the Exhibition (Rob, Thu 3 Dec, 9:14 pm). Built with section 38.

Rob: "we need a save /load button for exhibitions, i know it auto save but how do i load a previous save
that has purchased items on it".

**39a. First, say how it works today.** In the status file, in plain words: where the Exhibition's Store
money and bought items are kept in demo 9, whether they survive closing the game, whether they are tied
to a career save, and what a player who opens the game and clicks EXHIBITION GAME gets. Rob does not know,
and the checker could not tell him.

**39b. What Rob needs: he can always get back to what he bought.**

- **An Exhibition profile** holds his Store money, everything he has bought, his last set-up (teams,
  colours, guest, play mode) and, when 1.3 comes, a competition in progress. It does not need a career.
- **It loads by itself.** Opening EXHIBITION GAME brings back the profile last used, with its items. A
  player who never touches Save or Load loses nothing.
- **It saves by itself** after every purchase and every match (section 27's auto save), and says so on
  screen for a moment ("Saved").
- **A Save button and a Load button on the Exhibition set-up page,** clear and of a size with the Store
  button of section 37. Save writes the profile now. Load opens a list of his profiles to pick from.
- **The profile in use is shown at the top of the page:** its name, the Store money and how many items
  it owns (for example "Rob · $2,000 · 3 of 29").
- **More than one profile** (the checker's suggestion, since two people can now play on one PC; Rob has
  not ruled on the number): up to five, each with a name, so a friend or one of the kids can have their
  own. New, rename and delete are on the Load list; delete asks first.
- With two people playing, the Store money goes to person 1's profile as the page says today, unless Rob
  says otherwise.

**39c. Safety.**

- Exhibition profiles are kept apart from career saves. Loading or deleting a profile never touches a
  career save, and never the live save.
- A profile from an older demo opens in a newer one with nothing lost.
- If what Rob bought in demos 8 and 9 can be found, bring it into his first profile, so he does not
  start again.

**Proof, kept short, from the title screen of the installed demo (38e):** buy an item, close the game,
open it, click EXHIBITION GAME, and the item is there; make a second profile, switch to it and back.

## 40. Where the Store and Load/Save buttons go (Rob, Thu 3 Dec, 9:15 pm). This settles the placing left open in 37a and 39b.

Rob's screenshot of the top of the Exhibition set-up page:
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\rob-screenshots\2026-12-03\03-exhibition-setup-play-line.png`.
It shows the heading "Exhibition Game", its note, and the blue **Play** pill alone on its line.

Rob: "put store and load /save on same line as play but give all 3 pills diffeerent colours".

- **Three pills on the Play line, in this order: Play, Store, Load / Save.** The same height and shape as
  the Play pill is now, each with its small picture and its word.
- **Three different colours,** so they cannot be mistaken for one another. Play stays the blue it is. The
  other two are the checker's suggestion and Rob's to change when he sees them: Store in the game's warm
  orange (the title screen's START NEW CAREER colour), Load / Save in a green or teal. Each must read
  clearly on the page's dark background, and the words on them must be easy to read.
- **Load / Save is one pill.** Pressing it opens a small panel with Save now, Load a profile, and the
  profile list of 39b (new, rename, delete).
- **The Inventory is reached from the Store** (its "Inventory (n of 29)" at the top right, as now), so
  there is no fourth pill. This replaces the separate Inventory button of 37a.
- The profile line of 39b (name, Store money, items owned) sits to the right of the three pills on the
  same line if it fits, or directly under them; it fills the space on that line, which is empty today.
- The small Store line lower down the page may go, now that the pill is the way in.

Everything else in sections 37, 38 and 39 stands.

## 41. Eight Exhibition profiles (Rob, Thu 3 Dec, 9:17 pm)

Rob: "at least 5 profiles, make it 8". This replaces "up to five" in 39b: **up to eight named
Exhibition profiles.** Keep the number a setting. The Load list shows all eight places at once, the
empty ones marked as free, with no scrolling at 1440p or in a small window. Everything else in section
39 stands.

## 42. The three guest voices have lost their accents: test, then remake the 49 (Rob, Thu 3 Dec, 9:30 pm)

Rob listened to one clip of each new voice (`S_walkon_1`, `C_intro_2`, `D_intro_2`) and said: "your french
woman now sounds english, your english woman sounds too toff and the rast dont sound rasta". He chose
tonight's three voices because they have "thicker accents" and "more colour and variation between them".
The clips do not sound like the voices he picked.

The checker read `scripts/elevenlabs-commentary.mjs`: the right three voices were called (Emilie - Pro,
Lizzie - Cockney Character, Denzel Authentic Jamaican Gangster). So the voices are right and what was
done to them is wrong. What the script does to them, any of which may be the cause: Nicole's takes are
sent with the language forced to English; all three use the first 48's model and settings (stability
0.0, style 0.8) and the [excited] / [shouting] tags, which were chosen for Kailey and Hukum.

**42a. Find out, for each of the three voices, what makes it sound the way Rob heard it when he chose
it.** Read each voice's own details from his account (the model its preview was made with, the settings
it recommends, its languages). Do not guess.

**42b. Make a small test set, and nothing else yet.** One line per voice, each made three ways:

| Line | Voice |
|---|---|
| `S_walkon_1`: "Bonjour from the sand! The players are on their way out, and this crowd is ready." | Emilie - Pro (Nicole) |
| `C_intro_2`: "I'm Roxy Calderwood, and I'm told there is no stunt double for commentary." | Lizzie - Cockney Character (Roxy) |
| `D_intro_2`: "Kai Brennock here. I've retired from winning, so today I just watch." | Denzel Authentic Jamaican Gangster (Kai) |

- **Option 1:** the voice as its own preview has it: the model and settings the voice itself recommends,
  no tags, and for Nicole no language forced.
- **Option 2:** tonight's model, but steadier (stability about 0.5, style about 0.3), no tags, and for
  Nicole no language forced.
- **Option 3:** as option 2 with only a light [excited] tag, to see whether a little energy can be had
  without losing the accent.

Nine clips. Level them as the others are. Save them, named so Rob can tell them apart
(`Nicole-option-1.mp3` and so on), in
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\tests-2026-12-03\`, with a short text file
beside them saying exactly what each option used. **Do not put them in the game.** Say in the status
file that they are there and how many characters they used. The checker sends them to Rob to hear.

**42c. Then wait for Rob to pick an option for each voice.** He may pick a different one for each. Only
then remake the 49 guest clips (15 Nicole, 17 Roxy, 17 Kai) with what he picked.

- Nicole speaks the lines in English with her French accent thick; that is what Rob wants. If an option
  makes her speak French, say so; do not use it.
- If none of the three options keeps an accent, say so plainly and stop; do not try more without Rob.

**42d. What does not change:** Kailey's and Hukum's 74 new clips and the first 48 stay exactly as they
are. Tonight's 49 guest clips are kept on file in a dated folder when they are replaced, not thrown
away. The limits of 33a still hold (his account and key, his saved voices only, no purchase; stop if the
credits run short).

**Order:** after section 38 (the Store fault). The test set is small and can be made as soon as there is
a gap.

## 43. The boost pill's light does not read as wearing out and recharging (Rob, Thu 3 Dec, 9:32 pm, playing demo 9)

Rob's screenshot: `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\rob-screenshots\2026-12-03\04-attack-active-pill.png`.
It shows the Attack pill red, reading "ATTACK ACTIVE / 2 pts left", with an unbroken yellow line around
it, and the Defence pill reading "DEFENCE BOOST (Unavailable)".

Rob: "i pressed boost, i expected pink line to retreat showing boost wearing out then extende back again
as it recharges in a different colour".

So section 26b's light, as built, did not show him the boost running down. What he wants to see, in
his order:

1. **While the boost runs, the line around the pill retreats.** It starts as a full ring in the boost's
   own colour (Rob calls it the pink line) and gets shorter as the boost is used up, until it is gone
   when the boost ends. With a 2-point boost it loses half at the end of each boosted point; each loss
   is a clear sweep back along the edge (about half a second), not a blink.
2. **Then it extends back again in a different colour as it recharges.** From empty, a line in a second,
   plainly different colour grows around the pill, a tenth at the end of each point of the 10-point
   rest, each step sweeping in.
3. **When it is full, the pill is ready:** the full ring and the slow pulse of 26b.

To make it readable:

- The part of the ring that has gone is plainly dark, so a half ring looks like a half ring.
- The line is thick enough to see at a glance in a small window and at 1440p.
- The two colours are different enough that nobody mixes up "running down" and "charging up", and both
  differ from the pill's own fill. On the venue's neon as 26b says, if two such colours can be had from
  it; if not, readability wins.
- The words on the pill agree with the ring: "2 pts left", "1 pt left" while it runs; while it rests,
  the points still to go (for example "ready in 7") in place of "(Unavailable)".
- Both pills behave the same way. If the two boosts share one rest, the Defence pill shows the same
  recharge ring while Attack rests, not only the word "Unavailable".

**Say in the status file what demo 9 actually draws** at each stage (pressed, one point in, boost ended,
resting, ready) and why the ring Rob saw was whole with 2 points left, so it is clear whether 26b was
built and hard to see, or not drawing.

**Proof, kept short, from a match on the installed demo:** five pictures of the pill: just pressed, after
one boosted point, just ended, half recharged, ready.

**When:** the next demo, after section 38.

## 44. Rob has heard tonight's guest clips: they are not the voices he chose. Added to section 42. (Rob, Thu 3 Dec, 9:42 pm)

Rob played the three clips the checker sent him from the game's folder (`S_walkon_1.mp3`,
`C_intro_2.mp3`, `D_intro_2.mp3`, all made tonight). His words: "these are the old voices and not the
ones i gave you tonight"; "one should be a cockney, none of them sound cockney"; "i want the new ones in
the game". Earlier: Emilie "retained the french accent more than any other in 11 labs", and the Denzel
voice was "so thick using rasta slang words", while "the guy in the game now is flat".

So either the wrong voices were called, or the right voices were called and what was done to them took
their character away. **Find out which before anything is remade. Do 44a first; it costs no credits.**

**44a. Prove which voices were called.** For each of the three IDs in `scripts/elevenlabs-commentary.mjs`
(S `i6ke7jvmGEVUyV4zjSaT`, C `EQx6HGDYjkDpcli6vorJ`, D `dhwafD61uVd8h85wAZSE`):

- read the voice's record from Rob's account and write in the status file its name, its accent and
  language labels, and its description, word for word;
- say whether that ID was in the script before tonight or was added tonight, and where it came from;
- download the voice's own preview clip from the account, as it is, and save it in
  `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\tests-2026-12-03\` as
  `Emilie-preview-from-account.mp3`, `Lizzie-preview-from-account.mp3` and
  `Denzel-preview-from-account.mp3`. Do not level or change them.

Rob will listen to those three previews. If a preview is the voice he chose, the right voice was called
and the settings are at fault (42b's test set answers that). If a preview is not the voice he chose,
the wrong voice is saved or was found, and Rob will point to the right one.

**44b. Also list every voice in his "Volleyball" collection and in My Voices** with its name and ID, so
it is plain whether two voices share a name.

**44c. Then 42b's nine test clips,** saved in the same folder.

**44d. Rob is playing the installed demo.** Demo 9 was built before any of tonight's clips existed, so
none of the new commentary is in it. He wants the new voices in the game: once he has picked (42c) and
the 49 are remade, they go into the next demo build, and the status file says which demo that is.

Nothing is put in the game from the test folder. Kailey's and Hukum's clips are not touched.

## 45. Five voices, five settings (Rob, Thu 3 Dec, 9:46 pm). A standing rule for the commentary.

Rob: "dont tune my commentators to one voice i want 5 individual voices so 5 indiviodual settings".

- **Each of the five has its own settings in the script:** the model, stability, style, any tags, and
  the language, held per voice (Kailey, Hukum, Nicole, Roxy, Kai). No voice inherits another's. One
  shared block of settings applied to all of them is what this rule ends.
- **Each voice's settings are chosen to keep that voice's own character** as Rob heard it when he picked
  it: Nicole's French accent, Roxy's cockney, Kai's thick Jamaican with his slang, Kailey's and Hukum's
  own sound. Rob chooses by ear from test clips (42b, 44); nothing is chosen for him.
- **The tags are per voice too.** [excited] and [shouting] were written for Kailey and Hukum. A guest
  line gets a tag only if Rob's chosen option for that voice has one.
- **Levelling is the one thing they share,** and it is loudness only: every clip sits at the same level
  under the crowd. Levelling must not change a voice's tone or speed.
- **Kailey and Hukum:** their settings are the first 48's and stay theirs. Their 122 clips are not
  remade unless Rob asks.
- Write the five sets of settings, once chosen, in `LINES.txt` and the recording sheets, one line per
  voice, so the next person does not have to read the script to know them.

This applies to 42b's test set: each option is made with settings suited to that one voice, not one
recipe used three times. In the text file beside the tests, give each clip's exact settings.

## 46. Rob's plan to the Steam release (Thu 3 Dec, 9:49 pm)

Rob: "claude code will build that we do final test and polish tomorrow before packaging to steam, i can
put it on steam sat sun if it ready by then just not monday, otherwise tuesday".

**46a. Tonight (Thu 3 Dec): build everything from this evening, in this order.**

1. Section 38: the Store fault, and Rob's demo save checked.
2. Sections 39, 40, 41: Exhibition profiles (eight), and Play / Store / Load-Save on one line in three colours.
3. Section 37b and 37c: the Store one clear button away wherever players are dressed; every way in listed.
4. Section 43: the boost pill's ring that retreats and then recharges in a second colour.
5. Sections 44, 42, 45: prove which voices were called, save the three previews and the nine test clips,
   and stop there for Rob's ear.
6. Section 36: the Bead necklace, the AI disclosure list.
7. A demo with 1 to 4 and 6 in it (demo 10), installed the usual way with Rob's demo save guarded, proved
   from the title screen of the installed demo (38e), ready for Rob on Friday morning. The status file
   says it is demo 10 and what is in it.

**46b. Overnight tonight: the long tests** of 31c step 5 on the real game's package, capped at three
full runs. Say in the status file where that count stands: the commit of 9:15 pm says runs 1 and 2 were
stopped "in seconds" by the starter-database check. A run stopped at its first check has tested
nothing; say plainly how many full runs have actually been made, and do not start a fourth full one
without Rob.

**46c. Friday 4 Dec: Rob's final test and polish.** He plays demo 10, picks the guests' voice options,
and gives his notes. The 49 guest clips are remade with his picks and go in. His polish notes are built
the same day; anything he marks as able to wait goes on `POLISH-LATER.md`.

**46d. Then the package** (31c step 6, with its checks) **and the private Steam test branch** (step 7).
Ask Rob for his yes before the upload to the private branch. He tries it there as a player would.

**46e. The public swap: Saturday 5 or Sunday 6 Dec if it is ready; never Monday 7 Dec; otherwise
Tuesday 8 Dec.** Only on Rob's yes. "Ready" means all of these, written as a short list at the top of
the status file with a yes or no beside each:

- Rob has played the final demo and said it is right.
- The long tests are clean, and the 1.1.3 save opens in 1.2 with nothing lost.
- The guest voices are the ones Rob chose, and he has heard them in a match.
- The package checks of 31c step 6 are done (nothing that must not ship; the AI disclosure list; the
  Store's testing switch off).
- Rob has tried the private test branch and said yes.

If any line is "no" on Sunday night, it goes on Tuesday. Do not shorten or skip a step to reach the
weekend; Rob's own rule is that a date is a guess, not a deadline.

All standing rules stand: hands off the live save, `main` untouched until Rob says, no upload without his
yes, tests silent and in a small window, long runs overnight.

## 47. Overnight, Thu 3 to Fri 4 Dec: read this first. Rob has gone to bed (9:52 pm).

The checker read the status file as it stood at 9:47 pm. It does not yet mention any of sections 36 to
46, and it describes a chain for tonight (`night5b.sh`: demo 10, then the full harness's run 3, then the
USB copy) built from the state before those sections. This section puts tonight in one order.

**47a. Everything Rob asked for this evening is in sections 36 to 46.** Read them all, in number order,
before building. In short: 36 his answers on the AI list and the Bead necklace; 37 a clear Store button;
38 a FAULT, the Store link sends him to the title screen, and his demo save is to be checked; 39 to 41
Exhibition profiles (eight) with Save and Load; 40 Play, Store and Load / Save on one line in three
colours; 42, 44, 45 the guests' voices are not the ones he chose, five voices get five settings, prove
which voices were called, save the previews and test clips and stop; 43 the boost pill's ring; 46 his
plan to the release.

**47b. Do not spend the full harness's run 3 before tonight's building is done.** Runs 1 and 2 stopped
in seconds at their first check and tested nothing, so run 3 is the only full run there will be. It
must test what will ship. Sections 38 to 43 change the Exhibition, the Store and what is saved
(profiles are new saved data: run the pre-checks, the starter database among them, before the night's
run this time). Order: build 46a's items 1 to 4 and 6, run every pre-check, then run 3.

- If run 3 has already started from the chain when you read this, let it finish and report it as it is;
  do not start another full run. Say plainly that it ran before tonight's changes, and Rob will decide
  in the morning whether one more is made.

**47c. The demo for Rob's morning has tonight's work in it.** If the chain's demo 10 is already built or
installed without sections 36 to 43, leave it, and build the one with them as **demo 11**. The line at
the top of the status file names the one demo Rob is to play and what is in it. Proved from the title
screen of the installed demo (38e), his demo save guarded, the USB copy swapped and checked after.

**47d. The guests' clips now in the game are the ones Rob has rejected.** They stay in for now so the
team can be heard working, but the status file says so in the "which demo" line, so he does not judge
the voices from that demo. The previews and the nine test clips (44a, 42b) are what he judges from.

**47e. Hold for Rob, as always:** no upload of any kind, `main` untouched, the live save untouched. If
his demo save is not where it should be (38c), stop and put that at the top of the status file.

**47f. One thing the checker will show Rob in the morning, not to be changed:** the win rates of 31c
step 5 (measured, his to rule on), and the oddity you noted that on Hard, Full aids win less than Some
or Off.

**In the morning the status file should open with:** which demo to play; the five "ready" lines of 46e
with yes or no; what was built overnight, what failed, what is left; and any question for Rob.
