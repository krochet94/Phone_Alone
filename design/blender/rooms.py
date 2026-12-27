"""PhoneAlone catalog art: each phone alone in a calm studio of its own colour.

The phones are stylised illustrations that only hint at each model's shape and
camera layout; they are not replicas of the real products. Run with render.py.
Backdrop colours come from functions/src/data/products.json (`room.wall` for the
studio sweep, `room.floor` for the plinth), so the site and the art always match.
Every scene is built from scratch in a new file; nothing else is touched.
"""
import bpy, bmesh, json, math, os
from mathutils import Vector

_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_CATALOG = json.load(open(os.path.join(_ROOT, "functions", "src", "data", "products.json"), encoding="utf8"))

# Per phone: body colour, frame colour, camera layout, front style, form and size.
#   form: bar (default) | flip | fold        edge: flat (default) | round
#   cams: plateau, single, bar_flush, bar_full, rings3, pill3, round, square3,
#         hpill, stack, rect2, squircle (flip/fold backs pick their own)
#   front: hole (default) | island | notch
SHAPES = {
    "samsung-galaxy-s25-ultra":      dict(body="#5E6670", frame="#9AA3AD", cams="rings3", w=.82, h=1.66, r=.07),
    "google-pixel-9a":               dict(body="#7C6FC9", frame="#7C6FC9", cams="bar_flush", edge="round", r=.15),
    "nothing-phone-3a":              dict(body="#F4F4F0", frame="#2A2A2E", cams="hpill", glyph=True, r=.11),
    "apple-iphone-17-pro":           dict(body="#E2733A", frame="#E2733A", cams="plateau", front="island", w=.76, h=1.52, r=.16),
    "samsung-galaxy-a16-5g":         dict(body="#2F3B55", frame="#2F3B55", cams="pill3", r=.12),
    "xiaomi-15-ultra":               dict(body="#E9E4D8", frame="#B8B2A4", cams="round", edge="round", r=.12),
    "tecno-spark-30-pro":            dict(body="#1E2A26", frame="#3B4A44", cams="square3", r=.10),
    "oneplus-13r":                   dict(body="#3C6E8F", frame="#A8B4BC", cams="pill3", edge="round", r=.13),
    "motorola-razr-2025":            dict(body="#2E6B52", frame="#9DA7A2", form="flip"),
    "poco-x7-pro":                   dict(body="#F2C230", frame="#1E1E22", cams="square3", r=.10),
    "sony-xperia-1-vii":             dict(body="#4E5A46", frame="#4E5A46", cams="stack", w=.74, h=1.68, r=.06),
    "infinix-hot-50-pro-plus":       dict(body="#B9C7E8", frame="#B9C7E8", cams="square3", edge="round", d=.07, r=.13),
    "samsung-galaxy-z-fold7":        dict(body="#1F2A44", frame="#8C96A8", form="fold"),
    "honor-400":                     dict(body="#C9A86A", frame="#D9C7A0", cams="squircle", edge="round", r=.13),
    "apple-iphone-16e":              dict(body="#F5F3EE", frame="#D4D0C8", cams="single", front="notch", w=.74, h=1.48, r=.15),
    "realme-c75":                    dict(body="#2C2F3A", frame="#B79A5A", cams="square3", r=.09),
    "oppo-find-x8-pro":              dict(body="#2B3A67", frame="#C0C4CC", cams="round", edge="round", r=.13),
    "motorola-moto-g-power-5g":      dict(body="#5C4A6E", frame="#5C4A6E", cams="square3", r=.12),
    "vivo-x200-pro":                 dict(body="#8B2E3C", frame="#C9C4BC", cams="round", r=.11),
    "xiaomi-redmi-note-14-pro-plus": dict(body="#7A9E7E", frame="#C8CEC6", cams="square3", edge="round", r=.12),
    "google-pixel-10-pro":           dict(body="#3E4D5C", frame="#C8CDD2", cams="bar_full", edge="round", r=.15),
    "samsung-galaxy-a56-5g":         dict(body="#CBD8C2", frame="#A9B4A2", cams="pill3", r=.12),
    "nokia-g42-5g":                  dict(body="#B784C9", frame="#B784C9", cams="rect2", w=.80, h=1.60, d=.10, r=.10),
    "samsung-galaxy-z-flip7":        dict(body="#2C4C8C", frame="#9FA9BF", form="flip"),
}

PHONES = {}
for _p in _CATALOG:
    if _p["id"] in SHAPES:
        PHONES[_p["id"]] = dict(SHAPES[_p["id"]], wall=_p["room"]["wall"], floor=_p["room"]["floor"])
EMPTY = dict(wall="#E4E1EC", floor="#C9C4D8")  # empty-cart studio


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def vivid(h, sat, val):
    """The same hue with a set saturation and brightness (for screen wallpapers)."""
    import colorsys
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    hh, _, _ = colorsys.rgb_to_hsv(r, g, b)
    r, g, b = colorsys.hsv_to_rgb(hh, sat, val)
    return "#%02X%02X%02X" % (round(r * 255), round(g * 255), round(b * 255))


def mat(name, color, rough=.6, metal=0, coat=0, emit=0):
    m = bpy.data.materials.new("PA_" + name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    col = lin(color)
    b.inputs["Base Color"].default_value = col
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = col
        b.inputs["Emission Strength"].default_value = emit
    return m


def screen_mat(top, bottom, strength=1.0):
    """A soft vertical gradient wallpaper in the phone's own studio colours."""
    m = bpy.data.materials.new("PA_screen")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = lin(bottom)
    ramp.color_ramp.elements[1].color = lin(top)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


def build(name, p, face="back"):
    sc = bpy.data.scenes.new(name)
    col = sc.collection

    def add(name, verts, faces, m, bevel=0, parent=None, smooth=True, segments=5):
        me = bpy.data.meshes.new("PA_" + name)
        me.from_pydata(verts, [], faces)
        me.validate()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        me.materials.append(m)
        ob = bpy.data.objects.new("PA_" + name, me)
        col.objects.link(ob)
        ob.parent = parent
        if bevel:
            b = ob.modifiers.new("Bevel", "BEVEL")
            b.width, b.segments, b.limit_method, b.angle_limit = bevel, segments, "ANGLE", math.radians(40)
            b.harden_normals = False
        if smooth:
            for f in me.polygons:
                f.use_smooth = len(f.vertices) == 4
        return ob

    def slab(name, outline, y0, y1, m, bevel=0, parent=None, segments=5):
        n = len(outline)
        v = [(x, y0, z) for x, z in outline] + [(x, y1, z) for x, z in outline]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
        f += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        return add(name, v, f, m, bevel, parent, segments=segments)

    def rrect(cx, cz, w, h, r, s=14):
        r = min(r, w / 2 - 1e-4, h / 2 - 1e-4)
        pts = []
        for ax, az, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(s + 1):
                a = math.radians(a0 + 90 * i / s)
                pts.append((cx + ax * (w / 2 - r) + r * math.cos(a), cz + az * (h / 2 - r) + r * math.sin(a)))
        return pts

    def circ(cx, cz, r, s=64):
        return [(cx + r * math.cos(2 * math.pi * i / s), cz + r * math.sin(2 * math.pi * i / s)) for i in range(s)]

    # --- studio: one seamless sweep (floor curving up into the backdrop)
    prof = [(y, 0.0) for y in (-6.0, -3.0, 0.0, 0.9)]
    R = 1.6
    for i in range(1, 24):
        a = math.radians(90 * i / 24)
        prof.append((0.9 + R * math.sin(a), R - R * math.cos(a)))
    prof += [(0.9 + R, R + .5), (0.9 + R, 7.0)]
    X = 9.0
    verts = [(x, y, z) for x in (-X, X) for y, z in prof]
    n = len(prof)
    faces = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    add("sweep", verts, faces, mat("sweep", p["wall"], .92))

    # --- plinth: a low disc in the deeper tone
    ph = .16
    s = 96; Rp = .66
    v = [(Rp * math.cos(2 * math.pi * i / s), Rp * math.sin(2 * math.pi * i / s), z) for z in (0, ph) for i in range(s)]
    f = [tuple(range(s - 1, -1, -1)), tuple(range(s, 2 * s))] + [(i, (i + 1) % s, s + (i + 1) % s, s + i) for i in range(s)]
    add("plinth", v, f, mat("plinth", p["floor"], .55), .03)

    if face == "empty":
        return finish(sc, col, ph)

    root = bpy.data.objects.new("PA_phone", None); col.objects.link(root)
    form = p.get("form", "bar")
    glass, ring = mat("glass", "#07090F", .06, 0, 1), mat("ring", "#D9D6CF", .22, 1)
    body = mat("body", p["body"], .38, 0, .4)
    frame = mat("frame", p.get("frame", p["body"]), .22, .9)
    darkglass = mat("darkglass", "#0B0D14", .08, 0, 1)
    flash = mat("flash", "#FFF3D6", .4, 0, 0, .4)
    iris = mat("iris", "#25345E", .1, 0, 1)
    wallpaper = screen_mat(vivid(p["wall"], .45, .95), vivid(p["floor"], .6, .7), 1.0)

    # Size per form and face: flips show closed on the back and open on the
    # front; folds show closed (narrow) on the back and open (wide) on the front.
    w, h, d, r = p.get("w", .80), p.get("h", 1.62), p.get("d", .088), p.get("r", .12)
    if form == "flip":
        w, h, d, r = (.80, .86, .17, .14) if face == "back" else (.76, 1.70, .075, .12)
    if form == "fold":
        w, h, d, r = (.68, 1.64, .16, .08) if face == "back" else (1.34, 1.64, .07, .08)
    edge_bevel = .045 if p.get("edge") == "round" else .016
    cz = h / 2

    slab("frame", rrect(0, cz, w, h, r), -d / 2, d / 2, frame, edge_bevel, root, 6)
    slab("backplate", rrect(0, cz, w - .03, h - .03, r - .012), -d / 2 - .007, -d / 2 + .02, body, .006, root)
    slab("bezel", rrect(0, cz, w - .03, h - .03, r - .012), d / 2 - .02, d / 2 + .005, glass, .004, root)

    # --- front: screen and selfie camera
    sw, sh = w - .075, h - .075
    slab("screen", rrect(0, cz, sw, sh, max(r - .035, .02)), d / 2, d / 2 + .0065, wallpaper, 0, root)
    ftop = d / 2 + .006
    if form in ("flip", "fold") and face == "front":
        if form == "flip":   # crease across the middle
            slab("crease", rrect(0, cz, sw, .012, .004), ftop, ftop + .002, mat("crease", "#000000", .3, 0, 0), 0, root)
        else:                # crease down the middle
            slab("crease", rrect(0, cz, .012, sh, .004), ftop, ftop + .002, mat("crease", "#000000", .3, 0, 0), 0, root)
    front = p.get("front", "hole")
    if front == "island":
        slab("island", rrect(0, h - .1, .22, .065, .032), ftop, ftop + .003, glass, 0, root)
    elif front == "notch":
        slab("notch", rrect(0, h - .075, .30, .07, .03), ftop, ftop + .003, glass, 0, root)
    else:
        hx = w / 4 if form == "fold" and face == "front" else 0
        slab("hole", circ(hx, h - .1, .022), ftop, ftop + .003, glass, 0, root)

    # --- back: camera layout
    b0 = -d / 2 - .007

    def lens(x, z, rr):
        slab("ring", circ(x, z, rr), b0 - .055, b0, ring, .008, root)
        slab("lens", circ(x, z, rr * .82), b0 - .058, b0 - .03, glass, .004, root)
        slab("iris", circ(x, z, rr * .34), b0 - .0595, b0 - .05, iris, 0, root)

    def plate(cx, z, pw, phh, rr, m=None, depth=.028):
        slab("plate", rrect(cx, z, pw, phh, rr), b0 - depth, b0 + .01, m or frame, .01, root)

    def fl(x, z, rr=.026):
        slab("flash", circ(x, z, rr), b0 - .034, b0 - .02, flash, 0, root)

    top = h - .13
    c = p.get("cams")
    if form == "flip" and face == "back":
        # cover screen over the top two thirds, two lenses sitting in it
        slab("cover", rrect(0, h - .30, w - .08, .50, .1), b0 - .012, b0 + .005, darkglass, .006, root)
        slab("coverlit", rrect(.05, h - .30, w - .30, .40, .06), b0 - .0135, b0 - .011, wallpaper, 0, root)
        lens(-.24, h - .18, .065); lens(-.24, h - .38, .065)
        slab("hinge", rrect(0, .07, w - .04, .06, .03), b0 - .006, b0 + .004, frame, .004, root)
    elif form == "fold" and face == "back":
        [lens(-.18, top - .05 - k * .2, .072) for k in range(3)]; fl(-.02, top - .05)
    elif form == "fold" and face == "front":
        pass  # inner screen only
    elif c == "plateau":     # full-width camera plateau
        plate(0, top - .17, w - .08, .52, .1, body, .045)
        lens(-.21, top - .07, .085); lens(-.21, top - .28, .085); lens(-.04, top - .175, .085); fl(.2, top - .07, .024)
    elif c == "single":
        plate(-.2, top - .06, .2, .2, .06, mat("sq", "#E9E6E0", .12, 0, 1)); lens(-.2, top - .06, .07); fl(-.07, top - .06, .02)
    elif c == "bar_flush":   # short pill, flush with the back
        plate(-.12, top - .07, .40, .16, .08, darkglass, .012); lens(-.24, top - .07, .055); lens(-.09, top - .07, .055); fl(.03, top - .07, .02)
    elif c == "bar_full":    # raised metal bar across the whole back
        plate(0, top - .1, w + .004, .2, .1, frame, .05)
        slab("window", rrect(-.1, top - .1, .44, .14, .07), b0 - .052, b0 - .04, darkglass, 0, root)
        lens(-.25, top - .1, .05); lens(-.1, top - .1, .05); lens(.05, top - .1, .05); fl(.22, top - .1, .02)
    elif c == "rings3":      # lenses without a module
        [lens(-.25, top - .05 - k * .19, .075) for k in range(3)]; lens(-.08, top - .05, .045); fl(-.08, top - .18, .022)
    elif c == "pill3":       # vertical pill
        plate(-.24, top - .2, .2, .56, .1); [lens(-.24, top - .02 - k * .18, .07) for k in range(3)]; fl(-.1, top - .03, .02)
    elif c == "round":       # large round island
        slab("disc", circ(0, top - .2, .24), b0 - .04, b0 + .01, frame, .012, root)
        slab("discglass", circ(0, top - .2, .215), b0 - .045, b0 - .035, darkglass, 0, root)
        lens(-.09, top - .11, .07); lens(.09, top - .11, .07); lens(-.09, top - .29, .07); lens(.09, top - .29, .07)
    elif c == "square3":
        plate(-.15, top - .17, .42, .44, .09); lens(-.25, top - .07, .08); lens(-.25, top - .27, .08); lens(-.06, top - .07, .06); fl(-.06, top - .26)
    elif c == "hpill":       # horizontal pill in the middle, light strips around it
        plate(0, top - .15, .44, .2, .1, darkglass); lens(-.13, top - .15, .06); lens(0, top - .15, .06); lens(.13, top - .15, .045)
        if p.get("glyph"):
            glow = mat("glyph", "#FFFFFF", .3, 0, 0, 3.0)
            slab("glyph1", rrect(0, top - .02, .5, .016, .008), b0 - .012, b0 - .004, glow, 0, root)
            slab("glyph2", rrect(-.27, top - .45, .016, .5, .008), b0 - .012, b0 - .004, glow, 0, root)
    elif c == "stack":       # vertical strip at the edge
        plate(-.24, top - .22, .2, .6, .1); [lens(-.24, top - .04 - k * .18, .065) for k in range(3)]; fl(-.08, top - .04)
    elif c == "rect2":
        plate(-.17, top - .14, .34, .36, .08); lens(-.24, top - .07, .07); lens(-.24, top - .23, .07); fl(-.08, top - .07)
    elif c == "squircle":
        plate(-.15, top - .17, .44, .44, .16); lens(-.25, top - .07, .085); lens(-.25, top - .28, .085); fl(-.05, top - .07)

    root.location = (0, 0, ph + .002)
    root.rotation_euler = (0, 0, math.radians(22 if face == "back" else 202))
    return finish(sc, col, ph)


def finish(sc, col, ph):
    def light(name, energy, color, loc, target, size):
        L = bpy.data.lights.new("PA_" + name, "AREA"); L.energy = energy; L.color = color
        L.shape, L.size = "DISK", size
        o = bpy.data.objects.new("PA_" + name, L); col.objects.link(o); o.location = loc
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return o

    # Soft studio light: big key, gentle fill, a rim from behind for the edges.
    light("key", 380, (1, .97, .92), (-3.6, -4.2, 4.6), (0, 0, 1.0), 4.5)
    light("fill", 80, (.92, .95, 1), (4.2, -3.4, 2.2), (0, 0, 1.0), 4.0)
    light("rim", 220, (1, 1, 1), (.6, 1.9, 4.2), (0, 0, 1.2), 2.2)

    cam = bpy.data.cameras.new("PA_cam"); cam.lens = 60
    co = bpy.data.objects.new("PA_cam", cam); col.objects.link(co)
    co.location = (.08, -5.0, 1.55)
    co.rotation_euler = (Vector((0, 0, .92)) - co.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = co

    wd = bpy.data.worlds.new("PA_world"); sc.world = wd; wd.use_nodes = True
    bg = next((n for n in wd.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg:
        bg.inputs[0].default_value = (.8, .8, .82, 1); bg.inputs[1].default_value = .2
    return sc


def setup(sc, w, h, samples, path):
    sc.render.engine = "CYCLES"
    dev = "CPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = kind; prefs.get_devices()
            if any(x.type == kind for x in prefs.devices):
                for x in prefs.devices:
                    x.use = x.type == kind
                dev = "GPU"; break
        except TypeError:
            pass
    sc.cycles.device = dev
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Base Contrast"
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.image_settings.file_format = "PNG"
    r.filepath = path
    return dev
