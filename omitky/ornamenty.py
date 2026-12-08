import sys, math
sys.path.insert(0, '/tmp/claude-0/s/691459732582/scratchpad')
import numpy as np
from wall import *

def ring_dots(c, cx, cy, r, d, gap=2.6):
    n = int(2 * math.pi * r / (d * gap))
    for i in range(n):
        a = 2 * math.pi * i / n
        circle(c, cx + r * math.cos(a), cy + r * math.sin(a), d)

def ring_mesh(c, cx, cy, r0, r1, cell):
    for rr in np.arange(r0, r1, cell):
        n = int(2 * math.pi * rr / cell)
        for i in range(n):
            a = 2 * math.pi * (i + (rr / cell) % 2 * 0.5) / n
            x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
            s = cell * 0.3
            ca, sa = math.cos(a), math.sin(a)
            poly(c, [(x + (-s) * ca - (-s) * sa, y + (-s) * sa + (-s) * ca),
                     (x + s * ca - (-s) * sa, y + s * sa + (-s) * ca),
                     (x + s * ca - s * sa, y + s * sa + s * ca),
                     (x + (-s) * ca - s * sa, y + (-s) * sa + s * ca)])

def ring_fans(c, cx, cy, r0, r1, n, rot=0.0):
    w = (r0 + r1) / 2 * math.pi / n * 0.95
    for i in range(n):
        a = 2 * math.pi * (i + rot) / n
        poly(c, petal_pts(cx, cy, a, r0, r1, w))
        # three veins cut out
        for k in (-1, 0, 1):
            poly(c, petal_pts(cx, cy, a + k * w / r1 * 0.55, r0 + (r1 - r0) * 0.18, r1 - (r1 - r0) * 0.12,
                              w * 0.09), v=0)

def ring_arches(c, cx, cy, r, h, n):
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        ellipse(c, x, y, h, h * 0.75, math.degrees(a), 3, a0=-90, a1=90)
        circle(c, x + h * 0.45 * math.cos(a), y + h * 0.45 * math.sin(a), h * 0.14)

def ring_zigzag(c, cx, cy, r0, r1, n):
    for i in range(n):
        a = 2 * math.pi * i / n; a2 = 2 * math.pi * (i + 0.5) / n
        p0 = (cx + r0 * math.cos(a), cy + r0 * math.sin(a))
        p1 = (cx + r1 * math.cos(a2), cy + r1 * math.sin(a2))
        a3 = 2 * math.pi * (i + 1) / n
        p2 = (cx + r0 * math.cos(a3), cy + r0 * math.sin(a3))
        line(c, p0, p1, 3); line(c, p1, p2, 3)

def ring_lace(c, cx, cy, r, n, size):
    # outer lace edge: filled semicircles with a hole
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        ellipse(c, x, y, size, size, math.degrees(a), -1, a0=-90, a1=90)
        circle(c, x + size * 0.35 * math.cos(a), y + size * 0.35 * math.sin(a), size * 0.28, v=0)

def lace_mandala(c, cx, cy, R, style=0):
    ring_lace(c, cx, cy, R * 0.985, int(R / 9), R * 0.03)
    circle(c, cx, cy, R * 0.975, 4)
    ring_dots(c, cx, cy, R * 0.945, R * 0.008)
    circle(c, cx, cy, R * 0.92, 2.5)
    if style % 2 == 0:
        ring_fans(c, cx, cy, R * 0.66, R * 0.9, 28)
        ring_dots(c, cx, cy, R * 0.645, R * 0.006, 2.4)
        circle(c, cx, cy, R * 0.63, 3)
        ring_mesh(c, cx, cy, R * 0.5, R * 0.615, R * 0.02)
        circle(c, cx, cy, R * 0.49, 3)
        ring_arches(c, cx, cy, R * 0.42, R * 0.055, 32)
        ring_zigzag(c, cx, cy, R * 0.3, R * 0.36, 40)
        circle(c, cx, cy, R * 0.29, 3)
        ring_fans(c, cx, cy, R * 0.08, R * 0.27, 12, 0.5)
        ring_fans(c, cx, cy, R * 0.1, R * 0.21, 12)
    else:
        ring_mesh(c, cx, cy, R * 0.78, R * 0.91, R * 0.018)
        circle(c, cx, cy, R * 0.77, 3)
        ring_arches(c, cx, cy, R * 0.7, R * 0.06, 40)
        ring_dots(c, cx, cy, R * 0.63, R * 0.007)
        ring_fans(c, cx, cy, R * 0.36, R * 0.6, 20)
        circle(c, cx, cy, R * 0.35, 3)
        ring_mesh(c, cx, cy, R * 0.25, R * 0.34, R * 0.018)
        circle(c, cx, cy, R * 0.24, 3)
        ring_fans(c, cx, cy, R * 0.07, R * 0.22, 10)
    circle(c, cx, cy, R * 0.06)
    circle(c, cx, cy, R * 0.035, v=0)
    circle(c, cx, cy, R * 0.02)

def mesh_blob(c, cx, cy, rx, ry, step, seed):
    nz = noise((60, 60), 7, seed)
    for y in np.arange(cy - ry, cy + ry, step):
        for x in np.arange(cx - rx, cx + rx, step):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            j = nz[int(np.clip((y - cy + ry) / (2 * ry) * 59, 0, 59)), int(np.clip((x - cx + rx) / (2 * rx) * 59, 0, 59))]
            if d + 0.4 * j < 0.75:
                s = step * 0.28
                poly(c, [(x - s, y - s), (x + s, y - s), (x + s, y + s), (x - s, y + s)])

if __name__ == '__main__':
    OUT = '/home/user/Blackoutpreparation/omitky/'
    which = sys.argv[1:] or ['a', 'b', 'c']

    if 'a' in which:
        # natural grey like the original, big lace mandala off the top-right, medium lower-left, mesh patches
        bg = canvas()
        mesh_blob(bg, 700, 900, 520, 380, 15, 1)
        mesh_blob(bg, 1300, 1850, 420, 300, 15, 2)
        m = canvas()
        lace_mandala(m, 1350, 420, 760, 0)
        lace_mandala(m, 330, 1500, 520, 1)
        lace_mandala(m, 1180, 1700, 300, 0)
        render(OUT + '06_ornament_sedobezova.jpg', (168, 160, 146), [(bg, 0.55), (m, 1.5)],
               relief_tint=(206, 198, 182), tint_amt=0.55, seed=61)
    if 'b' in which:
        # graphite + champagne relief over vertical comb stripes, like inspiration photo 2
        st = canvas(); stripes(st, 0, 0, PW, PH, 10, 9)
        m = canvas()
        lace_mandala(m, 560, 1650, 820, 1)
        lace_mandala(m, 1650, 300, 560, 0)
        branch(m, [(1000, 1150), (1350, 800), (1900, 700)], 12, leaves=12, scale=1.1)
        branch(m, [(250, 700), (500, 450), (950, 380)], 13, leaves=9, scale=0.9)
        render(OUT + '07_ornament_grafit_sampan.jpg', (104, 101, 98), [(st, 0.5), (m, 1.6)],
               relief_tint=(190, 178, 150), tint_amt=0.65, seed=71, contrast=1.15)
    if 'c' in which:
        # warm white pearl, overlapping trio forming one composition
        bg = canvas()
        mesh_blob(bg, 900, 1150, 700, 520, 14, 5)
        m = canvas()
        lace_mandala(m, 900, 1000, 640, 0)
        lace_mandala(m, 250, 380, 420, 1)
        lace_mandala(m, 1600, 1900, 460, 1)
        render(OUT + '08_ornament_perlova.jpg', (212, 206, 194), [(bg, 0.55), (m, 1.5)],
               relief_tint=(236, 232, 222), tint_amt=0.4, seed=81, contrast=0.95)
