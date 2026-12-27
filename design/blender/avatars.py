"""Stylised account avatars: a faceless clay bust in a calm studio colour.

blender -b --factory-startup --python design/blender/avatars.py   (from the repo root)
Writes frontend/public/images/avatars/<name>.webp (400x400). No real faces: the
figures are simple shapes, so they stay illustrations of "an account".
"""
import bpy, math, os, sys
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get("PA_OUT") or os.path.join(ROOT, "frontend", "public", "images", "avatars")

# name: backdrop, skin, top, hair, hair style
AVATARS = {
    "demo": ("#F4D9C6", "#C98D6B", "#3F7C85", "#2B211C", "bob"),
    "customer": ("#D9D3F0", "#E3B999", "#B4536A", "#6B4A2F", "bun"),
    "admin": ("#CFE5DA", "#8D5A3F", "#2E3A59", "#15161A", "short"),
}


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def mat(name, color, rough=.55):
    m = bpy.data.materials.new("PA_" + name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    return m


def prim(sc, kind, name, m, loc, scale, **kw):
    getattr(bpy.ops.mesh, f"primitive_{kind}_add")(location=loc, **kw)
    ob = bpy.context.active_object
    ob.name = "PA_" + name
    ob.scale = scale
    ob.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    for c in ob.users_collection:
        c.objects.unlink(ob)
    sc.collection.objects.link(ob)
    return ob


def build(name, bg, skin, top, hair, style):
    sc = bpy.data.scenes.new(name)
    bpy.context.window.scene = sc
    back = mat("back", bg, .8)
    prim(sc, "plane", "back", back, (0, 1.2, 0), (6, 6, 6), rotation=(math.radians(90), 0, 0))
    prim(sc, "plane", "floor", back, (0, 0, -1.6), (6, 6, 6))
    s, t, h = mat("skin", skin, .5), mat("top", top, .7), mat("hair", hair, .45)
    prim(sc, "uv_sphere", "shoulders", t, (0, 0, -1.25), (1.15, .7, .75), segments=48, ring_count=24)
    prim(sc, "cylinder", "neck", s, (0, 0, -.45), (.22, .22, .3), vertices=32)
    prim(sc, "uv_sphere", "head", s, (0, 0, .15), (.52, .5, .62), segments=48, ring_count=24)
    if style == "bob":
        prim(sc, "uv_sphere", "hair", h, (0, .06, .28), (.6, .56, .62), segments=48, ring_count=24)
        prim(sc, "uv_sphere", "fringe", h, (.08, -.24, .52), (.5, .3, .2), segments=32, ring_count=16, rotation=(0, math.radians(-12), 0))
    elif style == "bun":
        prim(sc, "uv_sphere", "hair", h, (0, .1, .3), (.55, .5, .55), segments=48, ring_count=24)
        prim(sc, "uv_sphere", "bun", h, (0, .2, .92), (.26, .26, .24), segments=32, ring_count=16)
    else:
        prim(sc, "uv_sphere", "hair", h, (0, .08, .42), (.54, .5, .4), segments=48, ring_count=24)

    def light(n, energy, loc, size):
        L = bpy.data.lights.new("PA_" + n, "AREA"); L.energy, L.size = energy, size
        o = bpy.data.objects.new("PA_" + n, L); sc.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    light("key", 260, (-2.5, -3, 3), 3)
    light("fill", 70, (3, -2.5, 1), 3)
    light("rim", 140, (.5, 1, 3), 1.5)

    cam = bpy.data.cameras.new("PA_cam"); cam.lens = 70
    co = bpy.data.objects.new("PA_cam", cam); sc.collection.objects.link(co)
    co.location = (0, -6.4, .1)
    co.rotation_euler = (Vector((0, 0, -.25)) - co.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = co
    wd = bpy.data.worlds.new("PA_world"); sc.world = wd
    sc.render.engine = "CYCLES"
    sc.cycles.samples = int(os.environ.get("PA_SAMPLES", "96"))
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "AgX"
    r = sc.render
    r.resolution_x = r.resolution_y = 400
    r.image_settings.file_format = "WEBP"
    r.image_settings.quality = 86
    r.filepath = os.path.join(OUT, name)
    return sc


os.makedirs(OUT, exist_ok=True)
only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
for n, spec in AVATARS.items():
    if only and n not in only:
        continue
    sc = build(n, *spec)
    bpy.ops.render.render(write_still=True, scene=sc.name)
