# Sections 44a, 44b and 42b/44c (with 45): which voices were called, and the nine test clips

Made 3 Dec 2026, 9:48 to 9:50 pm, in a second Claude Code session, with Rob's ElevenLabs key (read at run
time from `Downloads\11labs api.txt`, never printed or written). Everything below is in
`C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\voices\tests-2026-12-03\`. **Nothing from that folder
is in the game.** Kailey's and Hukum's clips were not touched.

## The answer in one line

**The right three voices were called.** The three IDs in the script are the three voices in Rob's
"Volleyball" collection, named as he named them, and no other voice in his account shares a name with
them. So what was done to the voices is at fault, not which voices: 42b's test set is the way to find
the fix, and Rob's ear decides.

What the records show about the cause (read from the account, not guessed):

- **Nicole (Emilie - Pro):** her record verifies her for **English with a French accent ("en-french")
  only on `eleven_turbo_v2_5` and `eleven_flash_v2_5`**. On `eleven_v4`, the model tonight's clips used,
  she is verified for French only. Her only other English entry is `eleven_multilingual_v2`, and that
  one is labelled **"en-british"**. Tonight's clips were `eleven_v4` with `language_code: "en"` forced:
  English on a model that has no French-accented English for her. That fits "your french woman now
  sounds english".
- **Roxy (Lizzie) and Kai (Denzel):** both are verified on `eleven_v4` for their own accents (British;
  Jamaican). Tonight's settings were stability 0.0 (the "Creative" end, which wanders furthest from the
  voice) and style 0.8, chosen for Kailey and Hukum. Their own records recommend stability 0.5 and
  style 0.
- **Kai's slang:** the voice reads the words it is given. Rob heard Denzel "so thick using rasta slang
  words": the slang comes from the text, and Kai's lines are written in plain English. If Rob wants
  slang in Kai's mouth, his lines need rewriting. That is Rob's call; nothing was changed.

## 44a. The three voices' records, word for word

### S: Nicole Dupont: `i6ke7jvmGEVUyV4zjSaT`

- **Name:** Emilie - Pro
- **Labels:** language `fr`, accent `parisian`, gender `female`, age `young`, use case `narrative_story`,
  descriptive `cute`. Shown as French, Parisian.
- **Description:** "A crisp, professional studio-grade female voice speaking fluent French with a natural
  Parisian accent. Her theatrical background shines through in her impeccable diction, articulate
  phrasing, and subtle, expressive emotional range. The tone is sophisticated, clear, and engaging,
  completely free of background noise or room echo. Perfectly suited for artistic narration, high-end
  storytelling, or dramatic voiceovers."
- **Her own settings:** stability 0.5, similarity 0.75, style 0, speed 1, speaker boost on.
- **English entries in her record:** `en-french` on `eleven_turbo_v2_5` and `eleven_flash_v2_5`;
  `en-british` on `eleven_multilingual_v2`. French (Parisian) on every model, `eleven_v4` included.

### C: Roxy Calderwood: `EQx6HGDYjkDpcli6vorJ`

- **Name:** Lizzie - Cockney Character
- **Labels:** language `en`, accent `british`, gender `female`, age `middle_aged`, use case
  `conversational`, descriptive `rough`. Shown as English, British.
- **Description:** "A cheerful, energetic London Estuary/Cockney British accent. Inspired by Tracer from
  Overwatch, Eastenders and The Only Way Is Essex. Recorded by Global Artist in a professional studio."
- **Her own settings:** stability 0.5, similarity 0.75, style 0, speed 1, speaker boost on.
- **English entries:** British (en-GB) on every model, `eleven_v4` included; also `en-yorkshire` on
  `eleven_turbo_v2_5` and `eleven_multilingual_v2`.

### D: Kai Brennock: `dhwafD61uVd8h85wAZSE`

- **Name:** Denzel Authentic Jamaican Gangster (its library listing is "Denzel - Jamaican, Raspy, and
  Deep")
- **Labels:** language `en`, accent `jamaican`, gender `male`, age `middle_aged`, use case
  `narrative_story`, descriptive `confident`. Shown as English, Jamaican.
- **Description:** "Authentic West Indian, Jamaican, Raspy Voice with a slight Edgy Rasta, Caribbean
  Island Vibe. Rough, Gangsta voice. Great for video games, cartoons and YouTube animation videos. Denzel
  is great for storytelling, gangster tales and mob stories."
- **His own settings:** stability 0.5, similarity 0.75, style 0, speed 1, speaker boost on.
- **English entries:** Jamaican (en-JM) on every model, `eleven_v4` included; also "other" (en-US) on
  `eleven_multilingual_v2`, `eleven_turbo_v2_5`, `eleven_flash_v2_5`.

### Where the IDs came from

None of the three was in the script before tonight. All three were added in commit `60ed843e`
(3 Dec, 9:11 pm, section 35). The other session found them by name in Rob's account through the API,
one match each (`proof/35/clips-made.txt`). Before that the script knew only Kailey and Hukum.

### The previews, saved as downloaded (not levelled or changed)

| File | What it is |
|---|---|
| `Emilie-preview-from-account.mp3` | her main preview: **French**, Parisian |
| `Emilie-english-preview-from-account.mp3` | her own English preview from her record, verified as English with a French accent (`eleven_turbo_v2_5`). Added because her main preview is in French. |
| `Lizzie-preview-from-account.mp3` | her main preview |
| `Denzel-preview-from-account.mp3` | his main preview |

Lizzie's and Denzel's main previews are one recording shared by every model, so their records do not
say which model made them. The full records are in `voice-records-from-account.json` in the same folder.

## 44b. Every voice in Rob's account

His "Volleyball" collection (`zogVwKEQxINblZ0duYqK`, the only collection in the account) holds five
voices: Emilie - Pro, Lizzie - Cockney Character, Denzel Authentic Jamaican Gangster, Hukum – Sports
Commentary: High energy, Kailey. **My Voices holds 71 voices. No two have the same name.** (The two
"Chris" voices have different full names.)

| Name in My Voices | ID | Type | Language | Accent | In "Volleyball" |
|---|---|---|---|---|---|
| Mathilde - Expressive and Rich | `6DxNjjgC78TfjXZkyocP` | professional | fr | standard |  |
| Manon Voix française spontanée sérieuse | `m5U7XCsc8v988k2RJAqN` | professional | fr | standard |  |
| Emilie - Pro | `i6ke7jvmGEVUyV4zjSaT` | professional | fr | parisian | yes |
| Lison - Seductive & soft French accent | `CKfuQaJKfvUG2Wtrda3Y` | professional | en | french |  |
| Louise - Warm British Narrator | `2ugvVLQl89nb7p7DL165` | professional | en | cockney |  |
| Ellen London accent - contradictions | `wvy9cZf97unambpU8hFd` | professional | en | british |  |
| Lizzie - Cockney Character | `EQx6HGDYjkDpcli6vorJ` | professional | en | british | yes |
| Ria - Warm & Welcoming British Voice | `nVNTDFWUnYkCOXkCfwNc` | professional | en | british |  |
| Sam | `EJK3pY5fRVplPlfWhOXD` | professional | en | british |  |
| Chanel - Composed, Energetic & Friendly | `uO2qImlncuC6UpLz8UZU` | professional | en | british |  |
| Mia - Confident, Sharp, Energitic | `6M6w154nmTpnBXJmNrnz` | professional | en | american |  |
| Leslie - Confident & Friendly | `nDLCa8dgpluumuIvnoS2` | professional | en | american |  |
| Lotte - Smoky, Intimate & Contemporary | `hashjWqo259Nci39AnhH` | professional | en | american |  |
| Hailey | `JaTIvIdCTgQ8y41GSR7d` | professional | en | american |  |
| Rachel | `or4EV8aZq78KWcXw48wd` | professional | fr | standard |  |
| marina viva muse | `1hIScOW98xkqE5ttC10C` | professional | en | french |  |
| Sylvie -  Natural French accent | `dTmTLshIypwp08eftJH6` | professional | en | french |  |
| Nathalie  fresh clear soft French Native | `6COmvtjXbPPyANlFAo0z` | professional | en | french |  |
| Chloé - French girl | `xNtG3W2oqJs0cJZuTyBc` | professional | en | french |  |
| Clara Dupont | `glDtoWIoIgk38YbycCwG` | professional | fr |  |  |
| Alicia | `sQfOhaIRbFZ7R8bP1x9f` | professional | fr | standard |  |
| Harmonie | `obmcfXCePmPgsNsLIWIj` | professional | fr | standard |  |
| The Bushman | `QD0DF22O6Twznwp3J7yr` | professional | en | jamaican |  |
| Denzel Authentic Jamaican Gangster | `dhwafD61uVd8h85wAZSE` | professional | en | jamaican | yes |
| Annakay - Jamaican, Bright, Young, Storytelling, Narrator | `RRIjxt3K1iKEkfsLGRXU` | professional | en | jamaican |  |
| donovan wilson | `GLpuYaUYNnusyOVvP3PM` | professional | en | jamaican |  |
| Andre | `FQgUPi4jH6bRiCxESMYg` | professional | en | jamaican |  |
| Uncle Rio Voice | `RwxnXycZivqX0ua10Yoh` | professional | en | jamaican |  |
| Kenzo - Confident & Corporate | `Qu3uMu74Tba3WUqfGya8` | professional | en | south african |  |
| Mapendo  - Confident, warm,  approachable | `dOqxOZEisn8SiUH1dPCC` | professional | en | south african |  |
| Olaniyi Victor - A warm, calming African voice with a rich Lagos Nigerian accent | `U7wWSnxIJwCjioxt86mk` | professional | en | nigerian |  |
| Victor Hopo - Conversational African Voice | `neMPCpWtBwWZhxEC8qpe` | professional | en | nigerian |  |
| De-Prince | `kIdaq3mPZbYm2kpFTtYI` | professional | en | nigerian |  |
| Ifeoma - Bright, Friendly Tutor | `yvZYgGQRqLg9Q8UIL7VX` | professional | en | nigerian |  |
| Chinedu - Warm Nigerian Ad Voice | `FwuHn0Eo7p0DRprtUd4I` | professional | en | nigerian |  |
| Shaurya - Energetic Commentator | `URgDTjqBVr48zeu6FETI` | professional | en | indian |  |
| Raju – High Energy Football Commentary | `jAUbTDuEGvdxrWhSe9eR` | professional | en | indian |  |
| Chris - Sports Commentator - Energetic - Male -English | `Anr9GtYh2VRXxiPplzxM` | professional | en | indian |  |
| Hukum – Sports Commentary: High energy | `CSyG9YhQsyznH6ETWS8Q` | professional | en | indian | yes |
| Kailey | `h1nUqvAFfvrCaHydX12x` | professional | en | australian | yes |
| Dayo | `zwbf3iHXH6YGoTCPStfx` | professional | en | nigerian |  |
| Charlotte - British Female | `9rh371MqHF5jaDZ7VPvk` | professional | en | british |  |
| Emma - Young American Female | `8nrCzpcW3j4By5SgCxTv` | professional | en | american |  |
| Paul K — French Ad & Trailer Voice | `ecxPjiGTvAfpGEams6ec` | professional | fr | standard |  |
| Nonno Ben - Passionate grandfather - use slow speed! | `w3aQQZqtgGo2o2fsmvQ2` | professional | it | standard |  |
| Amelia - young and enthusiastic | `ZF6FPAbjXT4488VcRRnw` | professional | en | british |  |
| Joseff Novak - Calm and Professional | `3TStB8f3X3To0Uj5R7RK` | professional | en | american |  |
| Guillaume - Narrator | `ohItIVrXTBI80RrUECOD` | professional | fr | standard |  |
| Knox Dark - Serious, Deep, and Steady | `dPah2VEoifKnZT37774q` | professional | en | american |  |
| Jessica Anne Bogart - A VO Professional; now cloned! | `lxYfHSkYm1EzQzGhdbfc` | professional | en | american |  |
| Bella - Professional, Bright, Warm | `hpp4J3VqNfWAUOO0d1Us` | premade | en | american |  |
| Roger - Laid-Back, Casual, Resonant | `CwhRBWXzGAHq8TQ4Fs17` | premade | en | american |  |
| Sarah - Mature, Reassuring, Confident | `EXAVITQu4vr4xnSDxMaL` | premade | en | american |  |
| Laura - Enthusiast, Quirky Attitude | `FGY2WhTYpPnrIDTdsKH5` | premade | en | american |  |
| Charlie - Deep, Confident, Energetic | `IKne3meq5aSn9XLyUdCD` | premade | en | australian |  |
| George - Warm, Captivating Storyteller | `JBFqnCBsd6RMkjVDRZzb` | premade | en | british |  |
| Callum - Husky Trickster | `N2lVS1w4EtoT3dr4eOWO` | premade | en | american |  |
| River - Relaxed, Neutral, Informative | `SAz9YHcvj6GT2YYXdXww` | premade | en | american |  |
| Harry - Fierce Warrior | `SOYHLrjzK2X1ezoPC6cr` | premade | en | american |  |
| Liam - Energetic, Social Media Creator | `TX3LPaxmHKxFdv7VOQHJ` | premade | en | american |  |
| Alice - Clear, Engaging Educator | `Xb7hH8MSUJpSbSDYk0k2` | premade | en | british |  |
| Matilda - Knowledgable, Professional | `XrExE9yKIg1WjnnlVkGX` | premade | en | american |  |
| Will - Relaxed Optimist | `bIHbv24MWmeRgasZH58o` | premade | en | american |  |
| Jessica - Playful, Bright, Warm | `cgSgspJ2msm6clMCkdW9` | premade | en | american |  |
| Eric - Smooth, Trustworthy | `cjVigY5qzO86Huf0OWal` | premade | en | american |  |
| Chris - Charming, Down-to-Earth | `iP95p4xoKVk53GoZ742B` | premade | en | american |  |
| Brian - Deep, Resonant and Comforting | `nPczCjzI2devNBz1zQrb` | premade | en | american |  |
| Daniel - Steady Broadcaster | `onwK4e9ZLuTAKqWW03F9` | premade | en | british |  |
| Lily - Velvety Actress | `pFZP5JQG7iQjIQuC4Bku` | premade | en | british |  |
| Adam - Dominant, Firm | `pNInz6obpgDQGcFmaJgB` | premade | en | american |  |
| Bill - Wise, Mature, Balanced | `pqHfZKP75CvOlQylNhV4` | premade | en | american |  |

## 42b / 44c. The nine test clips (section 45: settings chosen per voice)

`Nicole-option-1.mp3` to `Kai-option-3.mp3`, nine clips in all, levelled as the game's clips are. That
means gain only, speech at -18 dBFS and peaks under -1 dBFS, with tone and speed unchanged. Each clip's
exact settings are in `WHAT-EACH-OPTION-USED.txt` beside them. No language was forced on any clip.

| Voice | Option 1 | Option 2 | Option 3 |
|---|---|---|---|
| Nicole (Emilie) | `eleven_turbo_v2_5`, her own settings (0.5 / 0.75 / style 0), no tag. The model her record verifies for English with a French accent. | `eleven_v4`, stability 0.55, style 0.2, no tag | as 2, with [excited] |
| Roxy (Lizzie) | `eleven_turbo_v2_5`, her own settings, no tag | `eleven_v4`, stability 0.45, style 0.4 ("cheerful, energetic"), no tag | as 2, with [excited] |
| Kai (Denzel) | `eleven_turbo_v2_5`, his own settings, no tag | `eleven_v4`, stability 0.55, similarity 0.85, style 0.3 (to hold the "raspy"), no tag | as 2, with [excited] |

**Characters:** 241 billed for eight clips (ElevenLabs' character-cost header). Nicole's option 1 was
billed in a first run that stopped at the MP3 step before it wrote down the count; its text is 81
characters, and a turbo take of a line that length billed about 16. Nine clips in all, about 257
characters.

Nobody has listened to them yet. **Stopped here for Rob's ear (42c):** pick an option per voice; the 49
are remade only after that. If no option keeps an accent, say so and nothing more is tried without Rob.
