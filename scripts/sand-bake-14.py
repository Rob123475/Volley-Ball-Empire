# 1.2 section 14f (30 Nov 2026): one sand for every venue's ground, with no repeat to see. Rob: "the sand looks
# weird": the old sand picture repeated a pattern of footprint-like blotches. URP's terrain takes four layers and no
# tint, so the variation is baked into the picture itself:
#   - the base is Yughues' sand 11 (an even, fine sand with nothing in it the eye can catch repeating), tinted to the
#     colour of Outdoor Ground Textures' ground 2; 4 x 4 copies, so one tile of the terrain is 12.4 m;
#   - over it, in broad soft patches, ground 2 itself (a coarser, clumpier sand: alone, its clumps show a grid every
#     3.1 m), and a slow change of brightness of about 8%: both repeat only every 12.4 m;
#   - the damp sand (by the water) and the dry scrub (under the trees where there is no grass) the same picture,
#     darker, as VenueGrounds14 had them.
# Writes into the Unity project's Assets/Venues/grounds: sand14-normal.png, and for each venue sand14-KEY.png,
# sand14-KEY-wet.png and sand14-KEY-scrub.png (its own colour, below).
#   py -I scripts/sand-bake-14.py UNITY_PROJECT YUGHUES_SAND_11_TGA
import os, sys
import numpy as np
from PIL import Image

project, ysand = sys.argv[1], sys.argv[2]
adg = os.path.join(project, "Assets", "ADG_Textures", "ground_vol1", "ground2")
out = os.path.join(project, "Assets", "Venues", "grounds")
TILE, N = 512, 4                      # each copy of ground 2 at 512 px: 165 px a metre over 12.4 m
SIZE = TILE * N

def load(path, mode="RGB"):
    return np.asarray(Image.open(path).convert(mode).resize((TILE, TILE), Image.LANCZOS), dtype=np.float32) / 255.0

def noise(cells, seed):
    """Tileable smooth value noise over the whole picture, 0..1."""
    rnd = np.random.default_rng(seed)
    lat = rnd.random((cells, cells))
    t = (np.arange(SIZE) + 0.5) * cells / SIZE
    i0 = np.floor(t).astype(int); f = t - i0; f = f * f * (3 - 2 * f)
    i1 = (i0 + 1) % cells; i0 %= cells
    a = lat[np.ix_(i0, i0)]; b = lat[np.ix_(i0, i1)]; c = lat[np.ix_(i1, i0)]; d = lat[np.ix_(i1, i1)]
    fx = f[None, :]; fy = f[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

g2 = load(os.path.join(adg, "ground2_Diffuse.tga"))
nm = load(os.path.join(adg, "ground2_Normal.tga"))
ys = load(ysand)
ys = ys / ys.reshape(-1, 3).mean(0) * g2.reshape(-1, 3).mean(0)     # Yughues' grey sand in ground 2's colour

g2t, yst, nmt = (np.tile(x, (N, N, 1)) for x in (g2, ys, nm))
mix = np.clip((noise(5, 14) * 0.7 + noise(11, 15) * 0.3 - 0.42) / 0.3, 0, 1)
mix = mix * mix * (3 - 2 * mix) * 0.7                                # at most 70% of ground 2, in patches
bright = 1 + (noise(3, 16) - 0.5) * 0.16                            # about ±8%, very slow
sand = (yst * (1 - mix[..., None]) + g2t * mix[..., None]) * bright[..., None]

def save(a, name):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(out, name), optimize=True)
    print("wrote", name)

save(nmt, "sand14-normal.png")
# 1.2 section 20a item 1 (Rob: the venues looked the same): each venue's own sand colour, so it can be told from the
# match view: the lagoon's white coral sand, the city beach's grey-beige, the bay's gold, the cove's grey shingle-sand,
# the jungle bay's pale sand, the desert's orange. Each with its damp copy (by the water) and its scrub copy.
TINTS = {
    "oceania":            (1.10, 1.08, 1.04),
    "north_america":      (0.94, 0.90, 0.84),
    "south_america":      (1.03, 0.94, 0.78),
    "europe":             (0.90, 0.87, 0.82),
    "asia":               (1.04, 1.01, 0.93),
    "africa_middle_east": (1.06, 0.84, 0.60),
}
for key, tint in TINTS.items():
    t = sand * np.array(tint, np.float32)
    save(t, f"sand14-{key}.png")
    save(t * np.array([0.66, 0.61, 0.55], np.float32), f"sand14-{key}-wet.png")
    save(t * np.array([0.82, 0.72, 0.56], np.float32), f"sand14-{key}-scrub.png")
