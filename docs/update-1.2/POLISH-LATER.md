# 1.2: polish later (section 19)

Things that work but could be better, one line each, kept for stage 5 (testing and polishing). Broken things are
fixed when found, not listed here.

## The scene (section 14)
- The baked sand (`scripts/sand-bake-14.py`) still shows a faint grid every 3.1 m on wide flat sand seen from high up; from the match views it reads as varied sand.
- The TV look shows 11 to 12% open beach sand (oceania 11.6%, the desert 11.2%, the cove 12.0%) against 14a's "under a tenth": it is the beach between the open end and the water, which 14a also asks for. Rob to say which rule wins.
- View 4 (high sideline) is 9 to 11% bare ground in every venue: more planting by the open end's corners would bring it down.
- The date palm (14g): Rob's palm22 stands in and does not read as a date palm (on Rob's Tripo list in the status file); the hotel plants set's Canary Island date palm (14h) not yet cut down to a grove's count.
- The hotel plants set, the fishing boat, the resort (.skp) and the LA beach (.blend) from 14h: not yet tried in Unity.
- 20a: the cove's Hipernt pines are sparse by design (their needles fill a quarter of the picture): from the wide picture the headlands read thin.
- 20a: the bay's far-shore towers are small from view 1 (the big screen covers the left of the open end); the TV look and the wide picture show them.
- 20a: Rob's overwater bungalow model is itself a cluster; four copies read as one mass from the wide picture.
- 20a: the open-end row (screen, shop, stage, van) is the same in every venue, as Rob laid it out; each venue shows itself round and beyond it (sand, umbrellas, landmark).
- 20b: the hands reach for the ball by a simple two-bone reach after the animation; extreme reaches (a dive, a stretch) can bend an elbow oddly: check in the close-ups and replays.
- 15h: the setter's hands stop short of a high ball, and the spiker meets the ball below her raised arm (the clip's jump height): `proof/20b/15h-set.jpg`, `15h-hit.jpg`.
- Demo 7: the TV look in a 1280 x 720 window drops 128 frames in 60 s past 33 ms (demo 6: 14); full screen at 2560 x 1440 view 1 holds 17.2 to 17.5 ms median, 95th under 20 ms in every venue (`proof/demo7/frametime/views.md`).

## Speed (Rob, section 29 item 5, 3 Dec: "leave it as it is"; for step 6 or after)
- Demo 7b, full screen at 2560 x 1440 on the RTX 5080, High, view 1, rally frames: 16.3 to 16.8 ms median in every venue (95th 17.7 to 18.7), about 3 ms over the 13.5 ms budget (`proof/demo7b/frametime/views.md`). The 90 m shadows cost about 0.1 ms and stay.
- Demo 8 in a 1280 x 720 window, TV look: 55.9 frames a second, 17.6 ms median, 70 frames of 3,352 past 33 ms in 60 s.
- The likeliest cost (11a, 29 Nov, not re-measured): about 500,000 vertices skinned on the CPU a frame (the band and the four players most of it) and 76 animators. Getting under 13.5 would trade something seen (a lighter band at a distance, fewer moving people in the crowd); Rob has not noticed lag, so nothing seen is traded.
