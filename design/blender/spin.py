"""360-degree spin sprites: 12 frames of each phone turning on its plinth.

blender -b --factory-startup --python design/blender/spin.py   (from the repo root)
Writes frontend/public/images/spin/<slug>.webp: one strip of 12 frames, each
360x450, side by side (4320x450). The product page loads it only when the
visitor opens the 360 view. Append `-- <slug> ...` to render only some phones.
"""
import bpy, math, os, sys, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get("PA_OUT") or os.path.join(ROOT, "frontend", "public", "images", "spin")
SAMPLES = int(os.environ.get("PA_SAMPLES", "40"))
FRAMES, W, H = 12, 360, 450
exec(open(os.path.join(HERE, "rooms.py"), encoding="utf8").read())

only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp(prefix="pa-spin-")

for slug, p in PHONES.items():
    if only and slug not in only:
        continue
    sc = build(f"spin-{slug}", p, "back")
    setup(sc, W, H, SAMPLES, "")
    root = next(o for o in sc.objects if o.type == "EMPTY" and o.name.startswith("PA_phone"))
    strip = np.zeros((H, W * FRAMES, 4), dtype=np.float32)
    for i in range(FRAMES):
        root.rotation_euler[2] = math.radians(22 + i * 360 / FRAMES)
        path = os.path.join(tmp, f"{slug}-{i:02d}.png")
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
        img = bpy.data.images.load(path)
        px = np.empty(W * H * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        strip[:, i * W:(i + 1) * W] = px.reshape(H, W, 4)
        bpy.data.images.remove(img)
    out = bpy.data.images.new(f"strip-{slug}", W * FRAMES, H, alpha=False)
    out.colorspace_settings.name = "sRGB"
    out.pixels.foreach_set(strip.ravel())
    # The frames already went through AgX: save the strip without a second pass.
    sc.view_settings.view_transform, sc.view_settings.look = "Standard", "None"
    sc.render.image_settings.file_format = "WEBP"
    sc.render.image_settings.quality = 80
    out.save_render(os.path.join(OUT, f"{slug}.webp"), scene=sc)
    bpy.data.images.remove(out)
    bpy.data.scenes.remove(sc)
