"""Build every room in a new .blend and render the catalog art.

blender -b --factory-startup --python design/blender/render.py   (from the repo root)
Writes frontend/public/images/rooms/<slug>-back.webp, <slug>-front.webp and empty.webp.
Optional: append `-- <slug> ...` to render only some phones.
Preview: set PA_OUT=<folder> (and PA_SAMPLES=<n>) to write somewhere else.
"""
import bpy, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get("PA_OUT") or os.path.join(ROOT, "frontend", "public", "images", "rooms")
SAMPLES = int(os.environ.get("PA_SAMPLES", "128"))
exec(open(os.path.join(HERE, "rooms.py"), encoding="utf8").read())
only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
jobs = [(f"{s}-{face}", p, face) for s, p in PHONES.items() if not only or s in only for face in ("back", "front")]
if not only: jobs.append(("empty", EMPTY, "empty"))
scenes = [build(n, p, face) for n, p, face in jobs]
for s in list(bpy.data.scenes):
    if s not in scenes: bpy.data.scenes.remove(s)
os.makedirs(OUT, exist_ok=True)
for sc in scenes:
    setup(sc, 800, 1000, SAMPLES, os.path.join(OUT, sc.name))
    sc.render.image_settings.file_format = "WEBP"
    sc.render.image_settings.quality = 86
if not only and not os.environ.get("PA_OUT"):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "phonealone-rooms.blend"))
for sc in scenes:
    bpy.ops.render.render(write_still=True, scene=sc.name)
