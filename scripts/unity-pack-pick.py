# 1.2 section 14f (30 Nov 2026): take only the files a venue uses out of a pack Rob downloaded, rather than
# importing the whole pack (the Outdoor Ground Textures pack alone is 306 MB). A .unitypackage is a gzipped tar of
# one folder per asset: "pathname" (where it goes), "asset" (the file) and "asset.meta" (its GUID and import
# settings). This writes the asset and its .meta, as Unity's own import would, for every path that matches.
#   py -I scripts/unity-pack-pick.py PACK.unitypackage UNITY_PROJECT REGEX [--list]
import os, re, sys, tarfile

pack, project, pattern = sys.argv[1], sys.argv[2], re.compile(sys.argv[3])
listing = "--list" in sys.argv
t = tarfile.open(pack, "r:gz")
members = {m.name: m for m in t.getmembers()}
n = 0
for name, m in sorted(members.items()):
    if not name.endswith("/pathname"):
        continue
    path = t.extractfile(m).read().decode("utf8").splitlines()[0]
    if not pattern.search(path):
        continue
    folder = name[: -len("pathname")]
    asset, meta = members.get(folder + "asset"), members.get(folder + "asset.meta")
    if listing:
        print(path); n += 1; continue
    dst = os.path.join(project, path)
    if asset is None:          # a folder: its .meta only
        os.makedirs(dst, exist_ok=True)
    else:
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, "wb") as f:
            f.write(t.extractfile(asset).read())
    if meta is not None:
        with open(dst + ".meta", "wb") as f:
            f.write(t.extractfile(meta).read())
    n += 1
    print("picked", path)
print(n, "files")
