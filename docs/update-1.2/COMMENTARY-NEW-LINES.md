# 1.2 B4: new commentary lines for Rob to record

**Recorded, 3 Dec 2026 (section 35).** Every line in this file is now a clip in the game's folder, made with Rob's ElevenLabs key by `scripts/elevenlabs-commentary.mjs` (Kailey and Hukum, the 48's voices and settings), levelled to the 48's loudness and listed in `LINES.txt`. What was made, the characters used and each take's length: `docs/update-1.2/proof/35/clips-made.txt`. What follows is kept as it was written, for the record; where it says nothing is recorded yet, that was before 3 Dec.

**Five voices, five settings (section 45, Rob 3 Dec): each voice its own model, settings, language and tags in scripts/elevenlabs-commentary.mjs; only the levelling (loudness) is shared.**
- Kailey (A): eleven_v4, stability 0.0, style 0.8, similarity 0.75, speaker boost; [shouting] for a block, point, rally, ace, match point, match won, [excited] for the rest.
- Hukum (B): eleven_v4, stability 0.0, style 0.8, similarity 0.75, speaker boost; [shouting] for a block, point, rally, ace, match point, match won, [excited] for the rest.
- Nicole (S, Emilie - Pro): not chosen yet (44: Rob picks by ear). Her 15 clips here were made on eleven_v4, stability 0.0, style 0.8, similarity 0.75, English, [excited] for the big moments; Rob turned them down.
- Roxy (C, Lizzie - Cockney Character): not chosen yet (44). Her 17 clips here: the same settings as Nicole's; turned down.
- Kai (D, Denzel Authentic Jamaican Gangster): not chosen yet (44). His 17 clips here: the same settings as Nicole's; turned down.

The court now says what really happened: an ace, an error, a comeback, set point, match point, the walk-on, and the match won.

**What exists today.** The existing 48 clips cover 8 kinds of play: serve, dig, set, spike, block attempt, block, point and rally. They are still used, as before.

**What is missing.** The 42 lines below are written, and the court is ready for them, but nothing has been recorded. Per the brief, no audio was made for them.

**Until Rob records them, nothing breaks:**
- A point that ends in one of these ways says one of the existing **point** lines, as every point did before.
- The walk-on says nothing.
- Once a clip is in the folder under its file name, it plays. No code change is needed.

**Where the clips go:** `artifacts/beach-volleyball/public/unity-build/StreamingAssets/commentary/`, as MP3, beside the existing 48.

**Voices.** The same as `LINES.txt`: ElevenLabs, A = Kailey, B = Hukum, eleven_v4, stability 0.0, style 0.8. Use [excited] or [shouting] as the existing point, block and rally lines do; [shouting] suits ace, match point and match won.

**When each is said:**

| Kind | When the court says it |
|---|---|
| ace | a serve nobody on the other side touched |
| error | the point was lost by a mistake: out, into the net, four hits, a double contact, a service or attack error |
| comeback | a pair that was 3 or more behind in this set draws level or takes the lead (once per set for each pair) |
| setpoint | after a point, the next point can end the set |
| matchpoint | after a point, the next point can end the match |
| walkon | as the players walk on before the first serve |
| matchwon | the last point of the match |

If more than one fits, the court picks one in this order: match won, comeback, ace, block, match point, set point, error, point.

## Kailey (A)

| File | Line |
|---|---|
| `A_ace_1.mp3` | Ace! Nobody laid a hand on it! |
| `A_ace_2.mp3` | Service ace! Right on the line! |
| `A_ace_3.mp3` | Ace! She found the gap perfectly! |
| `A_error_1.mp3` | Oh no, that one's gone long! |
| `A_error_2.mp3` | Into the net! A costly error! |
| `A_error_3.mp3` | An unforced error, and that's a gift! |
| `A_comeback_1.mp3` | They were behind, and now they've fought back level! |
| `A_comeback_2.mp3` | What a comeback! The momentum has swung! |
| `A_comeback_3.mp3` | From three down, they've clawed their way back! |
| `A_setpoint_1.mp3` | Set point! |
| `A_setpoint_2.mp3` | One more point and the set is theirs! |
| `A_setpoint_3.mp3` | Set point! The pressure is on now! |
| `A_matchpoint_1.mp3` | Match point! |
| `A_matchpoint_2.mp3` | One point from victory! |
| `A_matchpoint_3.mp3` | Match point! Can they finish it? |
| `A_walkon_1.mp3` | Here come the teams! Welcome to the beach! |
| `A_walkon_2.mp3` | The players are out, and the crowd is ready! |
| `A_walkon_3.mp3` | What an atmosphere for this one! |
| `A_matchwon_1.mp3` | And that's the match! What a performance! |
| `A_matchwon_2.mp3` | Game, set and match! |
| `A_matchwon_3.mp3` | They've done it! The match is theirs! |

## Hukum (B)

| File | Line |
|---|---|
| `B_ace_1.mp3` | An ace! That serve was unplayable! |
| `B_ace_2.mp3` | Clean ace! The receiver never moved! |
| `B_ace_3.mp3` | Ace! What a weapon that serve is! |
| `B_error_1.mp3` | Out! She overcooked it! |
| `B_error_2.mp3` | That's a mistake they'll want back! |
| `B_error_3.mp3` | An error hands them the point! |
| `B_comeback_1.mp3` | Here comes the comeback! |
| `B_comeback_2.mp3` | They just won't go away! |
| `B_comeback_3.mp3` | The fightback is on! Listen to this crowd! |
| `B_setpoint_1.mp3` | Set point coming up! |
| `B_setpoint_2.mp3` | They can close out the set right here! |
| `B_setpoint_3.mp3` | Big moment! Set point! |
| `B_matchpoint_1.mp3` | Match point, and the crowd is on its feet! |
| `B_matchpoint_2.mp3` | They're serving for the match! |
| `B_matchpoint_3.mp3` | This is it! Match point! |
| `B_walkon_1.mp3` | A big welcome for both pairs! |
| `B_walkon_2.mp3` | They're walking out to a great reception! |
| `B_walkon_3.mp3` | Let's get this match under way! |
| `B_matchwon_1.mp3` | Victory! Listen to that crowd! |
| `B_matchwon_2.mp3` | That's it! A brilliant win! |
| `B_matchwon_3.mp3` | Match over! What a way to finish! |

"They're serving for the match" is always true when it is said: under rally scoring, the pair that has just reached match point won the last point, so it serves next.

## Section 33d (Rob, 3 Dec 2026): 24 more lines, so Kailey and Hukum repeat less

A 4th and 5th line for each resident on the six kinds heard most. Written by the checker; Rob may change any. The court has them (`CommentaryLines.cs`) and says one only once its clip is in the folder; until then it picks from lines 1 to 3 as before. The court never picks the line the same voice said last for that kind, and never says `B_point_4` for an ace or an error. Tags as the kind's existing lines: [excited] for serve, dig, set and spike, [shouting] for point and rally. These go into `LINES.txt` when their clips are made, not before: the court asks for every clip `LINES.txt` lists, and a listed clip that is missing once stopped the court at the walk-on.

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
