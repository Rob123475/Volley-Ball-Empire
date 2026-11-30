# 1.2 section 14: Rob's free packs, checked (14f item 3, 14g, 14h)

Checked on Mon 30 Nov 2026 from the Asset Store cache (`%APPDATA%\Unity\Asset Store-5.x`, 78 packages) without
importing anything. Each package was read as the archive it is (a tar of one folder per asset), and for each:
its files, prefabs, models, textures and materials; which shader the materials use (Standard = the Built-in
pipeline, so converted before use; URP Lit = ready); and whether each colour texture is seamless. The seam
test compares the jump across the wrap (last column to first, last row to first) with the typical jump between
neighbours inside the picture: about 1 is seamless, above 1.6 shows a seam.

Only what a venue uses is taken out of a pack (`scripts/unity-pack-pick.py`), never the whole pack: the
Outdoor Ground Textures pack alone is 320 MB.

"URP on web" means the pack works in our build (Unity 6000.3, URP, WebGL 2) once its materials are converted.
"Used" is filled in as each venue is rebuilt; the last column says why or why not.

## Ground and sand (14f)

| Pack | URP on web | Seamless | Used | Why |
|---|---|---|---|---|
| Outdoor Ground Textures (A Dog's Life) | yes: textures with normal and occlusion maps; its 14 Standard materials are not used | 14 of 14 | yes: ground 2 (sand) on the court and the beach, ground 7 (gravel and scrub) on the paths, ground 12 (grass) under the trees | a clean fine sand with its own grain, no baked footprints |
| Yughues Free Sand Materials | yes, converted (13 Standard materials) | 8 of 8 | under test | grey sands to be tinted: 07 is wind ripples, a candidate for the damp sand |
| World Materials Free (Avionx) | not checked | - | no | not in the cache: Rob's account lists it but it has not been downloaded |
| Nature Materials vol.2 (Mosaicoo) | yes (8 grass textures, no shader of its own) | 8 of 8 | not yet | grass only: a choice for under the trees if ground 12 looks wrong |
| Stylized Grass Texture (LowlyPoly) | yes | 1 of 1 | no | stylised: it would clash with the real-looking sand |
| Grass Flowers Pack Free (Objective Environment) | yes (textures only, no materials) | cards with see-through edges, so seams do not apply | not yet | grass and flower cards for the ground under the trees |
| Yughues Free Nature Materials | yes, converted (26 Standard materials) | 19 of 19 | not yet | forest floor and leaves for under the trees |
| Yughues Free Rock Materials | yes, converted | 19 of 20 | not yet | the Mediterranean cove's rock |
| Yughues Free Cobble Materials | yes, converted | 13 of 13 | not yet | the promenade |
| Yughues Free Pavement Materials | yes, converted | 17 of 20 | not yet | the promenade and paths |
| Yughues Free Concrete Materials | yes, converted | 18 of 22 | not yet | walls of the background buildings (14g) |
| Yughues Free Wooden Floor Materials | yes, converted | 6 of 12 | not yet | the boardwalk and decks (only the seamless six) |
| Yughues Free Bark Materials | yes, converted | 15 of 15 | no | the palms and pines carry their own bark |
| Yughues Free Architectural Materials | yes, converted | 16 of 20 | not yet | walls, roofs and windows for 14g's buildings |
| Yughues Free Manmade Materials | yes, converted | 18 of 18 | not yet | 14g's buildings |
| Yughues Free Metal Materials | yes, converted | 41 of 50 | not yet | railings, the pier's fittings |
| Yughues Free Fabric Materials | yes, converted | 10 of 10 | not yet | awnings and umbrellas |
| Yughues Free Fur, Precious Metals, Grids and Nets, Normal maps | yes, converted | 15 of 15; 9 of 9; 11 of 15; normal maps only | no | nothing in the venues calls for them (the nets could fence the boardwalk) |
| Fabric Material Pack (Sillet 3D Art, 14g) | not checked | - | no | not in the cache |

## Terrain blending (14f)

| Pack | URP on web | Seamless | Used | Why |
|---|---|---|---|---|
| MicroSplat (Jason Booth) | **no, not without paying** | - | no | Not in the cache. Its free core is for the Built-in pipeline only. URP needs the separate URP module: the Asset Store lists the Unity 6 version at US$20 a seat (the 6.3 version at $10 on sale from $20). What it would add here is breaking up the repeat and blending by height. The sand does that without it (see court-sand.txt), so it is not worth asking Rob to buy. |

## Sea and sky (14f)

| Pack | URP on web | Seamless | Used | Why |
|---|---|---|---|---|
| Simple Water Shader URP (IgniteCoders) | yes (one URP shader) | - | no | BVE/Sea (14c) already does colour by depth, foam and a moving surface. This one adds nothing it lacks. |
| WebGpu interactive water (AbstractOcclusion) | **no** | - | no | Its own documentation: "WebGL builds require WebGPU". It runs its sea on compute shaders (WaterSim, OceanFft, WaterFoamParticles), which WebGL 2 does not have. It would mean moving the whole game to WebGPU. |
| Skybox Series Free (Avionx) | yes (sky materials plus HDR pictures) | - | not yet | It is a mix, not only space skies. Day skies: CasualDay, Cloudy morning, Fluffball day, Skyhigh fluffy clouds, Clouded sun glow. Space and fantasy: Cosmic cool cloud, Planetary Earth, Coriolis night, High fantasy, Unearthly red, Under the sea. The day skies are 4K HDR pictures: each must be weighed for download size against the sky drawn now. |
| ColorSkies (Pulsar Bytes) | yes | - | no | pastel, stylised gradients (purple, pink, mint): they would clash with the real-looking venues |

## Plants and rocks (14f, 14g)

| Pack | URP on web | Seamless | Used | Why |
|---|---|---|---|---|
| Realistic Pine Tree Pack (Hipernt) | yes, converted (7 Standard materials) | - | under test | the Mediterranean cove's pines |
| Essential Nature Pack (Polyeler) | **yes, ready** (34 URP Lit materials) | - | not yet | bamboo, bushes and broad leaves for Asia's jungle |
| Japanese Garden Pack (Waldemarst) | yes, converted (12 Standard materials) | - | not yet | black pines and a temple-style roofline for Asia (14b: "if Rob owns one") |
| Yughues Free Bushes | yes, converted | - | not yet | shrubs for the tree belts |
| Yughues Free Palm Trees | yes, converted | - | not yet | more palms: a candidate date palm for the oasis (14g) |
| Palm Tree Pack Free (ALIyerEdon) | yes, converted (14 Standard materials) | - | not yet | 9 palms: a candidate date palm |
| 3D Stylized Palm Trees FREE (Sara Bellio) | yes | - | no | stylised |
| Coconut Palm Tree Pack (Baldinoboy) | no without new shaders (2 of its own, Built-in) | - | no | Rob's own palms already cover coconut palms |
| Foliage Pack Free (Jake Sullivan) | not yet known: 2 materials, no shader named | - | not yet | ferns and pines |
| Big Poplar Tree FREE (Objective Environment) | no without new shaders (7 of its own, Built-in) | - | no | a poplar has no place on these beaches |
| Lemon Trees (Numena) | not yet known | - | not yet | the Mediterranean cove's villa gardens |
| Free Rocks (Triplebrick) | no without new shaders (74 of its own, Built-in) | - | not yet | the cove's rocks, only if their materials convert cleanly |

## Buildings and dressing (14f, 14g)

| Pack | URP on web | Seamless | Used | Why |
|---|---|---|---|---|
| Urban Architect Standard (Ricky's Software) | not checked | - | no | not in the cache |
| Modular House Pack 1 | not checked | - | no | not in the cache |
| Parking Garage - Complete (255 Pixel Studios) | yes, converted (108 Standard materials) | - | no | a car park adds nothing to a beach venue |
| Wood Set Pieces (Eternal Echoes) | yes (7 materials, no shader of its own) | - | not yet | 220 timber pieces: the boardwalk, decks, stalls |
| Old Rowboat (Gabro Media) | yes | - | not yet | beach life |
| Plastic Trash Bins (SpaceZeta) | yes | - | not yet | the fan village |
| Guitar And Amp (Sakari Games) | not checked | - | no | the band already has its instruments (13) |
| Mini Cargo Truck (Macrobian Games) | not checked | - | no | not in the cache |
| Ice Cream Car Low_Poly (Sidra Max) | yes, converted | - | not yet | the promenade |

## CGTrader models (14h)

Filed at `C:\Users\rbonn\Game_Dev\VolleyBall Empire\1.2 props\cgtrader-assets\`. Rob is to confirm the licence
of each before anything ships.

| Model | Imports | Used | Why |
|---|---|---|---|
| Motel (62,281 triangles, no textures) | to test | - | a candidate background building, dressed with Yughues materials |
| Fishing boat (330,440 triangles) | to test | - | used offshore only if it can be cut to a distant boat's count |
| Resort (.skp) | to test | - | used if this Unity version imports SketchUp |
| LA beach (.blend) | no | no | Unity needs Blender to read it; Blender is not installed and is not installed without asking Rob |
| Modern houses (28,376 and 49,146 triangles) | to test | - | the villa candidates |
| Hotels (23,401) and curved hotel blocks (98,282) | to test | - | the resort hotel and the bay's towers |
| Tall building (129,122) | to test | - | a tower candidate. Its textures.com textures are not shipped. |
| Hotel plants set (3,290,892 in all) | to test | - | the Canary Island date palm, only if it can be cut to a grove's count |
| Flat plan | no | no | a flat outline, not a model |
| Coconut palm | no | no | Not shipped: its texture paths point to SpeedTree's paid library, and it is 223,564 triangles. Filed until Rob decides. |
