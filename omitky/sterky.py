import sys
sys.path.insert(0, '/tmp/claude-0/s/691459732582/scratchpad')
_a = sys.argv; sys.argv = ['x']
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter
import wall as W
sys.argv = _a

img, wm, Hm, PW, PH, H, Wd = W.img, W.wallmask, W.Hm, W.PW, W.PH, W.H, W.W
light = (W.Lb / W.Lb_mean)
fine, mid = W.fine, W.mid
t = fine * mid                      # the real structure of the wall
OUT = '/home/user/Blackoutpreparation/omitky/'

def pnoise(sig, seed):
    r = np.random.default_rng(seed).standard_normal((PH, PW)).astype(np.float32)
    n = gaussian_filter(r, sig); n /= n.std() + 1e-6
    return cv2.warpPerspective(n, Hm, (Wd, H), borderMode=cv2.BORDER_REFLECT)

def C(c): return np.array(c, np.float32)[None, None]
def lerp(a, b, k): return a * (1 - k[..., None]) + b * k[..., None]
def sig(x): return 1 / (1 + np.exp(-x))

def save(out, name, seed):
    out = out + 2.0 * W.noise((H, Wd), 0.6, seed)[..., None]
    m = wm[..., None]
    res = np.clip(img * (1 - m) + out * m, 0, 255).astype(np.uint8)
    Image.fromarray(res).save(OUT + name, quality=90, subsampling=0)
    print('saved', name)

# 1) patinated two-tone: exactly the same structure, recesses darker, tops lighter (warm greige)
k = sig((t - 1) * 18)
out = lerp(C((122, 110, 96)), C((205, 196, 180)), k) * light[..., None]
save(out, '13_patina_greige.jpg', 1)

# 2) metallic pearl / champagne: same structure, shimmer on tops
k = sig((t - 1) * 16)
base = lerp(C((150, 140, 124)), C((206, 192, 166)), k)
spark = np.clip(W.noise((H, Wd), 0.5, 7) - 2.2, 0, None) * (fine > 1.02)
sheen = 0.18 * np.clip(gaussian_filter(t, 2) - 1, 0, None) * 8 + 0.35 * spark
out = (base + C((255, 236, 196)) * sheen[..., None] * 0.6) * light[..., None]
save(out, '14_metaliza_sampanska.jpg', 2)

# 3) travertine: horizontal sanded strokes + pores, keeps the original relief underneath
strokes = pnoise((7, 160), 11) * 0.55 + pnoise((18, 260), 12) * 0.45
band = sig(strokes * 1.4)
pores = (pnoise((1.8, 9), 13) < -2.7).astype(np.float32)
pores = gaussian_filter(pores, 0.8)
col = lerp(C((206, 190, 162)), C((226, 214, 192)), band)
col = lerp(col, C((168, 150, 120)), np.clip(sig((strokes - 1.5) * 4) * 0.35, 0, 1))
relief = 1 + 0.8 * (t - 1)
out = col * (light * relief * (1 - 0.45 * pores))[..., None]
save(out, '15_travertin.jpg', 3)

# 4) architectural concrete: calmer surface, cloudy, small air pores
cloud = pnoise(55, 21) * 0.6 + pnoise(14, 22) * 0.4
pore = (pnoise(1.4, 23) < -2.9).astype(np.float32)
pore_s = gaussian_filter(pore, 1.0)
rim = np.clip(gaussian_filter(pore, 2.0) - pore_s, 0, None)
relief = 1 + 0.6 * (fine - 1) + 0.7 * (mid - 1)
g = 152 + 5 * cloud
out = np.stack([g, g + 1, g + 2], -1) * (light * relief * (1 - 0.55 * pore_s) * (1 + 0.6 * rim))[..., None]
save(out, '16_pohledovy_beton.jpg', 4)

# 5) anthracite concrete-look, same structure, wax sheen
k = sig((t - 1) * 14)
base = lerp(C((58, 58, 60)), C((112, 110, 108)), k)
cloud = pnoise(60, 31)
out = base * (light * (1 + 0.06 * cloud))[..., None] + C((40, 40, 42)) * (0.25 * np.clip(gaussian_filter(t, 3) - 1, 0, None) * 10)[..., None]
save(out, '17_antracit_vosk.jpg', 5)

# 6) Venetian stucco / marmorino: smooth, marble clouds and veins, polished sheen
cl = pnoise(70, 41) * 0.6 + pnoise(20, 42) * 0.4
vein = 0 * cl
col = lerp(C((226, 220, 208)), C((198, 188, 172)), sig(cl * 1.6))
col = lerp(col, C((176, 164, 146)), np.clip(vein, 0, 1) * 0.6)
smooth = 1 + 0.2 * (fine - 1) + 0.45 * (mid - 1)
yy, xx = np.mgrid[0:H, 0:Wd].astype(np.float32)
gloss = 0.22 * np.exp(-(((xx - 1050) / 380) ** 2 + ((yy - 700) / 650) ** 2)) * (1 + 0.6 * (mid - 1) * 4).clip(0.3, 2)
out = col * (light * smooth)[..., None] + C((255, 252, 246)) * gloss[..., None] * 0.55
save(out, '18_benatsky_stuk.jpg', 6)
