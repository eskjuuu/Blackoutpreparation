import numpy as np, cv2, sys, math
from PIL import Image
from scipy.ndimage import gaussian_filter

SRC = '/root/.claude/uploads/490b0c8d-9e0f-52f6-a1d9-9d9df0add5c3/55acd890-image.jpg'
img = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W = img.shape[:2]
L = img.mean(2)
rng0 = np.random.default_rng(7)

# ---------------- wall mask ----------------
def fit_line(xs, ys):
    a, b = np.polyfit(xs, ys, 1); return a, b
warm = img[..., 0] - img[..., 2]
warm_s = gaussian_filter(warm, 3)
Ls = gaussian_filter(L, 3)
tx, ty, bx, by = [], [], [], []
for x in range(40, 1260, 20):
    col = warm_s[:, x]
    ys = np.where(col > 12)[0]
    ys = ys[ys < 600]
    if len(ys): tx.append(x); ty.append(ys[0])
    lc = Ls[:, x]
    yy = np.where(lc[1400:] > 195)[0]
    if len(yy): bx.append(x); by.append(1400 + yy[0])
ta, tb = 0.41, -195.0
ba, bb = fit_line(bx, by)
print('top', ta, tb, 'bottom', ba, bb)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
top = ta * xx + tb + 2
mask = (yy > top).astype(np.float32)
# ragged bottom edge from luminance
bottom_line = ba * xx + bb
lowzone = yy > bottom_line - 60
white = gaussian_filter(L, 1.5) > 192
below = lowzone & white
# everything below first white pixel per column in lowzone is excluded
cum = np.cumsum(below, axis=0) > 0
mask[cum] = 0
mask[yy > bottom_line + 40] = 0
# right screenshot border
mask[:, 1277:] = 0
# socket box
sock = np.zeros((H, W), np.uint8)
cv2.rectangle(sock, (650, 1198), (848, 1246), 255, -1)
cv2.circle(sock, (650, 1222), 26, 255, -1); cv2.circle(sock, (848, 1222), 26, 255, -1)
sock = sock > 0
mask[sock] = 0
mask = gaussian_filter(mask, 1.0)
wallmask = mask

# wall plane homography (plane coords -> image)
PW, PH = 1800, 2300
xr = 1276
quad = np.float32([[0, tb], [xr, ta * xr + tb], [xr, ba * xr + bb], [0, bb]])
rect = np.float32([[0, 0], [PW, 0], [PW, PH], [0, PH]])
Hm = cv2.getPerspectiveTransform(rect, quad)

# ---------------- texture decomposition ----------------
Lb = gaussian_filter(L, 45)
fine = L / (gaussian_filter(L, 5) + 1e-3)
mid = gaussian_filter(L, 5) / (Lb + 1e-3)
wm = wallmask > 0.5
Lb_mean = Lb[wm].mean()

def noise(shape, sigma, seed):
    r = np.random.default_rng(seed).standard_normal(shape).astype(np.float32)
    n = gaussian_filter(r, sigma)
    return n / (n.std() + 1e-6)

# ---------------- pattern drawing (plane coords, 2x supersample) ----------------
S = 2
def canvas():
    return np.zeros((PH * S, PW * S), np.uint8)
def P(x, y): return (int(round(x * S * 16)), int(round(y * S * 16)))
def circle(c, x, y, r, t=-1, v=255):
    cv2.circle(c, P(x, y), int(r * S * 16), v, t if t < 0 else max(1, int(t * S)), cv2.LINE_AA, 4)
def ellipse(c, x, y, a, b, ang, t=-1, v=255, a0=0, a1=360):
    cv2.ellipse(c, P(x, y), (int(a * S * 16), int(b * S * 16)), ang, a0, a1, v, t if t < 0 else max(1, int(t * S)), cv2.LINE_AA, 4)
def poly(c, pts, v=255):
    p = np.array([[int(round(x * S * 16)), int(round(y * S * 16))] for x, y in pts], np.int32)
    cv2.fillPoly(c, [p], v, cv2.LINE_AA, 4)
def line(c, p0, p1, t, v=255):
    cv2.line(c, P(*p0), P(*p1), v, max(1, int(t * S)), cv2.LINE_AA, 4)

def petal_pts(cx, cy, ang, r0, r1, w, n=24):
    pts = []
    for i in range(n + 1):
        s = i / n
        rr = r0 + (r1 - r0) * s
        ww = w * math.sin(math.pi * s) ** 0.8
        pts.append((rr, ww))
    for i in range(n, -1, -1):
        rr, ww = pts[i]
        pts.append((rr, -ww))
    out = []
    ca, sa = math.cos(ang), math.sin(ang)
    for rr, ww in pts:
        out.append((cx + rr * ca - ww * sa, cy + rr * sa + ww * ca))
    return out

def mandala(c, cx, cy, R, seed=1, detail=1.0):
    rg = np.random.default_rng(seed)
    # outer bands
    circle(c, cx, cy, R, 7)
    circle(c, cx, cy, R * 0.965, 3)
    n = int(140 * R / 600)
    for i in range(n):
        a = 2 * math.pi * i / n
        circle(c, cx + R * 0.93 * math.cos(a), cy + R * 0.93 * math.sin(a), R * 0.011)
    circle(c, cx, cy, R * 0.895, 3)
    # scallops
    n = 36
    for i in range(n):
        a = 2 * math.pi * i / n
        ellipse(c, cx + R * 0.84 * math.cos(a), cy + R * 0.84 * math.sin(a), R * 0.07, R * 0.045,
                math.degrees(a), 4, a0=-90, a1=90)
    # fan petals
    n = 24
    for i in range(n):
        a = 2 * math.pi * (i + 0.5) / n
        poly(c, petal_pts(cx, cy, a, R * 0.58, R * 0.79, R * 0.055))
        poly(c, petal_pts(cx, cy, a, R * 0.62, R * 0.75, R * 0.022), v=0)
        for k in (-1, 1):
            poly(c, petal_pts(cx, cy, a + k * 0.075, R * 0.6, R * 0.71, R * 0.012))
    circle(c, cx, cy, R * 0.565, 4)
    # mesh ring of small squares
    for rr in np.arange(R * 0.42, R * 0.54, R * 0.022):
        n = int(2 * math.pi * rr / (R * 0.022))
        off = rg.random()
        for i in range(n):
            a = 2 * math.pi * (i + off) / n
            x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
            s = R * 0.0075
            poly(c, [(x - s, y - s), (x + s, y - s), (x + s, y + s), (x - s, y + s)])
    circle(c, cx, cy, R * 0.405, 4)
    # triangle ring
    n = 48
    for i in range(n):
        a = 2 * math.pi * i / n; a2 = 2 * math.pi * (i + 0.5) / n; a3 = 2 * math.pi * (i + 1) / n
        r1, r2 = R * 0.33, R * 0.39
        poly(c, [(cx + r1 * math.cos(a) * 1.0, cy + r1 * math.sin(a)),
                 (cx + r2 * math.cos(a2), cy + r2 * math.sin(a2)),
                 (cx + r1 * math.cos(a3), cy + r1 * math.sin(a3))])
    circle(c, cx, cy, R * 0.32, 3)
    # inner flower
    n = 16
    for i in range(n):
        a = 2 * math.pi * i / n
        poly(c, petal_pts(cx, cy, a, R * 0.1, R * 0.29, R * 0.045))
        poly(c, petal_pts(cx, cy, a, R * 0.13, R * 0.25, R * 0.015), v=0)
    circle(c, cx, cy, R * 0.085)
    circle(c, cx, cy, R * 0.05, v=0)
    circle(c, cx, cy, R * 0.03)

def rosette(c, cx, cy, R, seed):
    rg = np.random.default_rng(seed)
    circle(c, cx, cy, R, 4)
    n = int(60 * R / 200)
    for i in range(n):
        a = 2 * math.pi * i / n
        circle(c, cx + R * 0.9 * math.cos(a), cy + R * 0.9 * math.sin(a), R * 0.025)
    n = rg.choice([8, 10, 12])
    for i in range(n):
        a = 2 * math.pi * i / n
        poly(c, petal_pts(cx, cy, a, R * 0.2, R * 0.8, R * 0.16))
        poly(c, petal_pts(cx, cy, a, R * 0.3, R * 0.7, R * 0.06), v=0)
        a2 = a + math.pi / n
        poly(c, petal_pts(cx, cy, a2, R * 0.35, R * 0.62, R * 0.05))
    circle(c, cx, cy, R * 0.16)
    circle(c, cx, cy, R * 0.08, v=0)

def dot_mesh(c, cx, cy, rx, ry, step, seed):
    rg = np.random.default_rng(seed)
    nz = noise((60, 60), 6, seed)
    for y in np.arange(cy - ry, cy + ry, step):
        for x in np.arange(cx - rx, cx + rx, step):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            j = nz[int((y - cy + ry) / (2 * ry) * 59), int((x - cx + rx) / (2 * rx) * 59)]
            if d + 0.35 * j < 0.8 and rg.random() > 0.08:
                circle(c, x, y, step * 0.28)

def leaf(c, x, y, ang, Lr, Wr):
    pts = petal_pts(x, y, ang, 0, Lr, Wr)
    poly(c, pts)
    ca, sa = math.cos(ang), math.sin(ang)
    line(c, (x + Lr * 0.12 * ca, y + Lr * 0.12 * sa), (x + Lr * 0.85 * ca, y + Lr * 0.85 * sa), 2.2, v=0)
    for k in range(1, 5):
        s = k / 5.5
        bx_, by_ = x + Lr * s * ca, y + Lr * s * sa
        for sgn in (-1, 1):
            a2 = ang + sgn * 0.7
            line(c, (bx_, by_), (bx_ + Wr * 0.6 * math.cos(a2), by_ + Wr * 0.6 * math.sin(a2)), 1.4, v=0)

def branch(c, pts, seed, leaves=14, scale=1.0):
    rg = np.random.default_rng(seed)
    pts = np.array(pts, float)
    # quadratic bezier chain
    t = np.linspace(0, 1, 200)
    p0, p1, p2 = pts
    curve = ((1 - t) ** 2)[:, None] * p0 + (2 * (1 - t) * t)[:, None] * p1 + (t ** 2)[:, None] * p2
    for i in range(len(curve) - 1):
        line(c, curve[i], curve[i + 1], 9 * scale * (1.2 - t[i] * 0.6))
    for k in range(leaves):
        i = int((k + 0.5) / leaves * 199)
        x, y = curve[i]
        d = curve[min(i + 1, 199)] - curve[max(i - 1, 0)]
        base = math.atan2(d[1], d[0])
        side = 1 if k % 2 else -1
        ang = base + side * (0.7 + rg.random() * 0.4)
        leaf(c, x, y, ang, (95 + rg.random() * 45) * scale, (32 + rg.random() * 10) * scale)

def stripes(c, x0, y0, x1, y1, step, seed):
    rg = np.random.default_rng(seed)
    for x in np.arange(x0, x1, step):
        yA = y0
        while yA < y1:
            ln = rg.uniform(120, 600)
            line(c, (x + rg.uniform(-0.6, 0.6), yA), (x, min(y1, yA + ln)), step * 0.38)
            yA += ln + rg.uniform(4, 40)

def quatrefoil_panel(c, x0, y0, x1, y1, cell):
    # frame
    cv2.rectangle(c, P(x0, y0), P(x1, y1), 255, int(10 * S), cv2.LINE_AA, 4)
    cv2.rectangle(c, P(x0 + 22, y0 + 22), P(x1 - 22, y1 - 22), 255, int(4 * S), cv2.LINE_AA, 4)
    inner = np.zeros_like(c)
    for gy in np.arange(y0 + 40, y1 - 20 + cell, cell):
        for gx in np.arange(x0 + 40, x1 - 20 + cell, cell):
            r = cell * 0.27
            for dx, dy in ((r, 0), (-r, 0), (0, r), (0, -r)):
                circle(inner, gx + dx, gy + dy, r, 5)
            circle(inner, gx, gy, cell * 0.08)
            # diamond at the cell corners
            hx, hy = gx + cell / 2, gy + cell / 2
            d = cell * 0.09
            poly(inner, [(hx, hy - d), (hx + d, hy), (hx, hy + d), (hx - d, hy)])
    clip = np.zeros_like(c)
    cv2.rectangle(clip, P(x0 + 34, y0 + 34), P(x1 - 34, y1 - 34), 255, -1, cv2.LINE_AA, 4)
    c[:] = np.maximum(c, (inner.astype(np.uint16) * clip // 255).astype(np.uint8))

def to_image(c):
    small = cv2.resize(c, (PW, PH), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return cv2.warpPerspective(small, Hm, (W, H), flags=cv2.INTER_LINEAR)

# ---------------- render ----------------
def render(name, color, relief_layers, relief_tint=None, tint_amt=0.0, contrast=1.0, seed=3,
           mid_amt=1.0):
    color = np.array(color, np.float32)
    # height field
    h = np.zeros((H, W), np.float32)
    flat_mask = np.zeros((H, W), np.float32)
    for layer, height in relief_layers:
        m = to_image(layer)
        # ragged stencil edges + small chips
        mb = gaussian_filter(m, 0.9)
        band = np.clip(gaussian_filter(m, 2.5) * 4, 0, 1) * np.clip((1 - gaussian_filter(m, 2.5)) * 4, 0, 1)
        jag = mb + band * (0.16 * noise((H, W), 1.2, seed) + 0.08 * noise((H, W), 4, seed + 1))
        m2 = np.clip((jag - 0.45) * 5, 0, 1)
        h = np.maximum(h, gaussian_filter(m2, 1.6) * height)
        flat_mask = np.maximum(flat_mask, m2)
    h *= wallmask
    flat_mask *= wallmask
    gy, gx = np.gradient(h)
    # light from upper-left: surfaces facing up-left (h increasing to the right/down at that edge) get brighter
    shade = 1 + 1.3 * (0.62 * gx + 0.78 * gy)
    # cast shadow toward lower-right
    hs = np.roll(np.roll(h, 2, axis=0), 2, axis=1)
    cast = np.clip(hs - h, 0, None)
    shade *= 1 - 0.35 * gaussian_filter(cast, 1.2)
    # soft ambient occlusion halo
    ao = gaussian_filter(h, 5) - h
    shade *= 1 - 0.25 * np.clip(ao, 0, None)
    # texture: background keeps original trowel texture, relief tops are smoother plaster
    fine_r = 1 + 0.45 * (fine - 1) + 0.025 * noise((H, W), 0.8, seed + 5)
    tex = (1 - flat_mask) * (fine * mid ** mid_amt) + flat_mask * (fine_r * (1 + 0.3 * (mid - 1)))
    lum = (Lb / Lb_mean) * tex
    lum = 1 + (lum - 1) * contrast
    out = color[None, None, :] * lum[..., None] * shade[..., None]
    if relief_tint is not None:
        tint = np.array(relief_tint, np.float32)[None, None, :] * (Lb / Lb_mean)[..., None] * fine_r[..., None] * shade[..., None]
        top = (flat_mask * tint_amt)[..., None]
        out = out * (1 - top) + tint * top
    # sensor grain
    out += 2.2 * noise((H, W), 0.6, seed + 9)[..., None]
    wm3 = wallmask[..., None]
    res = img * (1 - wm3) + out * wm3
    res = np.clip(res, 0, 255).astype(np.uint8)
    Image.fromarray(res).save(name, quality=90, subsampling=0)
    print('saved', name)

if __name__ == '__main__':
    which = sys.argv[1:] or ['1', '2', '3', '4', '5']
    OUT = '/home/user/Blackoutpreparation/omitky/'
    if '1' in which:
        c = canvas(); mandala(c, 760, 640, 520, 1)
        render(OUT + '01_mandala_piskova.jpg', (186, 172, 150), [(c, 1.6)],
               relief_tint=(214, 203, 182), tint_amt=0.35, seed=11)
    if '2' in which:
        st = canvas(); stripes(st, 0, 0, PW, PH, 11, 2)
        lv = canvas()
        branch(lv, [(-50, 1500), (500, 900), (1150, 300)], 4, leaves=16, scale=1.15)
        branch(lv, [(1850, 1900), (1300, 1500), (900, 1650)], 5, leaves=10, scale=1.0)
        circle(lv, 1500, 700, 260, 7); circle(lv, 1500, 700, 240, 3)
        rosette(lv, 1500, 700, 210, 6)
        render(OUT + '02_listy_grafit.jpg', (98, 96, 94), [(st, 0.55), (lv, 1.6)],
               relief_tint=(168, 160, 140), tint_amt=0.55, seed=21, contrast=1.15)
    if '3' in which:
        c = canvas()
        rg = np.random.default_rng(8)
        spots = [(380, 520, 260), (1250, 380, 330), (720, 1020, 190), (300, 1700, 300), (1450, 1450, 280), (1050, 2050, 180)]
        for i, (x, y, r) in enumerate(spots):
            rosette(c, x, y, r, 30 + i)
        dm = canvas()
        dot_mesh(dm, 800, 700, 380, 300, 16, 3)
        dot_mesh(dm, 1200, 1800, 350, 260, 16, 4)
        render(OUT + '03_rozety_slonovina.jpg', (214, 205, 188), [(dm, 0.6), (c, 1.5)],
               relief_tint=(236, 230, 216), tint_amt=0.3, seed=31, contrast=0.9)
    if '4' in which:
        c = canvas(); quatrefoil_panel(c, 330, 150, 1450, 2150, 170)
        render(OUT + '04_mrizka_terakota.jpg', (166, 124, 104), [(c, 1.5)],
               relief_tint=(196, 162, 140), tint_amt=0.35, seed=41)
    if '5' in which:
        c = canvas(); mandala(c, 0, 0, 1050, 2); mandala(c, 1500, 1750, 330, 3)
        render(OUT + '05_ctvrt_mandala_salvej.jpg', (140, 146, 124), [(c, 1.6)],
               relief_tint=(184, 186, 165), tint_amt=0.4, seed=51)
