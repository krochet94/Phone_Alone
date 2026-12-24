"""PhoneAlone catalog art: each phone alone in its own room.

The phones are stylised illustrations that only hint at each model's camera
layout; they are not replicas of the real products. Run with render.py.
Every scene is built from scratch in a new file; nothing else is touched.
"""
import bpy, math

# slug -> room colours, body colour, camera layout, front style, size
PHONES = {
    "huawei-p30-pro":     dict(wall="#6C5BB5", floor="#45378A", plinth="#D3CCF0", body="#9FC6E8", cams="stack", front="hole"),
    "infinix-hot-11s":    dict(wall="#2E8F6E", floor="#1C5E48", plinth="#BFE3D3", body="#4B3E8F", cams="square3", front="hole"),
    "apple-iphone-13-pro": dict(wall="#D98A5F", floor="#A55A35", plinth="#F3D2BD", body="#9DB6CF", cams="tri", front="notch"),
    "samsung-galaxy-s21-ultra": dict(wall="#8F2D3C", floor="#5E1A26", plinth="#E8C3C8", body="#26272B", cams="contour", front="hole"),
    "xiaomi-11t-pro":     dict(wall="#3D5FC4", floor="#263F8C", plinth="#AFC0F0", body="#D8DCE3", cams="rect3", front="hole"),
    "vivo-x70":           dict(wall="#F0C24B", floor="#C8932A", plinth="#FBE7B0", body="#2A2B30", cams="rect2", front="hole"),
    "oppo-reno-10x":      dict(wall="#E59BAC", floor="#BE6A80", plinth="#F9DDE2", body="#1F5E55", cams="center", front="hole"),
    "realme-gt-master":   dict(wall="#E8703A", floor="#B9471F", plinth="#F6C9A8", body="#B8B2A6", cams="rect3", front="hole"),
    "realme-9-5g-speed":  dict(wall="#1F7F80", floor="#125658", plinth="#8FCBC4", body="#F3E3D0", cams="rect3", front="hole"),
    "apple-iphone-se":    dict(wall="#8A9A4B", floor="#5F6D2E", plinth="#D5DDAF", body="#B3202C", cams="single", front="bezel", small=True),
    "poco-x4-gt":         dict(wall="#4A4F5C", floor="#2E323C", plinth="#C9CCD4", body="#5E9BD6", cams="rect3", front="hole"),
}
EMPTY = dict(wall="#CFCBDC", floor="#9C97AE", plinth="#F6F5FA")  # empty-cart room

def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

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

def build(name, p, face="back"):
    sc = bpy.data.scenes.new(name)
    col = sc.collection

    def add(name, verts, faces, m, bevel=0, parent=None, smooth=True):
        me = bpy.data.meshes.new("PA_" + name)
        me.from_pydata(verts, [], faces)
        me.validate()
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        me.materials.append(m)
        ob = bpy.data.objects.new("PA_" + name, me)
        col.objects.link(ob)
        ob.parent = parent
        if bevel:
            b = ob.modifiers.new("Bevel", "BEVEL")
            b.width, b.segments, b.limit_method, b.angle_limit = bevel, 5, "ANGLE", math.radians(40)
            b.harden_normals = False
        if smooth:
            for f in me.polygons: f.use_smooth = len(f.vertices) == 4
        return ob

    def box(name, lo, hi, m, bevel=0):
        x0, y0, z0 = lo; x1, y1, z1 = hi
        v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
        f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        return add(name, v, f, m, bevel, smooth=False)

    def slab(name, outline, y0, y1, m, bevel=0, parent=None):
        n = len(outline)
        v = [(x, y0, z) for x, z in outline] + [(x, y1, z) for x, z in outline]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
        f += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        return add(name, v, f, m, bevel, parent)

    def rrect(cx, cz, w, h, r, s=14):
        pts = []
        for ax, az, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(s + 1):
                a = math.radians(a0 + 90 * i / s)
                pts.append((cx + ax * (w / 2 - r) + r * math.cos(a), cz + az * (h / 2 - r) + r * math.sin(a)))
        return pts

    def circ(cx, cz, r, s=64):
        return [(cx + r * math.cos(2 * math.pi * i / s), cz + r * math.sin(2 * math.pi * i / s)) for i in range(s)]

    # --- room: back wall, right wall, floor, ceiling, left wall with a four-pane window
    W, D, H, t = 1.45, 1.5, 2.9, .12
    wall, floor = mat("wall", p["wall"], .85), mat("floor", p["floor"], .5)
    box("back", (-W - t, D, -t), (W + t, D + t, H + t), wall)
    box("right", (W, -2.4, -t), (W + t, D, H + t), wall)
    box("floor", (-W - t, -2.4, -t), (W + t, D, 0), floor)
    box("ceiling", (-W - t, -2.4, H), (W + t, D, H + t), wall)
    y0, y1, z0, z1 = -.75, .55, 1.0, 2.45
    for n, lo, hi in (("l1", (-W - t, -2.4, 0), (-W, y0, H)), ("l2", (-W - t, y1, 0), (-W, D, H)),
                      ("l3", (-W - t, y0, 0), (-W, y1, z0)), ("l4", (-W - t, y0, z1), (-W, y1, H)),
                      ("m1", (-W - t, (y0 + y1) / 2 - .035, z0), (-W, (y0 + y1) / 2 + .035, z1)),
                      ("m2", (-W - t, y0, (z0 + z1) / 2 - .035), (-W, y1, (z0 + z1) / 2 + .035))):
        box(n, lo, hi, wall)
    box("skirt", (-W, D - .035, 0), (W, D, .17), floor, .01)

    # --- plinth
    ph = .46
    pl = mat("plinth", p["plinth"], .7)
    s = 96; R = .56
    v = [(R * math.cos(2 * math.pi * i / s), R * math.sin(2 * math.pi * i / s), z) for z in (0, ph) for i in range(s)]
    f = [tuple(range(s - 1, -1, -1)), tuple(range(s, 2 * s))] + [(i, (i + 1) % s, s + (i + 1) % s, s + i) for i in range(s)]
    add("plinth", v, f, pl, .025)

    # --- phone: a stylised shape that hints at the model's camera layout. -Y is the back.
    if face == "empty":
        return finish(sc, col, ph)
    root = bpy.data.objects.new("PA_phone", None); col.objects.link(root)
    small = p.get("small")
    w, h, d = (.70, 1.40, .085) if small else (.80, 1.62, .088)
    body = mat("body", p["body"], .34, 0, .35)
    rail = mat("rail", p["body"], .25, .85)
    glass, ring = mat("glass", "#07090F", .06, 0, 1), mat("ring", "#D9D6CF", .22, 1)
    cz = h / 2
    r_out = .09 if small else .13
    slab("rail", rrect(0, cz, w, h, r_out), -d / 2, d / 2, rail, .018, root)
    slab("backplate", rrect(0, cz, w - .03, h - .03, r_out - .013), -d / 2 - .007, -d / 2 + .02, body, .006, root)
    front_m = glass if p["front"] != "bezel" else mat("bezelw", "#0C0D12", .1, 0, 1)
    slab("bezel", rrect(0, cz, w - .03, h - .03, r_out - .013), d / 2 - .02, d / 2 + .005, front_m, .004, root)
    scr = mat("screen", p["wall"], .2, 0, 1, .9)
    if p["front"] == "bezel":   # big forehead and chin, home button
        slab("screen", rrect(0, cz, w - .09, h - .40, .01), d / 2, d / 2 + .0065, scr, 0, root)
        slab("home", circ(0, .1, .055), d / 2 + .004, d / 2 + .008, ring, .003, root)
    else:
        slab("screen", rrect(0, cz, w - .075, h - .075, r_out - .035), d / 2, d / 2 + .0065, scr, 0, root)
        if p["front"] == "notch":
            slab("notch", rrect(0, h - .085, .30, .07, .03), d / 2 + .006, d / 2 + .009, glass, 0, root)
        else:
            slab("hole", circ(0, h - .1, .022), d / 2 + .006, d / 2 + .009, glass, 0, root)
    b0 = -d / 2 - .007
    def lens(x, z, r):
        slab("ring", circ(x, z, r), b0 - .055, b0, ring, .008, root)
        slab("lens", circ(x, z, r * .82), b0 - .058, b0 - .03, glass, .004, root)
        slab("iris", circ(x, z, r * .34), b0 - .0595, b0 - .05, mat("iris", "#25345E", .1, 0, 1), 0, root)
    def plate(cx, z, pw, phh, r, m=rail):
        slab("plate", rrect(cx, z, pw, phh, r), b0 - .028, b0 + .01, m, .01, root)
    flash = mat("flash", "#FFF3D6", .4, 0, 0, .4)
    def fl(x, z, r=.026):
        slab("flash", circ(x, z, r), b0 - .034, b0 - .02, flash, 0, root)
    top = h - .13
    c = p["cams"]
    if c == "stack":        # P30-style vertical strip, flash beside it
        plate(-.24, top - .26, .22, .64, .11); [lens(-.24, top - .26 + k * .19, .082) for k in (1, 0, -1)]; fl(-.07, top - .06)
    elif c == "contour":    # tall module running into the rail
        plate(-.215, top - .30, .30, .80, .15, body); [lens(-.215, top - .30 + k * .2, .1) for k in (1, 0, -1)]
        fl(-.02, top - .06); lens(-.02, top - .22, .04)
    elif c == "square3":
        plate(-.15, top - .18, .42, .44, .1); lens(-.24, top - .08, .08); lens(-.24, top - .28, .08); lens(-.06, top - .08, .06); fl(-.06, top - .27)
    elif c == "tri":        # square module, lenses in a triangle
        plate(-.15, top - .17, .42, .42, .1); lens(-.245, top - .075, .085); lens(-.245, top - .265, .085); lens(-.06, top - .17, .085); fl(-.06, top - .05, .022)
    elif c == "rect3":
        plate(-.14, top - .2, .44, .52, .07); lens(-.25, top - .08, .09); lens(-.25, top - .31, .08); lens(-.04, top - .09, .06); fl(-.04, top - .28)
    elif c == "rect2":
        plate(-.15, top - .18, .42, .46, .06, mat("plate2", "#5A5C66", .3, .6)); lens(-.25, top - .08, .09); lens(-.25, top - .28, .09); lens(-.06, top - .09, .055); fl(-.06, top - .26)
    elif c == "center":     # flush vertical stack in the middle, no bump
        plate(0, top - .22, .17, .60, .085, glass); [lens(0, top - .22 + k * .19, .065) for k in (1, 0, -1)]; fl(0, top - .62)
    elif c == "single":
        lens(-.22, top - .02, .075); fl(-.09, top - .02, .022)
    slab("button", rrect(0, 0, .05, .2, .02), 0, .02, rail, .004, root)
    btn = [o for o in col.objects if o.name.startswith("PA_button")][-1]
    btn.location = (w / 2 - .008, 0, h * .67); btn.rotation_euler = (0, 0, math.radians(-90))
    root.location = (0, 0, ph + .002)
    root.rotation_euler = (0, 0, math.radians(24 if face == "back" else 204))
    return finish(sc, col, ph)

def finish(sc, col, ph):

    # --- light: sun through the window, plus a soft fill from the open side
    def light(kind, name, energy, color, loc, target=None, size=1):
        L = bpy.data.lights.new("PA_" + name, kind); L.energy = energy; L.color = color
        if kind == "SUN": L.angle = math.radians(1.2)
        else: L.shape, L.size = "DISK", size
        o = bpy.data.objects.new("PA_" + name, L); col.objects.link(o); o.location = loc
        from mathutils import Vector
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return o
    light("SUN", "sun", 9, (1, .9, .76), (-4, -2.1, 3.7), (0.1, .35, 1.05))
    light("AREA", "fill", 75, (.93, .95, 1), (.9, -4.6, 2.5), (0, .3, 1.2), 3.2)
    light("AREA", "top", 14, (1, .97, .92), (0, -.2, 2.85), (0, 0, 0), 1.6)

    cam = bpy.data.cameras.new("PA_cam"); cam.lens = 62
    co = bpy.data.objects.new("PA_cam", cam); col.objects.link(co)
    from mathutils import Vector
    co.location = (.12, -6.6, 1.62)
    co.rotation_euler = (Vector((0, 0, 1.28)) - co.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = co

    wd = bpy.data.worlds.new("PA_world"); sc.world = wd; wd.use_nodes = True
    bg = next((n for n in wd.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg: bg.inputs[0].default_value = (.6, .72, 1, 1); bg.inputs[1].default_value = .35
    return sc

def setup(sc, w, h, samples, path):
    sc.render.engine = "CYCLES"
    dev = "CPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = kind; prefs.get_devices()
            if any(x.type == kind for x in prefs.devices):
                for x in prefs.devices: x.use = x.type == kind
                dev = "GPU"; break
        except TypeError: pass
    sc.cycles.device = dev
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.image_settings.file_format = "PNG"
    r.filepath = path
    return dev
