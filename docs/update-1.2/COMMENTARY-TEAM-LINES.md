# 1.2 commentary team: new lines for Rob to record (written 28 Nov 2026)

**Recorded, 3 Dec 2026 (section 35).** All 57 lines are now clips in the game's folder, made with Rob's ElevenLabs key by `scripts/elevenlabs-commentary.mjs`. The voices are those Rob named in section 35a, found in his account by name: Nicole = Emilie - Pro (speaking English), Roxy = Lizzie - Cockney Character, Kai = Denzel Authentic Jamaican Gangster; the hand-overs are Kailey's and Hukum's own voices. They replace the voices of Rob's four samples below, which stay on file. Levelled to the 48's loudness; the court plays them by `TEAM.json`. Proof: `docs/update-1.2/proof/35/`.

**Five voices, five settings (section 45, Rob 3 Dec): each voice its own model, settings, language and tags in scripts/elevenlabs-commentary.mjs; only the levelling (loudness) is shared.**
- Kailey (A): eleven_v4, stability 0.0, style 0.8, similarity 0.75, speaker boost; [shouting] for a block, point, rally, ace, match point, match won, [excited] for the rest.
- Hukum (B): eleven_v4, stability 0.0, style 0.8, similarity 0.75, speaker boost; [shouting] for a block, point, rally, ace, match point, match won, [excited] for the rest.
- Nicole (S, Emilie - Pro): not chosen yet (44: Rob picks by ear). Her 15 clips here were made on eleven_v4, stability 0.0, style 0.8, similarity 0.75, English, [excited] for the big moments; Rob turned them down.
- Roxy (C, Lizzie - Cockney Character): not chosen yet (44). Her 17 clips here: the same settings as Nicole's; turned down.
- Kai (D, Denzel Authentic Jamaican Gangster): not chosen yet (44). His 17 clips here: the same settings as Nicole's; turned down.

The team Rob confirmed on 28 Nov: the two resident commentators, **Kailey** and **Hukum**; a **sideline
reporter**, French, on the sand; and a **celebrity guest**, one of two, **Roxy Calderwood** or **Kai Brennock**.

This file holds the lines for the three new voices, and the few hand-over lines the residents need.
The residents' existing lines (48 recorded, 42 written in `COMMENTARY-NEW-LINES.md`) are unchanged.

**File names.** `A` = Kailey, `B` = Hukum (as now). New: `S` = the sideline reporter, `C` = Roxy, `D` = Kai.
Claude Code: if the court's naming needs a different form, rename them here and keep this file as the one
recording sheet.

**Rob's voice samples** are in `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\`:
- `sample-2-jamaican-wah-gwaan.mp3`: **Kai Brennock** (Rob, 28 Nov: "Kai is the Jamaican voice").
- `sample-1-english-and-what-a-moment.mp3`: **Roxy Calderwood**, as the other of the two celebrity samples.
- `sample-3-french-et-quel-moment.mp3` and `sample-4-sideline-french-voice-in-english.mp3`: **Nicole Dupont**,
  the same French voice speaking French and then English.
Sample 1 is about 8 dB quieter than the others: level every clip to the existing clips' loudness.

The sideline reporter is **Nicole Dupont** (Rob's name for her, 28 Nov). Her name is spoken in four of the
hand-over lines below.

Every line is short on purpose: it has to fit between points. The few French words are for flavour only.
The celebrity lines are written in plain English: the accent comes from the voice Rob picked.

## Nicole Dupont, the sideline reporter (S): breaks only

| File | When | Line |
|---|---|---|
| `S_walkon_1.mp3` | walk-on | Bonjour from the sand! The players are on their way out, and this crowd is ready. |
| `S_walkon_2.mp3` | walk-on | I'm right beside the court, and I can tell you, the sand is hot and so is the mood. |
| `S_walkon_3.mp3` | walk-on | Both pairs look relaxed down here. That will not last long! |
| `S_setend_1.mp3` | a set ends | That's the set! You could feel that one coming from down here. |
| `S_setend_2.mp3` | a set ends | Set over, and the winners barely look out of breath. Incroyable. |
| `S_setend_3.mp3` | a set ends | One set done. I can hear the losing pair talking it over, and they are not happy. |
| `S_drinks_1.mp3` | drinks break | Time for a drink. Believe me, they need it out here. |
| `S_drinks_2.mp3` | drinks break | A quick drink, a quick word, and then we go again. |
| `S_decider_1.mp3` | before a deciding set | One set each! Down here nobody is sitting any more. |
| `S_band_1.mp3` | the band shot | And the band is keeping this beach moving. I love it! |
| `S_weather_1.mp3` | wind or rain | The wind is picking up down here. That ball is going to dance. |
| `S_night_1.mp3` | night match | Under the lights tonight, and it looks magnifique from the sand. |
| `S_matchwon_1.mp3` | match won | It's over! The winners are hugging right in front of me! |
| `S_matchwon_2.mp3` | match won | What a finish! I'm going to try to grab a word with the winners. |
| `S_matchwon_3.mp3` | match won | That's the match! Back to you in the booth. Merci! |

## Roxy Calderwood, celebrity guest (C)

Film star: "The Dog or Him?" and "Sabotage 3: We Didn't See It Coming". Funny, a bit theatrical, knows little
about volleyball and says so.

| File | When | Line |
|---|---|---|
| `C_intro_1.mp3` | walk-on | Thank you for having me! I've done my own stunts, but I have never done this. |
| `C_intro_2.mp3` | walk-on | I'm Roxy Calderwood, and I'm told there is no stunt double for commentary. |
| `C_ace_1.mp3` | ace | Ooh! Nobody moved! I've seen fight scenes with less of a knockout. |
| `C_ace_2.mp3` | ace | An ace! That is what I call a clean take. |
| `C_block_1.mp3` | block | Denied! That's a door slammed right in her face. |
| `C_block_2.mp3` | block | What a block! I felt that one from up here. |
| `C_error_1.mp3` | error | Oh, that's a blooper. That one goes on the reel. |
| `C_error_2.mp3` | error | Long! We've all missed our mark, darling. |
| `C_rally_1.mp3` | long rally | This rally has gone on longer than my last film! |
| `C_rally_2.mp3` | long rally | I'm exhausted just watching. Somebody yell cut! |
| `C_setpoint_1.mp3` | set point | Set point? Now this is a cliffhanger. |
| `C_matchpoint_1.mp3` | match point | Match point. I can't look. I'm looking. |
| `C_comeback_1.mp3` | comeback | They're back in it! Now that is a plot twist. |
| `C_film_1.mp3` | any quiet moment | You know, in "The Dog or Him?" I picked the dog. Today I'm picking the pair in front. |
| `C_film_2.mp3` | any quiet moment | "Sabotage 3: We Didn't See It Coming". Much like that last serve. |
| `C_matchwon_1.mp3` | match won | And that's a wrap! What a performance! |
| `C_matchwon_2.mp3` | match won | Roll the credits! I want a sequel! |

## Kai Brennock, celebrity guest (D)

Retired champion from another sport. Warm, confident, talks like someone who has won big finals.

| File | When | Line |
|---|---|---|
| `D_intro_1.mp3` | walk-on | Good to be here! Different sport, same butterflies. I know that feeling well. |
| `D_intro_2.mp3` | walk-on | Kai Brennock here. I've retired from winning, so today I just watch. |
| `D_ace_1.mp3` | ace | Ace! When you're in that zone, you don't even hear the crowd. |
| `D_ace_2.mp3` | ace | Clean as you like. That's a champion's serve. |
| `D_block_1.mp3` | block | Big block! That's pure timing, and you can't teach it. |
| `D_block_2.mp3` | block | She read that early. That's hours of training right there. |
| `D_error_1.mp3` | error | Shake it off. Every champion has missed one like that. |
| `D_error_2.mp3` | error | Out. The next point is the only one that matters now. |
| `D_rally_1.mp3` | long rally | Look at the legs on these players! That's real fitness. |
| `D_rally_2.mp3` | long rally | Whoever wants it more wins this rally. Simple as that. |
| `D_setpoint_1.mp3` | set point | Set point. This is where you find out who's got the nerve. |
| `D_matchpoint_1.mp3` | match point | Match point. Breathe. One more good one. |
| `D_comeback_1.mp3` | comeback | Never count a fighter out. I love to see this. |
| `D_past_1.mp3` | any quiet moment | In my day I'd have been icing my knees by now. These two look fresh. |
| `D_past_2.mp3` | any quiet moment | I'll be honest, sand is harder than it looks. I've tried it. Once. |
| `D_matchwon_1.mp3` | match won | That's how you close it out! Respect to both pairs. |
| `D_matchwon_2.mp3` | match won | Winners! Enjoy it. That feeling never gets old. |

## The residents' hand-over lines

| File | Voice | When | Line |
|---|---|---|---|
| `A_tosideline_1.mp3` | Kailey | before a sideline line | Let's go down to Nicole on the sand. |
| `A_tosideline_2.mp3` | Kailey | before a sideline line | Nicole Dupont is courtside for us. Nicole? |
| `B_tosideline_1.mp3` | Hukum | before a sideline line | What's it like down there, Nicole? |
| `B_fromsideline_1.mp3` | Hukum | after a sideline line | Thanks, Nicole. |
| `A_guest_roxy_1.mp3` | Kailey | walk-on, Roxy in the booth | And joining us today, film star Roxy Calderwood! |
| `A_guest_kai_1.mp3` | Kailey | walk-on, Kai in the booth | And with us today, a champion in his own right, Kai Brennock! |
| `B_guest_react_1.mp3` | Hukum | after a guest line | Ha! Couldn't have put it better myself. |
| `B_guest_react_2.mp3` | Hukum | after a guest line | And that's why we invited you. |

**Count:** 15 sideline, 17 Roxy, 17 Kai, 8 resident hand-overs: 57 new lines.
