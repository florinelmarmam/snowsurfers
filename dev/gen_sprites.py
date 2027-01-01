"""Genereaza imaginile obstacolelor (stanci, busteni) prin calcul: forme 3D cu textura, lumina, umbre si zapada.
   Imaginile sunt originale (nu provin din fotografii). Rulare: python3 dev/gen_sprites.py [nume] -> dev/sprites/<nume>.png"""
import sys, os
import numpy as np
from PIL import Image

PREV = bool(os.environ.get('PREV'))   # previzualizare rapida
PXM = 70 if PREV else 120            # pixeli pe metru in imaginea finala
SS = 1 if PREV else 2                # supraesantionare
PITCH = np.radians(13)   # camera priveste putin de sus, ca in joc

_rs = np.random.RandomState(7)
_T = _rs.rand(32, 32, 32).astype(np.float32)
def noise(p):
    f = np.floor(p); t = p - f; t = t*t*(3 - 2*t); i = f.astype(np.int32) & 31; j = (i + 1) & 31
    x0, y0, z0 = i[..., 0], i[..., 1], i[..., 2]; x1, y1, z1 = j[..., 0], j[..., 1], j[..., 2]; tx, ty, tz = t[..., 0], t[..., 1], t[..., 2]
    a = _T[x0, y0, z0]*(1-tx) + _T[x1, y0, z0]*tx; b = _T[x0, y1, z0]*(1-tx) + _T[x1, y1, z0]*tx
    c = _T[x0, y0, z1]*(1-tx) + _T[x1, y0, z1]*tx; d = _T[x0, y1, z1]*(1-tx) + _T[x1, y1, z1]*tx
    return (a*(1-ty) + b*ty)*(1-tz) + (c*(1-ty) + d*ty)*tz
def fbm(p, o=4):
    s = 0; a = 0.5
    for _ in range(o): s = s + a*noise(p); p = p*2.03 + 11.7; a *= 0.5
    return s
def smax(vals, k):
    m = np.max(vals, axis=0); return m + np.log(np.sum(np.exp(k*(vals - m)), axis=0))/k
def sstep(a, b, x):
    t = np.clip((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t)

class Rock:
    """bolovan: intersectie rotunjita de plane intamplatoare, cu suprafata denivelata; zapada groasa deasupra; troian la baza"""
    def __init__(self, seed, r=(1.0, 0.72, 0.8), c=(0, 0.5, 0), snow=0.6, w=2.8, h=2.0):
        rs = np.random.RandomState(seed); NP = 30; n = rs.randn(NP, 3); n[:, 1] = n[:, 1]*0.8 + 0.25
        self.n = (n/np.linalg.norm(n, axis=1)[:, None]).astype(np.float32); self.d = (0.78 + 0.22*rs.rand(NP)).astype(np.float32); self.NP = NP
        self.r = np.array(r, np.float32); self.c = np.array(c, np.float32); self.snow = snow; self.off = rs.rand(3).astype(np.float32)*20; self.w = w; self.h = h
    def rock(self, p, k=26.0):
        q = (p - self.c)/self.r
        v = np.stack([q @ self.n[i] - self.d[i] for i in range(self.NP)])
        return smax(v, k)*self.r.min() + 0.09*(fbm(p*2.2 + self.off) - 0.5) + 0.025*(fbm(p*9 + self.off, 3) - 0.5)
    def cap(self, p):
        up = np.array([0, 0.1, 0], np.float32)
        s = self.rock(p - up, 9.0) - 0.03
        lim = self.snow + 0.22*(fbm(p*1.7 + self.off + 5, 3) - 0.5) + 0.25*p[..., 0]*0.3 - p[..., 1]
        return smax(np.stack([s, lim]), 22.0) + 0.012*(fbm(p*7 + 3, 3) - 0.5)
    def drift(self, p):
        q = (p - np.array([0, -0.06, 0.2], np.float32))/np.array([self.r[0]*1.35, 0.2, 0.95], np.float32)
        return (np.linalg.norm(q, axis=-1) - 1)*0.2 + 0.02*(fbm(p*3 + 9, 3) - 0.5)
    def sdf(self, p):
        a = self.rock(p); b = self.cap(p); c = self.drift(p)
        d = np.minimum(np.minimum(a, b), c); m = np.where(a <= np.minimum(b, c), 0, np.where(b <= c, 1, 2))
        return d, m
    def albedo(self, p):
        g = 0.16 + 0.3*fbm(p*3.5 + self.off)
        col = np.stack([g*1.0, g*1.0, g*1.06], -1)
        warm = sstep(0.5, 0.62, fbm(p*1.6 + self.off + 40, 3))[..., None]
        col = col*(1 - warm*0.5) + warm*0.5*np.stack([g*1.25, g*1.1, g*0.85], -1)
        rid = 1 - np.abs(2*fbm(p*np.array([5, 9, 5], np.float32) + self.off + 70, 4) - 1)
        col = col*(1 - 0.5*sstep(0.955, 0.995, rid))[..., None]
        sp = noise(p*38 + 3); col = col*(1 - 0.25*sstep(0.72, 0.9, sp))[..., None] + 0.12*sstep(0.8, 0.95, noise(p*31 + 17))[..., None]
        return col

class Log(Rock):
    """busteni: cilindri cu coaja brazdata si capat taiat, cu inele. axes = lista de (centru, directie, jumatate de lungime, raza)"""
    def __init__(self, seed, logs, snow=0.5, w=3.2, h=2.0, rx=1.35):
        rs = np.random.RandomState(seed); self.off = rs.rand(3).astype(np.float32)*20; self.snow = snow; self.w = w; self.h = h
        self.r = np.array([rx, 1, 1], np.float32); self.logs = []
        for L in logs:
            c, ax, hl, rad = L[:4]; ax = np.array(ax, np.float32); ax /= np.linalg.norm(ax); self.logs.append((np.array(c, np.float32), ax, hl, rad, L[4] if len(L) > 4 else 1))
    def parts(self, p):
        out = []
        for c, ax, hl, rad, sn in self.logs:
            q = p - c; t = q @ ax; rv = q - t[..., None]*ax; rr = np.linalg.norm(rv, axis=-1); out.append((t, rr, rv, hl, rad, ax))
        return out
    def rock(self, p, k=0):
        d = None
        for i, (t, rr, rv, hl, rad, ax) in enumerate(self.parts(p)):
            ang = np.arctan2(rv[..., 1], rv[..., 2] - rv[..., 0])
            bark = 0.035*(1 - np.abs(2*fbm(np.stack([t*1.3, ang*5.5, rr*0 + i*7.3], -1) + self.off, 3) - 1)) + 0.02*(fbm(p*6 + self.off, 3) - 0.5)
            di = smax(np.stack([rr - rad + bark - 0.02, np.abs(t) - hl + 0.006*(noise(p*25) - 0.5)]), 60.0)
            d = di if d is None else np.minimum(d, di)
        return d
    def cap(self, p):
        up = np.array([0, 0.1, 0], np.float32)
        s = self.rock(p - up) - 0.035
        top = None
        for c, ax, hl, rad, sn in self.logs:                   # zapada sta doar pe partea de sus a bustenilor descoperiti
            if not sn: continue
            q = p - c; t = q @ ax; rv = q - t[..., None]*ax; li = (c[1] + rad*self.snow + 0.1) - p[..., 1] + 3*np.clip(np.linalg.norm(rv, axis=-1) - rad - 0.25, 0, 9)
            top = li if top is None else np.minimum(top, li)
        return smax(np.stack([s, top + 0.12*(fbm(p*2.3 + self.off + 5, 3) - 0.5)]), 22.0) + 0.012*(fbm(p*7 + 3, 3) - 0.5)
    def albedo(self, p):
        col = np.zeros(p.shape, np.float32); best = np.full(p.shape[:-1], 1e9, np.float32)
        for i, (t, rr, rv, hl, rad, ax) in enumerate(self.parts(p)):
            di = np.maximum(rr - rad, np.abs(t) - hl); near = di < best; best = np.where(near, di, best)
            ang = np.arctan2(rv[..., 1], rv[..., 2] - rv[..., 0])
            g = 0.35 + 0.9*fbm(np.stack([t*1.5, ang*7, rr*0 + i*3.1], -1) + self.off, 4)
            bark = np.stack([0.17*g, 0.11*g, 0.075*g], -1)
            gro = 1 - np.abs(2*fbm(np.stack([t*1.3, ang*5.5, rr*0 + i*7.3], -1) + self.off, 3) - 1)
            bark = bark*(1 - 0.6*sstep(0.8, 0.98, gro))[..., None]
            wob = rr*(1 + 0.12*noise(np.stack([ang*1.5, rr*0 + i, rr*0], -1) + 4)) + 0.02*fbm(p*5 + i, 3)
            ring = 0.5 + 0.5*np.sin(wob*95)
            wood = np.stack([0.72 - 0.16*ring, 0.50 - 0.15*ring, 0.27 - 0.1*ring], -1)*(0.85 + 0.3*noise(p*18 + i))[..., None]
            wood = wood*(1 - 0.45*sstep(rad*0.8, rad*0.98, rr))[..., None]*(1 - 0.3*sstep(0.06, 0.0, rr))[..., None]
            end = (np.abs(t) > hl - 0.03) & (rr < rad - 0.005)
            col = np.where(near[..., None], np.where(end[..., None], wood, bark), col)
        return col

def render(obj, path):
    W = int(obj.w*PXM*SS); H = int(obj.h*PXM*SS)
    xs = (np.arange(W) + 0.5)/(PXM*SS) - obj.w/2; vs = obj.h - 0.3 - (np.arange(H) + 0.5)/(PXM*SS)
    X, V = np.meshgrid(xs.astype(np.float32), vs.astype(np.float32))
    d = np.array([0, -np.sin(PITCH), -np.cos(PITCH)], np.float32); u = np.array([0, np.cos(PITCH), -np.sin(PITCH)], np.float32)
    o = X[..., None]*np.array([1, 0, 0], np.float32) + V[..., None]*u - d*6.0
    t = np.zeros((H, W), np.float32) + 3.0; hit = np.zeros((H, W), bool)
    for _ in range(90):
        dist, _m = obj.sdf(o + t[..., None]*d); hit = dist < 0.004; t = t + np.where(hit, 0, dist*0.75)
    hit &= t < 9
    p = o + t[..., None]*d; _, mat = obj.sdf(p)
    e = 0.006; n = np.stack([obj.sdf(p + np.array(v, np.float32)*e)[0] - obj.sdf(p - np.array(v, np.float32)*e)[0] for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1)
    n = n/np.maximum(1e-6, np.linalg.norm(n, axis=-1))[..., None]
    L = np.array([-0.55, 0.7, 0.45], np.float32); L = L/np.linalg.norm(L)
    sh = np.ones((H, W), np.float32); ts = np.zeros((H, W), np.float32) + 0.03           # umbra purtata, moale
    for _ in range(28):
        dd, _m = obj.sdf(p + n*0.01 + ts[..., None]*L); sh = np.minimum(sh, np.clip(9*dd/ts, 0, 1)); ts = ts + np.clip(dd, 0.02, 0.2)
    ao = np.ones((H, W), np.float32)                                                     # umbrire in adancituri
    for k, w in ((0.05, 0.5), (0.12, 0.3), (0.25, 0.2)): ao -= w*np.clip((k - obj.sdf(p + n*k)[0])/k, 0, 1)
    ao = np.clip(ao, 0.15, 1)
    dif = np.clip(n @ L, 0, 1)*sh
    sky = (0.5 + 0.5*n[..., 1])[..., None]*np.array([0.5, 0.6, 0.85], np.float32)*ao[..., None]
    rock = obj.albedo(p); snowc = np.ones_like(rock)*np.array([0.93, 0.95, 1.0], np.float32)
    dust = sstep(0.55, 0.8, n[..., 1] + 0.25*(fbm(p*6 + 2, 3) - 0.5))[..., None]*(mat == 0)[..., None]    # zapada prinsa pe fetele putin inclinate
    alb = np.where((mat == 0)[..., None], rock*(1 - dust) + snowc*dust, snowc)
    light = dif[..., None]*np.array([1.25, 1.18, 1.05], np.float32) + sky*0.95
    spec = (mat > 0)*np.clip(n @ (L + np.array([0, 0, 1], np.float32))/1.85, 0, 1)**30*0.12*sh
    col = np.clip(alb*light + spec[..., None], 0, 1)**(1/2.2)
    a = hit.astype(np.float32)*np.clip(p[..., 1]/0.02 + 1, 0, 1)
    a = a*np.where(mat == 2, sstep(0.0, 0.09, p[..., 1] + 0.01), 1)
    rgba = np.concatenate([col*a[..., None], a[..., None]], -1).reshape(H//SS, SS, W//SS, SS, 4).mean(axis=(1, 3))
    rgb = rgba[..., :3]/np.maximum(1e-4, rgba[..., 3:]); out = np.concatenate([rgb, rgba[..., 3:]], -1)
    im = Image.fromarray((np.clip(out, 0, 1)*255 + 0.5).astype(np.uint8), 'RGBA'); im.save(path, optimize=True)
    bg = Image.new('RGBA', im.size, (226, 233, 248, 255)); bg.alpha_composite(im); bg.resize((im.size[0]*(3 if PREV else 1), im.size[1]*(3 if PREV else 1))).save(path.replace('.png', '_pe_zapada.png'))
    return os.path.getsize(path)

def render_sky(kind, path, W=768, H=480):
    """cer de amurg calculat: 0 = senin (stele, luna, cativa nori subtiri), 1 = pe jumatate innorat, 2 = acoperit"""
    y = ((np.arange(H) + 0.5)/H).astype(np.float32); x = ((np.arange(W) + 0.5)/W).astype(np.float32); X, Y = np.meshgrid(x, y)
    stops = [(0, (0.075, 0.10, 0.27)), (0.28, (0.22, 0.20, 0.45)), (0.5, (0.50, 0.34, 0.56)), (0.68, (0.88, 0.52, 0.50)), (0.85, (1.0, 0.74, 0.50)), (1.0, (1.0, 0.84, 0.6))]
    col = np.zeros((H, W, 3), np.float32)
    for (a0, c0), (a1, c1) in zip(stops[:-1], stops[1:]):
        t = np.clip((Y - a0)/(a1 - a0), 0, 1)[..., None]; m = ((Y >= a0) & (Y <= a1 + 1e-6))[..., None]
        col = np.where(m, np.array(c0, np.float32)*(1 - t) + np.array(c1, np.float32)*t, col)
    col *= (0.96 + 0.08*fbm(np.stack([X*3, Y*3, X*0], -1), 3))[..., None]
    rs = np.random.RandomState(5); stars = np.zeros((H, W), np.float32)                      # stele, mai dese si mai luminoase sus
    for _ in range(420):
        sx, sy = rs.randint(1, W-1), int(rs.rand()**1.6*H*0.45); b = rs.rand()**3*0.9 + 0.1
        stars[sy, sx] += b; stars[sy, sx+1] += b*0.3; stars[sy+1, sx] += b*0.3; stars[sy, sx-1] += b*0.3; stars[max(0, sy-1), sx] += b*0.3
    mx, my, mr = 0.78, 0.30, 0.034                                                           # luna: disc cu pete, halou larg
    dm = np.sqrt(((X - mx)*W/H)**2 + (Y - my)**2)
    disc = sstep(mr, mr*0.93, dm); tex = 0.82 + 0.28*fbm(np.stack([X*38, Y*24, X*0 + 3], -1), 4) - 0.1*dm/mr
    halo = 0.55*np.exp(-dm/0.05) + 0.25*np.exp(-dm/0.16)
    u = (X - 0.5)/(1.18 - Y); v = 1/(1.18 - Y)                                               # norii stau pe un plan care fuge spre orizont
    P = np.stack([u*2.2 + 3.1, v*1.6, u*0 + kind*5.7], -1)
    dens = fbm(P, 5) + 0.35*fbm(P*3.1 + 9, 3) - 0.17
    thr = (0.62, 0.47, 0.1)[kind]; c = sstep(thr, thr + (0.22, 0.2, 0.26)[kind], dens)
    below = fbm(np.stack([u*2.2 + 3.1, (v + 0.10)*1.6, u*0 + kind*5.7], -1), 5) + 0.35*fbm(np.stack([u*2.2 + 3.1, (v + 0.10)*1.6, u*0 + kind*5.7], -1)*3.1 + 9, 3) - 0.17
    lit = np.clip((dens - below)*5 + 0.5, 0, 1)*sstep(0.15, 0.7, Y)*(0.45 if kind == 2 else 1)                          # burta norilor prinde lumina apusului
    dark = np.array([0.16, 0.17, 0.30], np.float32)*(0.8 + 0.5*Y[..., None]); warm = np.array([0.95, 0.55, 0.45], np.float32); mid = np.array([0.42, 0.36, 0.52], np.float32)
    cc = dark*(1 - lit[..., None]) + (mid*(1 - Y[..., None]) + warm*Y[..., None])*lit[..., None]
    cc = cc*(0.85 + 0.3*fbm(P*6 + 2, 3))[..., None]
    moonk = (1.0, 0.75, 0.12)[kind]
    sky = col + (stars*(kind < 2)*(1 - c)*(1 - 0.9*sstep(0.25, 0.5, Y)))[..., None] + (halo*moonk)[..., None]*np.array([1.0, 0.93, 0.78], np.float32)
    sky = sky*(1 - disc[..., None]) + disc[..., None]*(tex[..., None]*np.array([1.0, 0.95, 0.82], np.float32))
    if kind == 2: sky = sky*0.55 + np.array([0.22, 0.23, 0.33], np.float32)*0.45
    out = sky*(1 - c[..., None]*(0.96 if kind else 0.8)) + cc*c[..., None]*(0.96 if kind else 0.8)
    out = out + (halo*moonk*0.35*c)[..., None]*np.array([1.0, 0.93, 0.8], np.float32)      # luna lumineaza norii din jur
    Image.fromarray((np.clip(out, 0, 1)*255 + 0.5).astype(np.uint8), 'RGB').save(path, quality=82, optimize=True)
    return os.path.getsize(path)

OBJ = {
    'rock0': lambda: Rock(3),
    'rock1': lambda: Rock(11, r=(0.95, 0.62, 0.8), c=(0.05, 0.42, 0), snow=0.5),
    'rock2': lambda: Rock(23, r=(0.8, 0.85, 0.75), c=(0, 0.6, 0), snow=0.75),
    'log0': lambda: Log(5, [((0, 0.4, 0), (1, 0, 0.3), 1.25, 0.42)]),
    'log1': lambda: Log(9, [((-0.74, 0.37, 0), (0.12, 0, 1), 0.8, 0.37, 0), ((0.02, 0.36, 0), (-0.05, 0, 1), 0.85, 0.36, 0), ((0.76, 0.38, 0), (0.1, 0, 1), 0.78, 0.38, 0),
                            ((-0.36, 0.98, 0), (0.02, 0, 1), 0.82, 0.34), ((0.4, 1.0, 0), (0.08, 0, 1), 0.8, 0.36)], snow=0.35),
    'log2': lambda: Log(14, [((0, 0.47, 0), (1, 0, -0.22), 1.2, 0.5)]),
}
if __name__ == '__main__':
    dr = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites'); os.makedirs(dr, exist_ok=True)
    for k in (sys.argv[1:] or list(OBJ.keys()) + ['sky0', 'sky1', 'sky2']):
        if k.startswith('sky'): print(k, render_sky(int(k[3]), os.path.join(dr, k + '.jpg')), 'octeti')
        else: print(k, render(OBJ[k](), os.path.join(dr, k + '.png')), 'octeti')
