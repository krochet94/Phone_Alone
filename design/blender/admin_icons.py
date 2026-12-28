"""Admin menu icons: small clay objects in the catalog's room colours.

blender -b --factory-startup --python design/blender/admin_icons.py   (from the repo root)
Writes frontend/public/images/admin/<key>.webp: one strip of 9 square frames,
side by side. Frame 0 is the idle icon; frames 1-8 are the hover loop (the
sidebar steps through them, like the 360 viewer). Transparent background.
Append `-- <key> ...` to render only some icons; PA_OUT / PA_SAMPLES as in render.py.
"""
import bpy, bmesh, math, os, sys, tempfile
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get("PA_OUT") or os.path.join(ROOT, "frontend", "public", "images", "admin")
SAMPLES = int(os.environ.get("PA_SAMPLES", "48"))
SIZE, HOVER = 96, 8
exec(open(os.path.join(HERE, "rooms.py"), encoding="utf8").read())  # lin, mat, setup, _CATALOG

ROOM = {p["id"]: p["room"] for p in _CATALOG}


def tone(product, part="floor"):
    """A colour straight from a phone's room, so the icons share the catalog palette."""
    return ROOM[product][part]


def clay(name, color):
    """Matte clay. The room colours are pastel walls; a little more saturation keeps
    them readable at 28px on the dark menu (AgX also mutes colour)."""
    import colorsys
    r, g, b = (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    _, sat, val = colorsys.rgb_to_hsv(r, g, b)
    return mat(name, vivid(color, min(1, sat * 1.45), val), rough=.62, coat=.08)


def block(col, name, size, loc, color, bevel=.12, rot=(0, 0, 0)):
    """A soft rounded box (the clay look comes from a wide bevel)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)  # baked in, so the bevel stays even
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = 5
    b.use_clamp_overlap = True
    bpy.context.view_layer.objects.active = o
    me.materials.append(clay(name, color))
    for poly in me.polygons:
        poly.use_smooth = True
    return o


def ball(col, name, radius, loc, color, squash=1.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=radius)
    bm.to_mesh(me); bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    o.location, o.scale = loc, (1, 1, squash)
    me.materials.append(clay(name, color))
    return o


def star(col, name, r_out, r_in, depth, color):
    """A puffy five-point star standing upright, facing the camera (-Y)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5
        r = r_out if i % 2 == 0 else r_in
        pts.append(bm.verts.new((r * math.cos(a), 0, r * math.sin(a))))
    face = bm.faces.new(pts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in (e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)):
        v.co.y += depth
    bmesh.ops.translate(bm, vec=(0, -depth / 2, 0), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    b = o.modifiers.new("bevel", "BEVEL"); b.width = depth * .45; b.segments = 6
    b.limit_method = "NONE"; b.use_clamp_overlap = True
    o.modifiers.new("smooth", "WEIGHTED_NORMAL")
    me.materials.append(clay(name, color))
    for poly in me.polygons:
        poly.use_smooth = True
    return o


def pivot(col, name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); col.objects.link(e); e.location = loc
    return e


def parent(child, to):
    child.parent = to
    child.location = child.location - to.location


def phone(col, name, body, screen, loc=(0, 0, 0), k=1.0):
    root = pivot(col, name, loc)
    x, y, z = loc
    parent(block(col, name + "_body", (.8 * k, .18 * k, 1.5 * k), loc, body, bevel=.09 * k), root)
    parent(block(col, name + "_screen", (.66 * k, .05 * k, 1.3 * k), (x, y - .09 * k, z), screen, bevel=.05 * k), root)
    parent(ball(col, name + "_cam", .06 * k, (x, y - .12 * k, z + .55 * k), "#2A2433"), root)
    return root


# ---- the six icons: each builds its objects and returns pose(t) ----------------
# t = 0 is the idle frame; hover frames use t = 1/8 .. 1, so frame 8 lands back on idle.

def icon_dashboard(col):
    base = block(col, "tile", (1.7, 1.0, .18), (0, 0, .09), tone("nothing-phone-3a", "wall"), bevel=.08)
    colours = [tone("nothing-phone-3a"), tone("poco-x7-pro"), tone("oppo-find-x8-pro")]
    heights = [.5, .9, 1.2]
    # Bars sit on the tile; their top vertices move, so the rounded caps keep their shape.
    bars = [block(col, f"bar{i}", (.36, .36, 1), (-.5 + i * .5, 0, .68), c, bevel=.1)
            for i, c in enumerate(colours)]
    tops = [[v for v in b.data.vertices if v.co.z > 0] for b in bars]

    def pose(t):
        for i, (top, h) in enumerate(zip(tops, heights)):
            k = h * (1 + .22 * math.sin(2 * math.pi * t + i * 1.3))
            for v in top:
                v.co.z = k - .5
        for b in bars:
            b.data.update()
    return pose


def icon_products(col):
    p = phone(col, "phone", tone("apple-iphone-17-pro"), "#F6F2FA", (0, 0, .8))

    def pose(t):
        p.rotation_euler = (0, 0, math.radians(-18 + 360 * t))
    return pose


def icon_new(col):
    p = phone(col, "phone", tone("google-pixel-9a"), "#F4FAF0", (-.2, .2, .8), k=.95)
    p.rotation_euler = (0, 0, math.radians(-14))
    plus = pivot(col, "plus", (.42, -.5, .42))
    c = tone("samsung-galaxy-s25-ultra")
    for size in ((.72, .24, .24), (.24, .24, .72)):
        parent(block(col, "plus_bar", size, plus.location, c, bevel=.07), plus)

    def pose(t):
        plus.rotation_euler = (0, math.radians(90 * t), 0)
        s = 1 + .22 * math.sin(math.pi * t)
        plus.scale = (s, s, s)
    return pose


def icon_orders(col):
    kraft, kraft_dark = tone("apple-iphone-16e"), tone("apple-iphone-16e", "floor")
    box = pivot(col, "box")
    parent(block(col, "box_body", (1.15, .95, .8), (0, 0, .4), kraft, bevel=.08), box)
    lid = pivot(col, "lid", (0, .5, .82))
    parent(block(col, "lid_top", (1.25, 1.05, .2), (0, 0, .9), kraft_dark, bevel=.07), lid)
    parent(block(col, "tape", (.22, 1.08, .05), (0, 0, 1.0), tone("oneplus-13r"), bevel=.02), lid)
    lid.parent = box
    box.rotation_euler = (0, 0, math.radians(-24))

    def pose(t):
        s = math.sin(math.pi * t)
        box.location.z = .28 * s
        lid.rotation_euler = (math.radians(-38 * s), 0, 0)
    return pose


def icon_users(col):
    people = []
    for x, y, c, h in ((-.38, .2, tone("tecno-spark-30-pro"), 1.0), (.38, -.15, tone("samsung-galaxy-s25-ultra"), .86)):
        root = pivot(col, "person", (x, y, 0))
        parent(block(col, "torso", (.62 * h, .5 * h, .7 * h), (x, y, .35 * h), c, bevel=.22 * h), root)
        parent(ball(col, "head", .26 * h, (x, y, .7 * h + .3 * h), tone("honor-400", "wall")), root)
        people.append(root)

    def pose(t):
        for i, p in enumerate(people):
            p.location.z = .18 * max(0, math.sin(2 * math.pi * t + i * math.pi))
    return pose


def icon_reviews(col):
    s = pivot(col, "star", (0, 0, .8))
    parent(star(col, "star_body", .82, .38, .3, tone("oneplus-13r")), s)
    s.children[0].location = (0, 0, 0)

    def pose(t):
        s.rotation_euler = (0, 0, math.radians(-12 + 180 * t))
        s.location.z = .8 + .2 * math.sin(math.pi * t)
    return pose


ICONS = {"dashboard": icon_dashboard, "products": icon_products, "new-product": icon_new,
         "orders": icon_orders, "users": icon_users, "reviews": icon_reviews}


def stage(sc, col):
    """Ortho camera from slightly above, soft key + fill + rim, transparent film."""
    def light(name, energy, loc, size):
        L = bpy.data.lights.new(name, "AREA"); L.energy = energy; L.shape, L.size = "DISK", size
        o = bpy.data.objects.new(name, L); col.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, .7)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    light("key", 420, (-3.4, -4.0, 4.8), 4.0)
    light("fill", 120, (4.0, -3.2, 1.8), 4.0)
    light("rim", 260, (.8, 3.0, 4.0), 2.5)
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = 2.2
    co = bpy.data.objects.new("cam", cam); col.objects.link(co)
    co.location = (0, -6, 3.6)
    co.rotation_euler = (Vector((0, 0, .7)) - co.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = co
    wd = bpy.data.worlds.new("world"); sc.world = wd; wd.use_nodes = True
    bg = next(n for n in wd.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (.85, .84, .9, 1); bg.inputs[1].default_value = .5
    sc.render.film_transparent = True


def render_icon(key, build, tmp):
    sc = bpy.data.scenes.new("icon-" + key)
    col = bpy.data.collections.new("icon-" + key); sc.collection.children.link(col)
    bpy.context.window.scene = sc
    stage(sc, col)
    pose = build(col)
    setup(sc, SIZE, SIZE, SAMPLES, "")
    frames = HOVER + 1
    strip = np.zeros((SIZE, SIZE * frames, 4), dtype=np.float32)
    for i in range(frames):
        pose(i / HOVER)
        bpy.context.view_layer.update()
        path = os.path.join(tmp, f"{key}-{i}.png")
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
        img = bpy.data.images.load(path)
        px = np.empty(SIZE * SIZE * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        strip[:, i * SIZE:(i + 1) * SIZE] = px.reshape(SIZE, SIZE, 4)
        bpy.data.images.remove(img)
    out = bpy.data.images.new("strip-" + key, SIZE * frames, SIZE, alpha=True)
    out.colorspace_settings.name = "sRGB"
    out.pixels.foreach_set(strip.ravel())
    # The frames already went through AgX: save the strip without a second pass.
    sc.view_settings.view_transform, sc.view_settings.look = "Standard", "None"
    s = sc.render.image_settings
    s.file_format, s.color_mode, s.quality = "WEBP", "RGBA", 80  # keeps every strip under 10 KB (F-010)
    out.save_render(os.path.join(OUT, f"{key}.webp"), scene=sc)
    bpy.data.images.remove(out)


only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp(prefix="pa-icons-")
for key, build in ICONS.items():
    if not only or key in only:
        render_icon(key, build, tmp)
