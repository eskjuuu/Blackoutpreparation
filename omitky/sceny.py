import sys, math
sys.path.insert(0, '/tmp/claude-0/s/691459732582/scratchpad')
_argv = sys.argv; sys.argv = ['x', 'none']
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter
from wall import (img, wallmask, Hm, PW, PH, canvas, circle, ellipse, poly, line, petal_pts,
                  rosette, branch, stripes, noise, leaf)
from orn import lace_mandala, mesh_blob, ring_dots
sys.argv = _argv

OUT = '/home/user/Blackoutpreparation/omitky/'

# ---------- clean plaster texture from the real photo (no socket, no ceiling) ----------
Hinv = np.linalg.inv(Hm)
plane = cv2.warpPerspective(img, Hinv, (PW, PH))
valid = cv2.warpPerspective((wallmask > 0.5).astype(np.float32), Hinv, (PW, PH)) > 0.5
Lp = plane.mean(2)

def clone_fill(L, holes, dx, dy):
    src = np.roll(np.roll(L, dy, 0), dx, 1)
    m = gaussian_filter(cv2.dilate(holes.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32), 8)
    m = np.clip(m * 1.5, 0, 1)
    return L * (1 - m) + src * m

holes = ~valid
sock = holes.copy(); sock[:1000] = False
top = holes.copy(); top[1000:] = False
Lc = clone_fill(Lp, sock, -480, 0)
Lc = clone_fill(Lc, top, 0, -420)
Lc = Lc[60:2260]
Lc = np.concatenate([Lc, Lc[::-1][:PH - Lc.shape[0]]], 0)
Lc = Lc / gaussian_filter(Lc, 120)          # remove original lighting
FINE = Lc / gaussian_filter(Lc, 5)
MID = gaussian_filter(Lc, 5)

def tex_variant(k):
    f, m = FINE, MID
    if k & 1: f, m = f[:, ::-1], m[:, ::-1]
    if k & 2: f, m = f[::-1], m[::-1]
    return np.ascontiguousarray(f), np.ascontiguousarray(m)

def plane_layer(c):
    return cv2.resize(c, (PW, PH), interpolation=cv2.INTER_AREA).astype(np.float32) / 255

def render_plane(color, layers, light, tint=None, tint_amt=0.0, seed=1, k=0, ldir=(0.8, 0.5),
                 contrast=1.0, relief_scale=1.0):
    fine, mid = tex_variant(k)
    h = np.zeros((PH, PW), np.float32); fm = np.zeros((PH, PW), np.float32)
    for layer, height in layers:
        m = plane_layer(layer)
        mb = gaussian_filter(m, 0.9)
        band = np.clip(gaussian_filter(m, 2.5) * 4, 0, 1) * np.clip((1 - gaussian_filter(m, 2.5)) * 4, 0, 1)
        jag = mb + band * (0.16 * noise((PH, PW), 1.2, seed) + 0.08 * noise((PH, PW), 4, seed + 1))
        m2 = np.clip((jag - 0.45) * 5, 0, 1)
        h = np.maximum(h, gaussian_filter(m2, 1.6) * height * relief_scale)
        fm = np.maximum(fm, m2)
    gy, gx = np.gradient(h)
    shade = 1 + 1.3 * (ldir[0] * gx + ldir[1] * gy)
    sx, sy = int(round(2 * ldir[0] / max(abs(ldir[0]), abs(ldir[1])))), int(round(2 * ldir[1] / max(abs(ldir[0]), abs(ldir[1]))))
    hs = np.roll(np.roll(h, sy, 0), sx, 1)
    shade *= 1 - 0.35 * gaussian_filter(np.clip(hs - h, 0, None), 1.2)
    shade *= 1 - 0.25 * np.clip(gaussian_filter(h, 5) - h, 0, None)
    fine_r = 1 + 0.45 * (fine - 1) + 0.025 * noise((PH, PW), 0.8, seed + 5)
    tex = (1 - fm) * fine * mid + fm * fine_r * (1 + 0.3 * (mid - 1))
    tex = 1 + (tex - 1) * contrast
    out = np.array(color, np.float32)[None, None] * (light * tex * shade)[..., None]
    if tint is not None:
        t = np.array(tint, np.float32)[None, None] * (light * fine_r * shade)[..., None]
        a = (fm * tint_amt)[..., None]
        out = out * (1 - a) + t * a
    return out

yy, xx = np.mgrid[0:PH, 0:PW].astype(np.float32)

def warp_into(scene, smask, src, quad, region=None):
    Hs, Ws = scene.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [PW, 0], [PW, PH], [0, PH]]), np.float32(quad))
    w = cv2.warpPerspective(src, M, (Ws, Hs), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    m = np.zeros((Hs, Ws), np.uint8)
    cv2.fillPoly(m, [np.int32(np.round(np.float32(region if region is not None else quad) * 16))], 255, cv2.LINE_AA, 4)
    m = m.astype(np.float32)[..., None] / 255
    scene[:] = scene * (1 - m) + w * m
    return m

def finish(scene, name, seed):
    Hs, Ws = scene.shape[:2]
    y, x = np.mgrid[0:Hs, 0:Ws].astype(np.float32)
    vig = 1 - 0.22 * (((x - Ws / 2) / Ws) ** 2 + ((y - Hs / 2) / Hs) ** 2) * 2
    s = scene * vig[..., None]
    s = cv2.GaussianBlur(s, (0, 0), 0.55)
    s += 2.4 * noise((Hs, Ws), 0.6, seed)[..., None]
    s = np.clip(s, 0, 255).astype(np.uint8)
    Image.fromarray(s).save(OUT + name, quality=88)
    print('saved', name)

def smooth_surface(Hs, Ws, base, grad, seed, amp=3.0):
    # ceilings, painted frames: smooth with faint roller noise
    y, x = np.mgrid[0:Hs, 0:Ws].astype(np.float32)
    g = grad(x, y)
    n = amp * noise((Hs, Ws), 3, seed)
    return np.array(base, np.float32)[None, None] * g[..., None] + n[..., None]

which = sys.argv[1:] or ['A', 'B', 'C', 'D']

# ---------------- A: frontal detail, raking window light ----------------
if 'A' in which:
    m = canvas(); bg = canvas()
    mesh_blob(bg, 900, 1250, 800, 520, 14, 11)
    lace_mandala(m, 1250, 800, 820, 0)
    lace_mandala(m, 250, 1750, 560, 1)
    lace_mandala(m, 1500, 2050, 330, 1)
    light = 0.78 + 0.42 * np.exp(-xx / 1100) - 0.06 * (yy / PH)
    p = render_plane((182, 170, 152), [(bg, 0.55), (m, 1.6)], light, (212, 202, 184), 0.55, seed=101, k=1,
                     ldir=(0.92, 0.38), relief_scale=1.15)
    sc = np.zeros((1900, 1450, 3), np.float32)
    warp_into(sc, None, p, [(-60, -80), (1520, -40), (1500, 1960), (-40, 1940)])
    finish(sc, '09_detail_okno_piskova.jpg', 1)

# ---------------- B: inside corner with ceiling ----------------
if 'B' in which:
    Hs, Ws = 1900, 1400
    sc = smooth_surface(Hs, Ws, (196, 199, 199), lambda x, y: 0.92 + 0.08 * (x / Ws), 5, 2.0)
    m = canvas(); st = canvas()
    stripes(st, 0, 0, PW, PH, 10, 21)
    lace_mandala(m, 1050, 1000, 760, 1)
    branch(m, [(150, 2100), (350, 1700), (300, 1300)], 22, leaves=10, scale=1.0)
    lightL = 0.95 - 0.25 * (xx / PW) - 0.08 * (yy / PH)
    left = render_plane((106, 103, 100), [(st, 0.5), (m, 1.6)], lightL, (192, 180, 152), 0.65, seed=201, k=0,
                        ldir=(0.7, 0.6), contrast=1.15)
    m2 = canvas()
    lace_mandala(m2, 520, 2200, 900, 0)
    lightR = 0.62 + 0.18 * (xx / PW) - 0.06 * (yy / PH)
    right = render_plane((106, 103, 100), [(m2, 1.6)], lightR, (192, 180, 152), 0.6, seed=202, k=3,
                         ldir=(0.7, 0.6), contrast=1.15)
    cx = 820
    fl = render_plane((150, 146, 138), [], 0.85 + 0.0 * yy, seed=203, k=2, contrast=0.7)
    warp_into(sc, None, fl, [(-600, 1700), (2000, 1700), (2000, 3200), (-600, 3200)],
              region=[(-10, 1600), (1410, 1600), (1410, 1910), (-10, 1910)])
    warp_into(sc, None, left, [(-200, 30), (cx, 260), (cx, 1700), (-200, 2050)])
    warp_into(sc, None, right, [(cx, 260), (cx + 1100, -10), (cx + 1100, 2100), (cx, 1700)])
    # soft corner shadow and ceiling line shadow
    y, x = np.mgrid[0:Hs, 0:Ws].astype(np.float32)
    sc *= (1 - 0.12 * np.exp(-np.abs(x - cx) / 14))[..., None]
    topL = 30 + (260 - 30) * (x + 200) / (cx + 200)
    topR = 260 + (-10 - 260) * (x - cx) / 1100
    topy = np.where(x < cx, topL, topR)
    sc *= (1 - 0.10 * np.exp(-np.clip(y - topy, 0, None) / 10) * (y > topy))[..., None]
    finish(sc, '10_kout_grafit.jpg', 2)

# ---------------- C: hallway with door opening and screed floor ----------------
if 'C' in which:
    Hs, Ws = 1900, 1400
    sc = smooth_surface(Hs, Ws, (200, 202, 202), lambda x, y: 0.95 + 0.05 * (x / Ws), 6, 2.0)
    m = canvas(); bg = canvas()
    mesh_blob(bg, 700, 1100, 650, 700, 14, 31)
    lace_mandala(m, 650, 900, 600, 0)
    lace_mandala(m, 260, 1850, 380, 1)
    lace_mandala(m, 1250, 1750, 300, 1)
    for i, (x, y, r) in enumerate([(1350, 450, 140), (1450, 1150, 110)]):
        rosette(m, x, y, r, 40 + i)
    light = 0.95 - 0.12 * (xx / PW) - 0.10 * (yy / PH) + 0.06 * np.exp(-((xx - 300) ** 2 + (yy - 300) ** 2) / 8e5)
    wallp = render_plane((214, 208, 196), [(bg, 0.5), (m, 1.5)], light, (238, 234, 224), 0.4, seed=301, k=2,
                         ldir=(0.75, 0.6), contrast=0.95)
    # wall, slight perspective
    warp_into(sc, None, wallp, [(-80, -60), (1120, 40), (1120, 1560), (-80, 1640)])
    # floor screed from the same texture, darker, flattened in perspective
    fl = render_plane((150, 146, 138), [], 0.9 - 0.25 * (yy / PH), seed=302, k=1, contrast=0.7)
    warp_into(sc, None, fl, [(-80, 1640 - 2), (1120, 1560 - 2), (2600, 2500), (-900, 3600)],
              region=[(-80, 1638), (1120, 1558), (1400, 1600), (1400, 1900), (0, 1900), (-80, 1900)])
    # floor contact shadow
    y, x = np.mgrid[0:Hs, 0:Ws].astype(np.float32)
    fy = 1640 + (1560 - 1640) * (x + 80) / 1200
    sc *= (1 - 0.18 * np.exp(-np.abs(y - fy) / 9))[..., None]
    # door opening on the right: dark interior + white architrave
    d = np.zeros((Hs, Ws), np.float32)
    jx = 1120
    interior = (x > jx + 95) & (y >= 80) & (y < 1560)
    sc[interior] = (np.array([70, 68, 64])[None] * (0.8 + 0.3 * ((x[interior] - jx) / 300))[:, None])
    arch = (x > jx) & (x <= jx + 95) & (y > 70) & (y < 1600)
    shade = 0.93 + 0.08 * np.cos((x[arch] - jx) / 95 * math.pi)
    sc[arch] = np.array([228, 229, 226])[None] * shade[:, None]
    sc[(x > jx) & (y < 80)] = np.array([200, 202, 202])[None]
    sc *= (1 - 0.18 * np.exp(-np.clip(jx - x, 0, None) / 6) * (x < jx) * (y < 1600))[..., None]
    finish(sc, '11_chodba_dvere_perlova.jpg', 3)

# ---------------- D: staircase wall with handrail ----------------
if 'D' in which:
    Hs, Ws = 1900, 1400
    sc = np.zeros((Hs, Ws, 3), np.float32)
    m = canvas(); bg = canvas()
    mesh_blob(bg, 1000, 900, 700, 420, 14, 41)
    lace_mandala(m, 1250, 600, 640, 1)
    lace_mandala(m, 380, 1250, 430, 0)
    branch(m, [(0, 2000), (700, 1500), (1500, 1300)], 42, leaves=16, scale=1.0)
    light = 0.9 + 0.12 * (xx / PW) - 0.12 * (yy / PH)
    wallp = render_plane((150, 140, 128), [(bg, 0.55), (m, 1.6)], light, (196, 186, 168), 0.55, seed=401, k=3,
                         ldir=(-0.7, 0.65), contrast=1.05)
    warp_into(sc, None, wallp, [(-30, -40), (1430, -40), (1430, 1940), (-30, 1940)])
    y, x = np.mgrid[0:Hs, 0:Ws].astype(np.float32)
    # concrete stair stringer: sawtooth from bottom-left up to the right
    rise, run, n0 = 120, 190, 0
    conc = render_plane((140, 137, 132), [], 1.0 - 0.15 * (yy / PH) + 0.05 * noise((PH, PW), 60, 9), seed=402, k=0, contrast=1.0)
    conc = cv2.resize(conc, (Ws, Hs))
    base_y = 1900 + 60
    stair = np.zeros((Hs, Ws), bool); nose = np.zeros((Hs, Ws), np.float32)
    for i in range(12):
        x0 = -100 + i * run; ytop = base_y - (i + 1) * rise
        r = (x >= x0) & (x < x0 + run) & (y >= ytop)
        stair |= r
        nose = np.maximum(nose, ((x >= x0) & (x < x0 + run) & (y >= ytop) & (y < ytop + 16)).astype(np.float32))
    # diagonal underside line (stringer)
    stair &= True
    a = stair.astype(np.float32)
    a = gaussian_filter(a, 0.7)[..., None]
    shaded = conc * (1 + 0.22 * nose[..., None])
    sc[:] = sc * (1 - a) + shaded * a
    # wall shadow just above each tread
    above = np.zeros((Hs, Ws), np.float32)
    for i in range(12):
        x0 = -100 + i * run; ytop = base_y - (i + 1) * rise
        r = (x >= x0) & (x < x0 + run) & (y < ytop) & (y > ytop - 30)
        above[r] = np.exp(-(ytop - y[r]) / 8)
        rr = (x >= x0 + run) & (x < x0 + run + 20) & (y > ytop - rise) & (y < ytop)
    sc *= (1 - 0.2 * above)[..., None]
    # tread tops seen from above: lighter strip receding toward the wall
    for i in range(12):
        x0 = -100 + i * run; ytop = base_y - (i + 1) * rise
        pts = np.int32([[x0, ytop], [x0 + run, ytop], [x0 + run - 22, ytop - 34], [x0 - 22, ytop - 34]])
        tm = np.zeros((Hs, Ws), np.uint8); cv2.fillPoly(tm, [pts], 255, cv2.LINE_AA)
        tm = (tm.astype(np.float32) / 255)[..., None]
        top_col = conc * 1.22
        sc[:] = sc * (1 - tm) + top_col * tm
        # riser edge shadow on the side face just under the nosing
        r = (x >= x0) & (x < x0 + run) & (y >= ytop + 16) & (y < ytop + 40)
        sc[r] *= 0.93
    # steel handrail parallel to the stair, with brackets and wall shadow
    slope = -rise / run
    def rail_y(xv): return 1240 + slope * (xv - 0) + 0
    xs = np.arange(Ws, dtype=np.float32)
    ry = rail_y(xs)
    sh = np.zeros((Hs, Ws), np.float32)
    for dx_, dy_, w in [(14, 26, 1.0)]:
        d = np.abs(y - (rail_y(x - dx_) + dy_))
        sh = np.maximum(sh, np.exp(-(d / 14) ** 2) * w)
    for bx in (200, 650, 1100):
        by = rail_y(bx)
        sh[int(by):int(by + 90), bx + 10:bx + 30] = np.maximum(sh[int(by):int(by + 90), bx + 10:bx + 30], 0.8)
    sc *= (1 - 0.35 * gaussian_filter(sh, 6) * (~stair))[..., None]
    for bx in (200, 650, 1100):
        by = int(rail_y(bx))
        sc[by:by + 70, bx - 6:bx + 6] = np.array([40, 40, 42])
        cv2.circle(sc, (bx, by + 70), 18, (52, 52, 54), -1, cv2.LINE_AA)
    d = (y - ry[None, :])
    rail = np.abs(d) < 17
    prof = np.clip(1 - (d / 17) ** 2, 0, 1)
    col = 30 + 70 * np.clip(1 - np.abs(d + 7) / 7, 0, 1) + 15 * prof
    sc[rail] = np.repeat(col[rail][:, None], 3, 1) * np.array([1.0, 1.0, 1.04])[None]
    finish(sc, '12_schodiste_madlo.jpg', 4)
