"""Original end scene for the portfolio, rendered from scratch (no source imagery):
   earth.webp  — procedural Earth, gibbous, with clouds and atmosphere (RGBA)
   moon-ground.webp — wide Moon horizon with craters + a tiny astronaut in a red deck chair (RGBA, sky transparent)
Usage: python tools/render-end-scene.py images/end   (needs numpy + Pillow)
"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1]
rng = np.random.default_rng(7)

# ---------------- Perlin noise ----------------
_perm = rng.permutation(256)
P = np.concatenate([_perm, _perm]).astype(np.int64)
G = np.array([[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]], float)

def _fade(t): return t * t * t * (t * (t * 6 - 15) + 10)

def perlin3(x, y, z):
    xi, yi, zi = (np.floor(a).astype(np.int64) & 255 for a in (x, y, z))
    xf, yf, zf = x - np.floor(x), y - np.floor(y), z - np.floor(z)
    u, v, w = _fade(xf), _fade(yf), _fade(zf)
    def g(h, dx, dy, dz):
        gg = G[h % 12]
        return gg[..., 0] * dx + gg[..., 1] * dy + gg[..., 2] * dz
    def hsh(a, b, c): return P[P[P[a] + b] + c]
    n000 = g(hsh(xi, yi, zi), xf, yf, zf)
    n100 = g(hsh(xi + 1, yi, zi), xf - 1, yf, zf)
    n010 = g(hsh(xi, yi + 1, zi), xf, yf - 1, zf)
    n110 = g(hsh(xi + 1, yi + 1, zi), xf - 1, yf - 1, zf)
    n001 = g(hsh(xi, yi, zi + 1), xf, yf, zf - 1)
    n101 = g(hsh(xi + 1, yi, zi + 1), xf - 1, yf, zf - 1)
    n011 = g(hsh(xi, yi + 1, zi + 1), xf, yf - 1, zf - 1)
    n111 = g(hsh(xi + 1, yi + 1, zi + 1), xf - 1, yf - 1, zf - 1)
    l = lambda a, b, t: a + t * (b - a)
    return l(l(l(n000, n100, u), l(n010, n110, u), v), l(l(n001, n101, u), l(n011, n111, u), v), w)

def fbm(x, y, z, oct=6, lac=2.0, gain=0.5):
    s, a, f, norm = 0.0, 1.0, 1.0, 0.0
    for _ in range(oct):
        s = s + a * perlin3(x * f, y * f, z * f)
        norm += a; a *= gain; f *= lac
    return s / norm

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

# ---------------- Earth ----------------
def earth(size=720):
    R = size * 0.42
    c = size / 2
    yy, xx = np.mgrid[0:size, 0:size].astype(float)
    u = (xx + 0.5 - c) / R
    v = (yy + 0.5 - c) / R
    r2 = u * u + v * v
    inside = r2 <= 1.0
    z = np.sqrt(np.clip(1 - r2, 0, 1))
    # tilt + spin the globe
    a, b = math.radians(23), math.radians(130)
    x1 = u * math.cos(b) + z * math.sin(b)
    z1 = -u * math.sin(b) + z * math.cos(b)
    y1 = v * math.cos(a) - z1 * math.sin(a)
    z2 = v * math.sin(a) + z1 * math.cos(a)
    px, py, pz = x1, y1, z2
    cont = fbm(px * 1.6 + 3.1, py * 1.6, pz * 1.6, 7)
    land = smooth(0.04, 0.09, cont)
    tone = fbm(px * 4 + 9, py * 4, pz * 4, 4)
    ocean = np.stack([10 + 18 * tone, 44 + 30 * tone, 98 + 45 * tone], -1) + np.array([4, 18, 40]) * (1 - smooth(0.0, 0.08, cont))[..., None]
    desert = np.array([168, 140, 98]); green = np.array([62, 96, 52]); dry = np.array([120, 104, 74])
    m = smooth(-0.2, 0.3, fbm(px * 3 - 5, py * 3, pz * 3, 4))[..., None]
    lat = np.abs(py)[..., None]
    landc = green * (1 - m) + desert * m
    landc = landc * (1 - smooth(0.55, 0.75, lat)) + dry * smooth(0.55, 0.75, lat)
    surf = ocean * (1 - land[..., None]) + landc * land[..., None]
    ice = smooth(0.80, 0.88, np.abs(py))[..., None]
    surf = surf * (1 - ice) + np.array([225, 232, 240]) * ice
    # swirling clouds (domain-warped)
    wx = fbm(px * 2 + 11, py * 2, pz * 2, 4); wy = fbm(px * 2, py * 2 + 17, pz * 2, 4)
    cl = fbm(px * 2.6 + wx * 1.4, py * 3.4 + wy * 1.4, pz * 2.6, 7)
    clouds = np.clip((cl + 0.10) * 2.4, 0, 1) ** 1.15
    bands = smooth(0.15, 0.0, np.abs(np.abs(py) - 0.5))  # mid-latitude storm belts
    clouds = np.clip(clouds * (0.75 + 0.5 * bands), 0, 1)
    col = surf * (1 - clouds[..., None] * 0.92) + np.array([238, 242, 248]) * clouds[..., None] * 0.92
    # light from upper-left: a gibbous Earth with its night side to the lower right
    L = np.array([-0.62, -0.42, 0.66]); L /= np.linalg.norm(L)
    ndl = u * L[0] + v * L[1] + z * L[2]
    lit = smooth(-0.06, 0.22, ndl)
    diff = np.clip(ndl, 0, 1) ** 0.75
    col = col * (0.015 + lit[..., None] * (0.30 + 0.70 * diff[..., None]))
    rim = ((1 - z) ** 3)[..., None] * lit[..., None]
    col = col * (1 - rim * 0.5) + np.array([110, 170, 255]) * rim * 0.75
    grey = col.mean(-1, keepdims=True)
    col = grey + (col - grey) * 0.62
    col = col * 0.92 + np.array([20, 34, 60]) * 0.08 * lit[..., None]
    col = np.clip(col, 0, 255)
    # anti-aliased disk + thin atmosphere glow outside the lit limb
    rr = np.sqrt(r2)
    disk = np.clip((1 - rr) * R + 0.5, 0, 1)
    dirlit = np.clip((u * L[0] + v * L[1]) / np.maximum(rr, 1e-6) * 1.2 + 0.25, 0, 1)
    glow = np.exp(-np.clip(rr - 1, 0, None) * 38) * dirlit * (rr > 1)
    alpha = np.clip(disk + glow * 0.55, 0, 1)
    gcol = np.array([120, 175, 255])
    out = col * disk[..., None] + gcol * (glow * (1 - disk))[..., None] * 1.0
    out = np.where(alpha[..., None] > 0, out / np.maximum(alpha[..., None], 1e-6) * np.minimum(1, alpha[..., None] * 0 + 1), out)
    img = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(img, 'RGBA')

# ---------------- Moon ground ----------------
CR = None
def craters(n=520):
    global CR
    Zc = np.exp(rng.uniform(math.log(6), math.log(260), n))
    Xc = rng.uniform(-1, 1, n) * 1300 * Zc / 900 * 1.1
    Rc = np.exp(rng.uniform(math.log(0.3), math.log(4.5), n)) * (1 + Zc / 90)
    CR = list(zip(Zc, Xc, Rc))

def height(X, Z):
    h = 0.25 * fbm(X * 0.03, Z * 0.03, 0.3, 3) + 0.03 * fbm(X * 0.4, Z * 0.4, 5.1, 2)
    for zc, xc, rc in CR:
        m = (np.abs(X - xc) < rc * 1.7) & (np.abs(Z - zc) < rc * 1.7)
        if not m.any():
            continue
        d = np.sqrt((X[m] - xc) ** 2 + (Z[m] - zc) ** 2) / rc
        bowl = np.where(d < 1, -np.clip(1 - d * d, 0, 1) ** 1.5 * 0.13 * rc, 0)
        rimh = 0.05 * rc * np.exp(-((d - 1.0) / 0.22) ** 2)
        h[m] += bowl + rimh
    return h

def ground(W=2400, H=760):
    xs = np.arange(W, dtype=float)
    cx = W / 2
    curve = 250 + 70 * ((xs / W - 0.5) * 2) ** 2            # smooth: drives the projection
    ridge = 6 * fbm(xs * 0.004, 0.5, 1.5, 4) + 2.0 * fbm(xs * 0.02, 2.5, 0.5, 3)   # only shapes the skyline
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    t = yy - curve[None, :]
    alpha = np.clip(yy - (curve + ridge)[None, :] + 0.5, 0, 1)
    tt = np.clip(t, -6, None) + 6.0
    A, f = 2400.0, 900.0
    Z = A / (tt + 9.0)
    X = (xx - cx) * Z / f
    craters()
    e = 0.08
    h0 = height(X, Z)
    hx = height(X + e, Z)
    hz = height(X, Z + e)
    nx, ny, nz = -(hx - h0) / e, np.ones_like(h0), -(hz - h0) / e
    nl = np.sqrt(nx * nx + ny * ny + nz * nz)
    L = np.array([0.86, 0.30, -0.42]); L /= np.linalg.norm(L)   # low sun, right and slightly behind us
    ndl = (nx * L[0] + ny * L[1] + nz * L[2]) / nl
    diff = np.clip(0.5 + 1.5 * (ndl - L[1]), 0.04, 1.3)   # flat ground = mid grey; slopes lit or shadowed
    # far away the detail is sub-pixel: settle it toward its average so it doesn't shimmer
    far = smooth(25, 120, Z)
    diff = diff * (1 - far) + (0.5 + 0.45 * (diff - 0.5)) * far
    albedo = 0.70 + 0.16 * fbm(X * 0.02, Z * 0.02, 7.7, 4) + 0.08 * fbm(X * 0.6, Z * 0.6, 3.3, 2)
    b = albedo * (0.06 + 0.95 * diff)
    near = smooth(0, 480, tt)
    b *= (1.0 - 0.55 * near) * (0.60 + 0.40 * smooth(0.0, 0.7, xx / W))
    b *= 0.93 + 0.14 * rng.random(b.shape)
    b = np.clip(b, 0, 1.1)
    return b, alpha, curve + ridge

# ---------------- Astronaut in a deck chair (tiny) ----------------
def astronaut(width_px=118):
    S = 8
    U = lambda *pts: [(x * S, y * S) for x, y in pts]
    w, h = 150, 130
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    frame = (168, 172, 178, 255)
    # chair frame behind the sling
    d.line(U((38, 44), (22, 124)), fill=frame, width=3 * S)
    d.line(U((48, 72), (96, 124)), fill=frame, width=3 * S)
    d.line(U((90, 100), (78, 124)), fill=frame, width=3 * S)
    # red striped canvas sling
    sling = [(34, 42), (46, 38), (94, 96), (86, 104)]
    d.polygon(U(*sling), fill=(196, 34, 38, 255))
    for k in (0.28, 0.5, 0.72):
        a0 = (34 + (46 - 34) * k, 42 + (38 - 42) * k)
        a1 = (86 + (94 - 86) * k, 104 + (96 - 104) * k)
        d.line(U(a0, a1), fill=(236, 214, 206, 255), width=int(1.6 * S))
    # astronaut: backpack, torso, legs, arm, helmet
    suit = (236, 238, 240, 255)
    d.polygon(U((38, 34), (54, 28), (70, 62), (54, 70)), fill=(150, 154, 160, 255))
    d.polygon(U((47, 42), (64, 30), (89, 78), (72, 95)), fill=suit)
    d.line(U((76, 86), (106, 78)), fill=suit, width=11 * S)          # thigh
    d.line(U((106, 78), (116, 114)), fill=suit, width=9 * S)         # shin
    d.ellipse(U((100, 72), (112, 84)), fill=suit)                     # knee
    d.line(U((72, 90), (98, 88)), fill=(210, 212, 216, 255), width=10 * S)   # far thigh
    d.line(U((98, 88), (102, 116)), fill=(200, 202, 206, 255), width=8 * S)  # far shin
    d.rounded_rectangle(U((96, 112), (110, 122)), radius=3 * S, fill=(120, 124, 130, 255))
    d.rounded_rectangle(U((110, 110), (126, 122)), radius=3 * S, fill=(132, 136, 142, 255))
    d.line(U((62, 46), (76, 64)), fill=suit, width=7 * S)            # upper arm
    d.line(U((76, 64), (86, 50)), fill=suit, width=6 * S)            # forearm, raised
    d.rounded_rectangle(U((83, 41), (89, 50)), radius=1 * S, fill=(190, 60, 52, 255))  # a can
    d.ellipse(U((39, 16), (67, 44)), fill=suit)                       # helmet
    d.ellipse(U((50, 22), (67, 40)), fill=(120, 92, 48, 255))          # gold visor, facing up and right
    d.ellipse(U((53, 25), (66, 38)), fill=(70, 58, 44, 255))
    d.ellipse(U((59, 25), (65, 30)), fill=(250, 226, 170, 255))       # sun glint in visor
    d.rectangle(U((60, 50), (68, 56)), fill=(170, 174, 182, 255))      # chest control box
    # shading: treat each shape as rounded (blurred alpha = height), light from the upper right
    arr = np.asarray(im).astype(float)
    al = arr[..., 3] / 255
    hgt = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2 * S))).astype(float) / 255
    gy, gx = np.gradient(hgt)
    k = 9.0 * S
    nx, ny, nz = -gx * k, -gy * k, np.ones_like(hgt)
    nl = np.sqrt(nx * nx + ny * ny + nz * nz)
    Lx, Ly, Lz = 0.62, -0.45, 0.64
    lam = np.clip((nx * Lx + ny * Ly + nz * Lz) / nl, 0, 1)
    shade = 0.30 + 0.85 * lam
    # cool rim from the Earthlight on the left edge
    rim = np.clip((-nx) / nl, 0, 1) ** 2
    rgb = arr[..., :3] * shade[..., None] + np.array([90, 140, 230]) * (rim * 0.35)[..., None]
    rgb *= np.linspace(0.8, 1.05, arr.shape[1])[None, :, None]
    arr[..., :3] = np.clip(rgb, 0, 255)
    im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    sm = im.resize((width_px, round(width_px * h / w)), Image.LANCZOS)
    return sm.filter(ImageFilter.GaussianBlur(0.35))

def main():
    e = earth()
    e.save(f'{OUT}/earth.webp', quality=88, method=6)
    b, alpha, hor = ground()
    H, W = b.shape
    rgb = np.dstack([b * 205, b * 214, b * 220])
    # tiny astronaut at ~44% across, sitting just below the horizon
    ast = astronaut()
    ax = int(W * 0.44)
    ay = int(hor[ax] + 120)
    # soft cast shadow toward the left (sun on the right)
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    sh = np.exp(-(((xx - (ax + 10)) / 70) ** 2 + ((yy - (ay + ast.height - 4)) / 7) ** 2))
    rgb *= (1 - 0.6 * sh)[..., None]
    img = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
    base = Image.fromarray(img, 'RGBA')
    base.alpha_composite(ast, (ax, ay))
    base.save(f'{OUT}/moon-ground.webp', quality=86, method=6)
    print('ok', e.size, base.size, 'astronaut at', ax, ay, ast.size)

main()
