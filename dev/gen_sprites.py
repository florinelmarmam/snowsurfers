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

class Fir(Rock):
    """brad: etaje de crengi care atarna, fiecare un con cu margine zimtata, cu zapada asezata pe crengi; trunchi scurt si troian la baza"""
    pxm = 34 if PREV else 64; back = 9.0; far = 16
    def __init__(self, seed, H=6.0, R=1.75, tiers=8, snow=0.5, w=4.0):
        rs = np.random.RandomState(seed); self.off = rs.rand(3).astype(np.float32)*20; self.snow = snow; self.w = w; self.h = H + 0.7; self.H = H; self.R = R
        self.r = np.array([R*0.55, 1, 1], np.float32); self.t = []
        for i in range(tiers):
            f = i/(tiers - 1.0); y0 = 0.55 + (H - 1.5)*f**0.9                                 # baza etajului
            self.t.append((y0, R*(1 - 0.8*f)*(0.9 + 0.2*rs.rand()), (H - 0.55)/tiers*2.1, rs.rand()*6.28, 7 + rs.randint(0, 4), rs.randn(2)*0.05))
    def rock(self, p, k=0):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; d = None
        for y0, R, hh, ph, nb, sk in self.t:
            xx = x - sk[0]; zz = z - sk[1]; rr = np.sqrt(xx*xx + zz*zz); ang = np.arctan2(zz, xx)
            lobe = np.abs(np.cos(nb*0.5*ang + ph))                                            # crengile: zimti pe margine
            Rk = R*(0.66 + 0.34*lobe)*(0.88 + 0.3*noise(np.stack([ang*2.2, y*0 + y0*3, y*0], -1) + self.off))
            yb = y0 - 0.22*(rr/np.maximum(R, 0.1))**2*R                                       # crengile atarna spre varf
            t = np.clip((y - yb)/hh, 0, 1)
            di = smax(np.stack([(rr - Rk*(1 - t)**1.25)*0.78, (yb - y)*0.9, y - yb - hh]), 30.0)
            d = di if d is None else np.minimum(d, di)
        d = d + 0.07*(fbm(p*5.0 + self.off, 3) - 0.5) + 0.03*(noise(p*17 + 3) - 0.5)
        trunk = np.maximum(np.sqrt(x*x + z*z) - 0.13, y - 1.3)
        return np.minimum(d, trunk)
    def cap(self, p):
        up = np.array([0, 0.13, 0], np.float32)
        s = self.rock(p - up) - 0.015
        lim = 0.16*(fbm(p*1.25 + self.off + 5, 3) - (0.2 + 0.5*self.snow)) + 0.05*(1.2 - np.minimum(p[..., 1], 1.2))     # zapada in petice
        return smax(np.stack([s, lim]), 26.0) + 0.012*(fbm(p*7 + 3, 3) - 0.5)
    def drift(self, p):
        q = (p - np.array([0, -0.08, 0.1], np.float32))/np.array([1.0, 0.22, 0.7], np.float32)
        return (np.linalg.norm(q, axis=-1) - 1)*0.2 + 0.02*(fbm(p*3 + 9, 3) - 0.5)
    def albedo(self, p):
        g = 0.45 + 1.1*fbm(p*9 + self.off, 3); nd = noise(p*np.array([42, 14, 42], np.float32) + 5)
        col = np.stack([0.035*g, 0.115*g, 0.075*g], -1)*(0.7 + 0.6*nd)[..., None]
        tr = (np.sqrt(p[..., 0]**2 + p[..., 2]**2) < 0.15) & (p[..., 1] < 1.25)
        return np.where(tr[..., None], np.array([0.16, 0.10, 0.07], np.float32)*(0.6 + 0.8*fbm(p*np.array([20, 3, 20], np.float32), 3))[..., None], col)
    nodust = True; pal = True

def _sph(c, r): c = np.array(c, np.float32); return lambda p: np.linalg.norm(p - c, axis=-1) - r
def _ell(c, r): c = np.array(c, np.float32); r = np.array(r, np.float32); return lambda p: (np.linalg.norm((p - c)/r, axis=-1) - 1)*r.min()
def _cap(a, b, r0, r1=None):
    a = np.array(a, np.float32); b = np.array(b, np.float32); ab = b - a; L2 = float(ab @ ab); r1 = r0 if r1 is None else r1
    def f(p):
        t = np.clip(((p - a) @ ab)/L2, 0, 1); return np.linalg.norm(p - a - t[..., None]*ab, axis=-1) - (r0 + (r1 - r0)*t)
    return f
def _box(c, h, rd=0.02):
    c = np.array(c, np.float32); h = np.array(h, np.float32)
    def f(p):
        q = np.abs(p - c) - h + rd; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(axis=-1), 0) - rd
    return f
class Scene:
    """obiect alcatuit din piese simple: fiecare piesa = (distanta, material, culoare). material 0 = colorat, 1 = zapada, 2 = troian care se pierde in zapada de jos"""
    def __init__(self, w, h, seed=1, rough=0.03, pxm=None):
        self.w = w; self.h = h; self.parts = []; self.off = np.random.RandomState(seed).rand(3).astype(np.float32)*20; self.rough = rough
        if pxm: self.pxm = (pxm*0.55 if PREV else pxm)
    def add(self, f, mat=0, col=(0.5, 0.5, 0.5), rough=None): self.parts.append((f, mat, col, self.rough if rough is None else rough)); return self
    def _all(self, p):
        if getattr(self, 'R', None) is not None: p = p @ self.R
        nz = fbm(p*4 + self.off, 3) - 0.5; nf = noise(p*19 + self.off) - 0.5
        return [f(p) + rg*(nz + getattr(self, 'fine', 0.3)*nf) for f, m, c, rg in self.parts]
    def sdf(self, p):
        ds = self._all(p); d = ds[0]; m = np.full(d.shape, self.parts[0][1], np.int32)
        for di, (f, mt, c, rg) in zip(ds[1:], self.parts[1:]):
            nr = di < d; d = np.where(nr, di, d); m = np.where(nr, mt, m)
        return d, m
    def albedo(self, p):
        ds = self._all(p)
        if getattr(self, 'R', None) is not None: p = p @ self.R
        best = np.full(p.shape[:-1], 1e9, np.float32); col = np.zeros(p.shape, np.float32)
        for di, (f, mt, c, rg) in zip(ds, self.parts):
            if mt: continue
            nr = di < best; best = np.where(nr, di, best); col = np.where(nr[..., None], (c(p) if callable(c) else np.array(c, np.float32)), col)
        return col
def _wood(base, fq=(3, 22, 3)):
    b = np.array(base, np.float32); q = np.array(fq, np.float32); return lambda p: b*(0.55 + 0.9*fbm(p*q + 3, 4))[..., None]
def _stone(p): g = 0.16 + 0.3*fbm(p*5 + 2); return np.stack([g, g, g*1.06], -1)

def snowman():
    S = Scene(2.6, 3.4, 4, rough=0.05, pxm=90); S.pal = True
    S.add(_ell((0, 0.62, 0), (0.78, 0.72, 0.74)), 1).add(_sph((0, 1.55, 0), 0.52), 1).add(_sph((0, 2.27, 0), 0.37), 1)
    S.add(_ell((0, -0.06, 0.15), (1.2, 0.2, 0.8)), 2, rough=0.02)
    coal = (0.03, 0.03, 0.035)
    for x in (-0.13, 0.13): S.add(_sph((x, 2.36, 0.33), 0.045), 0, coal, 0.01)
    for i, x in enumerate((-0.14, -0.07, 0, 0.07, 0.14)): S.add(_sph((x, 2.16 - 0.03*(1 - abs(x)/0.14)**0.5*0 - 0.035*(1 - (x/0.14)**2), 0.345), 0.026), 0, coal, 0.005)
    for y in (1.75, 1.52, 1.29): S.add(_sph((0, y, 0.5 - 0.11*abs(y - 1.52)/0.23), 0.05), 0, coal, 0.01)
    S.add(_cap((0, 2.27, 0.33), (0.06, 2.24, 0.78), 0.06, 0.008), 0, lambda p: np.array([0.95, 0.38, 0.06], np.float32)*(0.8 + 0.4*noise(p*60))[..., None], 0.005)
    red = lambda p: np.array([0.62, 0.07, 0.10], np.float32)*(0.75 + 0.5*(np.sin(p[..., 0]*70 + p[..., 2]*70) > 0))[..., None]
    S.add(lambda p: np.sqrt((np.sqrt(p[..., 0]**2 + p[..., 2]**2) - 0.3)**2 + ((p[..., 1] - 1.98)*0.8)**2) - 0.085, 0, red, 0.015)
    S.add(_cap((0.22, 1.95, 0.26), (0.34, 1.45, 0.36), 0.075, 0.06), 0, red, 0.015)
    hat = (0.035, 0.04, 0.07)
    S.add(lambda p: np.maximum(np.sqrt(p[..., 0]**2 + p[..., 2]**2) - 0.42, np.abs(p[..., 1] - 2.56) - 0.035), 0, hat, 0.005)
    S.add(lambda p: np.maximum(np.sqrt(p[..., 0]**2 + p[..., 2]**2) - 0.27, np.abs(p[..., 1] - 2.82) - 0.27), 0, hat, 0.005)
    br = _wood((0.30, 0.19, 0.12), (30, 30, 30))
    for sx in (-1, 1):
        S.add(_cap((sx*0.42, 1.62, 0.05), (sx*0.98, 2.02, 0.12), 0.04, 0.025), 0, br, 0.01)
        S.add(_cap((sx*0.8, 1.9, 0.09), (sx*0.95, 2.28, 0.1), 0.022, 0.014), 0, br, 0.005).add(_cap((sx*0.88, 1.95, 0.1), (sx*1.16, 1.93, 0.16), 0.02, 0.012), 0, br, 0.005)
    return S
def bush(seed=5):
    S = Scene(3.4, 2.8, seed, rough=0.012, pxm=100); S.pal = True; rs = np.random.RandomState(seed); br = _wood((0.27, 0.16, 0.11), (40, 40, 40)); n = 17
    S.add(_ell((0, -0.04, 0.1), (1.0, 0.2, 0.7)), 2, rough=0.03)
    for i in range(n):
        u = i/(n - 1.0); an = (u - 0.5)*2.1 + 0.25*(rs.rand() - 0.5); L = (1.5 + 0.8*rs.rand())*(1 - 0.2*abs(u - 0.5)*2); zz = (rs.rand() - 0.5)*1.0
        b = np.array([(u - 0.5)*0.7, 0.0, zz*0.3]); m = b + np.array([np.sin(an*0.4)*L*0.55, np.cos(an*0.4)*L*0.55, zz*0.4]); t = b + np.array([np.sin(an)*L, max(0.35, np.cos(an)*L), zz])
        S.add(_cap(b, m, 0.034, 0.026), 0, br).add(_cap(m, t, 0.026, 0.012), 0, br)
        S.add(_ell(t + [0, 0.03, 0], (0.13 + 0.06*rs.rand(), 0.09, 0.12)), 1, rough=0.04)
        for q in range(2):
            f = 0.35 + 0.4*rs.rand(); sp = m + (t - m)*f; e = sp + np.array([(rs.rand() - 0.5)*0.6, 0.18 + 0.25*rs.rand(), (rs.rand() - 0.5)*0.5])
            S.add(_cap(sp, e, 0.017, 0.009), 0, br)
            if rs.rand() < 0.6: S.add(_ell(e + [0, 0.02, 0], (0.09, 0.06, 0.08)), 1, rough=0.03)
            elif rs.rand() < 0.6: S.add(_sph(e + [0, -0.03, 0.02], 0.034), 0, (0.75, 0.05, 0.04), 0.0)
        if i % 2 == 0: S.add(_ell((b + m)/2 + (m - b)*0.3 + [0, 0.04, 0], (0.12, 0.055, 0.1)), 1, rough=0.03)
    return S
def twig():
    S = Scene(1.8, 1.6, 9, rough=0.012); S.pal = True; br = _wood((0.30, 0.19, 0.13), (40, 40, 40))
    S.add(_ell((0, -0.03, 0.1), (0.72, 0.17, 0.5)), 2, rough=0.03)
    for a, b, r0, r1 in (((-0.1, 0, 0), (0.08, 0.5, 0.05), 0.06, 0.05), ((0.08, 0.5, 0.05), (0.44, 0.84, 0.0), 0.05, 0.025), ((0.08, 0.5, 0.05), (-0.3, 0.8, 0.12), 0.042, 0.02),
                         ((0.27, 0.68, 0.02), (0.55, 0.62, 0.15), 0.025, 0.012), ((-0.14, 0.67, 0.1), (-0.17, 0.95, 0.05), 0.022, 0.01), ((-0.38, 0, 0.1), (-0.54, 0.36, 0.16), 0.035, 0.015)):
        S.add(_cap(a, b, r0, r1), 0, br)
    for c in ((0.44, 0.87, 0), (-0.3, 0.83, 0.12), (0.1, 0.55, 0.06)): S.add(_ell(c, (0.09, 0.05, 0.08)), 1, rough=0.03)
    return S
def avalpile():
    """gramada de avalansa, mai inalta spre perete (dreapta): bulgari de zapada, stanci, un trunchi rupt si crengi"""
    S = Scene(9.0, 4.4, 12, rough=0.13, pxm=64); S.fine = 0.06; S.pal = True; rs = np.random.RandomState(12)
    S.add(_ell((0.3, 0.0, 0), (4.0, 1.5, 1.6)), 1).add(_ell((2.0, 0.9, -0.2), (2.2, 2.3, 1.4)), 1).add(_ell((-1.6, 0.3, 0.2), (2.0, 1.2, 1.3)), 1)
    S.add(_ell((0, -0.08, 0.3), (4.4, 0.25, 1.9)), 2, rough=0.03)
    for i in range(16):
        x = -3.6 + 7.0*rs.rand(); y = max(0.1, 0.25 + (0.5 + 0.35*x)*rs.rand()); S.add(_sph((x, y, 0.9 + 0.7*rs.rand() - abs(x)*0.1), 0.22 + 0.3*rs.rand()), 1, rough=0.1)
    for x, y, z, r in ((-2.3, 0.55, 1.1, 0.5), (0.9, 1.5, 1.05, 0.62), (2.9, 0.5, 1.2, 0.48), (-0.4, 0.3, 1.6, 0.34), (2.4, 2.4, 0.7, 0.45)):
        S.add(_ell((x, y, z), (r, r*0.78, r*0.8)), 0, _stone, 0.14)
    bark = _wood((0.20, 0.13, 0.09), (4, 30, 30))
    S.add(_cap((-1.2, 0.5, 1.2), (1.6, 2.5, 0.9), 0.2, 0.17), 0, bark, 0.03)
    for a, b in (((0.3, 1.6, 1.0), (-0.2, 2.5, 1.2)), ((1.0, 2.1, 1.0), (1.9, 2.6, 1.3)), ((-3.0, 0.4, 1.3), (-3.5, 1.3, 1.2)), ((3.2, 1.2, 1.0), (3.7, 2.2, 1.1))): S.add(_cap(a, b, 0.05, 0.02), 0, bark, 0.01)
    return S
def cabin():
    S = Scene(8.0, 6.8, 21, rough=0.0, pxm=60); S.back = 8.0; S.far = 14; S.pal = True
    wood = lambda p: np.array([0.34, 0.20, 0.12], np.float32)*((0.5 + 0.8*fbm(p*np.array([2.5, 30, 2.5], np.float32) + 3, 4))*(0.55 + 0.45*np.abs(np.sin(p[..., 1]*np.pi/0.32))**0.35))[..., None]
    wall = _box((0, 1.5, 0), (2.6, 1.5, 2.0), 0.03); logs = lambda p: wall(p) - 0.035*np.abs(np.sin(p[..., 1]*np.pi/0.32))
    gab = lambda p: np.maximum(np.maximum(np.abs(p[..., 0])*0.68 + (p[..., 1] - 3.0)*0.73 - 1.75, np.abs(p[..., 2]) - 2.0), 2.9 - p[..., 1])
    S.add(lambda p: np.minimum(logs(p), gab(p) - 0.02*np.abs(np.sin(p[..., 1]*np.pi/0.32))), 0, wood)
    roofsnow = lambda p: np.maximum(np.maximum(np.abs(np.abs(p[..., 0])*0.68 + (p[..., 1] - 3.0)*0.73 - 2.02) - 0.2, np.abs(p[..., 2]) - 2.35), 2.55 - p[..., 1] - 0.5*np.abs(p[..., 0])*0)
    S.add(roofsnow, 1, rough=0.09)
    S.add(lambda p: np.maximum(np.maximum(np.abs(np.abs(p[..., 0])*0.68 + (p[..., 1] - 3.0)*0.73 - 1.8) - 0.05, np.abs(p[..., 2]) - 2.25), 2.6 - p[..., 1]), 0, (0.16, 0.10, 0.07))
    win = lambda p: np.array([2.2, 1.55, 0.7], np.float32)*(0.75 + 0.25*noise(p*6))[..., None]
    frame = (0.14, 0.085, 0.055)
    for x in (-1.3, 1.3):
        S.add(_box((x, 1.65, 2.0), (0.5, 0.5, 0.05)), 0, win).add(_box((x, 1.65, 2.03), (0.045, 0.5, 0.05)), 0, frame).add(_box((x, 1.65, 2.03), (0.5, 0.045, 0.05)), 0, frame)
        S.add(_box((x, 1.08, 2.1), (0.62, 0.05, 0.12)), 0, frame).add(_ell((x, 1.17, 2.12), (0.6, 0.08, 0.13)), 1, rough=0.03)
    S.add(_box((0, 1.0, 2.0), (0.42, 1.0, 0.06)), 0, _wood((0.20, 0.11, 0.07), (30, 2, 3)))
    S.add(_box((1.5, 4.6, -0.6), (0.32, 0.9, 0.32)), 0, _stone).add(_ell((1.5, 5.52, -0.6), (0.4, 0.14, 0.4)), 1, rough=0.03)
    S.add(_ell((0, -0.1, 0.8), (3.6, 0.35, 2.4)), 2, rough=0.05)
    return S

def house(seed, W=3.0, Hw=1.35, D=2.1, base=0.5, ridge='z', wins=(-1.4, 1.4), door=0.0, chim=(1.6, -0.5), tone=(0.34, 0.20, 0.12), stone_to=0.0, barn=False, snow=0.32, sw=None, sh=None, yaw=26, pile=False):
    """casa de sat din barne, pe temelie de piatra, cu zapada groasa pe acoperis. ridge='z': frontonul spre drum; ridge='x': streasina spre drum"""
    top = base + 2*Hw; half = W if ridge == 'z' else D; apex = top + 0.93*half
    cy_, sy_ = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    S = Scene(sw or 2*(W*cy_ + D*sy_) + 3.0, sh or apex + 2.2, seed, rough=0.0, pxm=60); S.back = 10.0; S.far = 20; S.pal = True; S.fine = 0.06
    S.R = np.array([[cy_, 0, -sy_], [0, 1, 0], [sy_, 0, cy_]], np.float32)        # casa e vazuta din trei sferturi: se vad fata si peretele dinspre drum
    per = 0.30
    tn = np.array(tone, np.float32)
    wood = lambda p: tn*((0.5 + 0.8*fbm(p*np.array([2.5, 30, 2.5], np.float32) + 3 + seed, 4))*(0.5 + 0.5*np.abs(np.sin(p[..., 1]*np.pi/per))**0.35))[..., None]
    wall = _box((0, base + Hw, 0), (W, Hw, D), 0.03); logs = lambda p: wall(p) - 0.04*np.abs(np.sin(p[..., 1]*np.pi/per))
    ax = (lambda p: np.abs(p[..., 0])) if ridge == 'z' else (lambda p: np.abs(p[..., 2]))
    al = (lambda p: np.abs(p[..., 2])) if ridge == 'z' else (lambda p: np.abs(p[..., 0]))
    ln = D if ridge == 'z' else W; k = 0.68*half
    e = lambda p: ax(p)*0.68 + (p[..., 1] - top)*0.73
    gab = lambda p: np.maximum(np.maximum(e(p) - k, al(p) - ln), top - 0.1 - p[..., 1])
    S.add(lambda p: np.minimum(logs(p), gab(p) - 0.02*np.abs(np.sin(p[..., 1]*np.pi/per))), 0, wood)
    if base > 0: S.add(_box((0, base/2, 0), (W + 0.06, base/2 + 0.02, D + 0.06), 0.04), 0, _stone, rough=0.05)
    if stone_to > 0: S.add(_box((0, base + stone_to/2, 0), (W + 0.05, stone_to/2, D + 0.05), 0.04), 0, _stone, rough=0.05)
    S.add(lambda p: np.maximum(np.maximum(np.abs(e(p) - (k + 0.07 + snow/2)) - snow/2, al(p) - ln - 0.4), top - 0.55 - p[..., 1]), 1, rough=0.09 if ridge == 'z' else 0.13)
    S.add(lambda p: np.maximum(np.maximum(np.abs(e(p) - (k + 0.05)) - 0.05, al(p) - ln - 0.28), top - 0.6 - p[..., 1]), 0, (0.16, 0.10, 0.07))
    win = lambda p: np.array([2.2, 1.55, 0.7], np.float32)*(0.75 + 0.25*noise(p*6))[..., None]
    frame = (0.14, 0.085, 0.055); wy = base + Hw + 0.12
    for x in wins:
        S.add(_box((x, wy, D), (0.45, 0.48, 0.05)), 0, win).add(_box((x, wy, D + 0.03), (0.04, 0.48, 0.05)), 0, frame).add(_box((x, wy, D + 0.03), (0.45, 0.04, 0.05)), 0, frame)
        S.add(_box((x, wy - 0.56, D + 0.1), (0.58, 0.05, 0.12)), 0, frame).add(_ell((x, wy - 0.47, D + 0.12), (0.56, 0.08, 0.13)), 1, rough=0.03)
    if barn:
        S.add(_box((door, base + 0.95, D + 0.08), (0.9, 0.95, 0.06)), 0, _wood((0.17, 0.10, 0.065), (30, 2, 3)))
        S.add(_box((door, base + 0.95, D + 0.13), (0.03, 0.95, 0.04)), 0, frame).add(_box((door, base + 1.93, D + 0.12), (0.98, 0.06, 0.06)), 0, frame)
    else:
        S.add(_box((door, base + 0.9, D), (0.4, 0.9, 0.06)), 0, _wood((0.20, 0.11, 0.07), (30, 2, 3)))
        S.add(_box((door, base/2, D + 0.35), (0.6, base/2 + 0.02, 0.35), 0.04), 0, _stone).add(_ell((door, base + 0.06, D + 0.38), (0.62, 0.09, 0.36)), 1, rough=0.03)
    if chim:
        cx, cz = chim; off = abs(cx) if ridge == 'z' else abs(cz); cy = top + 0.93*(half - off) + 0.55
        S.add(_box((cx, cy, cz), (0.3, 0.85, 0.3)), 0, _stone).add(_ell((cx, cy + 0.88, cz), (0.38, 0.13, 0.38)), 1, rough=0.03)
        S.chim = (cx*cy_ - cz*sy_, cy + 1.0)
    S.add(_ell((0, -0.1, D*0.45), (W + 1.1, 0.38, D + 0.5)), 2, rough=0.05)
    if pile:                                                 # stiva de lemne langa peretele dinspre drum, cu zapada deasupra
        bark = _wood((0.30, 0.19, 0.11), (30, 30, 4)); rs = np.random.RandomState(seed)
        for r_ in range(4):
            for c_ in range(7 - r_ % 2):
                zc = -1.1 + 0.27*c_ + 0.13*(r_ % 2); S.add(_cap((W + 0.22, 0.16 + 0.25*r_, zc), (W + 0.95, 0.16 + 0.25*r_, zc), 0.12 + 0.02*rs.rand()), 0, bark, 0.01)
        S.add(_ell((W + 0.58, 1.14, -0.3), (0.5, 0.13, 1.05)), 1, rough=0.04)
    return S

class FirT(Fir):
    """brad inalt, pentru tunelurile de conifere si drumurile inguste: calculat la marimea lui, nu marit din bradul mic.
       Dupa calcul se ruleaza dev/gen_canopy.py: lumineaza varfurile (ies aproape negre) si compune bolta tunelului din aceste imagini"""
    pxm = 24 if PREV else 46; back = 12.0; far = 24
class Canopy(Fir):
    """bolta tunelului de conifere: brazi mari aplecati peste drum din ambele parti; se pastreaza doar partea de deasupra drumului"""
    pxm = 18 if PREV else 36; back = 12.0; far = 26
    def __init__(self, seed, half=7.0):
        rs = np.random.RandomState(seed); self.off = rs.rand(3).astype(np.float32)*20; self.snow = 0.6; self.w = 2*half + 8; self.h = 16.6; self.firs = []
        for sd in (-1, 1):
            for j, (lean, H, dz, px, ymin) in enumerate(((34, 15.5, -0.7, 2.8, 5.6), (24, 16.5, 0.8, 1.2, 7.5))):
                th = np.radians(lean + 3*rs.rand()); f = Fir(seed + 7*j + (3 if sd > 0 else 0), H=H, R=3.3, tiers=12, snow=0.6)
                f.t = [t for t in f.t if t[0] > ymin]                                   # doar crengile de sus: trunchiul si poalele sunt ascunse de brazii de pe margine
                self.firs.append((f, sd, np.cos(th), np.sin(th), half + px, dz))
    def rock(self, p, k=0):
        d = None
        for f, sd, c, s_, px, dz in self.firs:
            x = -sd*(p[..., 0] - sd*px); y = p[..., 1]                                  # in oglinda pentru partea dreapta; bradul se apleaca spre mijloc
            q = np.stack([x*c - y*s_, x*s_ + y*c, p[..., 2] - dz], -1)
            di = np.maximum(f.rock(q), 4.0 - q[..., 1])
            d = di if d is None else np.minimum(d, di)
        return d
    def drift(self, p): return np.full(p.shape[:-1], 9.0, np.float32)
class Crag(Rock):
    """stanca mare alcatuita din mai multe blocuri (arcada peste vale, ac de stanca): fiecare bloc e un bolovan alungit, eventual aplecat"""
    def __init__(self, seed, parts, w, h, snow=0.6, pxm=30, back=14.0):
        rs = np.random.RandomState(seed); self.off = rs.rand(3).astype(np.float32)*20; self.w = w; self.h = h; self.snow = snow; self.pal = True; self.pxm = pxm*0.5 if PREV else pxm; self.back = back; self.far = back + 16
        self.bl = [(Rock(seed + 3*i + 1, r=r, c=c), sh) for i, (c, r, sh) in enumerate(parts)]
    def rock(self, p, k=26.0):
        d = None
        for R, sh in self.bl:
            q = p - R.c; q = np.stack([q[..., 0] - sh*q[..., 1], q[..., 1], q[..., 2]], -1)/R.r
            di = smax(np.stack([q @ R.n[i] - R.d[i] for i in range(R.NP)]), k)*R.r.min()
            d = di if d is None else np.minimum(d, di)
        return d + 0.3*(fbm(p*0.8 + self.off) - 0.5) + 0.11*(fbm(p*2.2 + self.off) - 0.5) + 0.03*(fbm(p*9 + self.off, 3) - 0.5)
    def cap(self, p):
        s = self.rock(p - np.array([0, 0.28, 0], np.float32), 9.0) - 0.05
        lim = self.snow + 0.5*(fbm(p*0.9 + self.off + 5, 3) - 0.5) - p[..., 1]
        return smax(np.stack([s, lim]), 22.0) + 0.02*(fbm(p*5 + 3, 3) - 0.5)
    def drift(self, p):
        q = (p - np.array([0, -0.1, 0.3], np.float32))/np.array([self.w*0.47, 0.4, 1.8], np.float32)
        return (np.linalg.norm(q, axis=-1) - 1)*0.4 + 0.03*(fbm(p*2 + 9, 3) - 0.5)
    def albedo(self, p): return Rock.albedo(self, p*0.5)
def icicles(seed, T=7.0, n=6):
    """perdea de turturi grosi pe perete: gheata scursa sus, turturi de lungimi diferite, movila de gheata la baza"""
    S = Scene(3.8, T + 2.6, seed, rough=0.02, pxm=56); S.back = 8.0; S.far = 14; S.fine = 0.1; rs = np.random.RandomState(seed); S.nodust = True; S.pal = True
    ice = lambda p: np.array([0.50, 0.72, 0.90], np.float32)*(0.75 + 0.5*fbm(p*np.array([16, 1.5, 16], np.float32) + seed, 3))[..., None]
    S.add(_ell((0, T + 0.25, -0.18), (1.55, 1.15, 0.1)), 0, ice, 0.05)                 # gheata scursa pe perete: foaie subtire, lipita de stanca
    for i in range(n + 2):                                                                   # siroaie inghetate care coboara din ea
        x = -1.4 + 2.8*(i + 0.5)/(n + 2); S.add(_ell((x, T - 0.5 - 0.5*rs.rand(), -0.15), (0.32 + 0.2*rs.rand(), 0.9 + 0.8*rs.rand(), 0.09)), 0, ice, 0.04)
    for i in range(n):
        x = -1.35 + 2.7*(i + 0.5)/n + 0.2*(rs.rand() - 0.5); L = (T - 0.9)*(0.4 + 0.6*rs.rand()); r0 = 0.15 + 0.2*rs.rand()
        S.add(_cap((x, T + 0.2, -0.1), (x + 0.1*(rs.rand() - 0.5), T - L, 0.0), r0, 0.012), 0, ice, 0.025)
        if rs.rand() < 0.6: S.add(_cap((x + r0*0.9, T + 0.15, -0.05), (x + r0*0.9, T - L*0.45, 0.0), r0*0.5, 0.01), 0, ice, 0.02)
    S.add(_ell((0, -0.06, 0.15), (0.95, 0.24, 0.6)), 2, rough=0.03)
    return S

def render_cliff(path, N=256):
    """textura de perete de stanca, in tonuri de gri in jurul mijlocului (jocul o suprapune peste culoarea peretelui): lespezi colturoase la doua scari,
       fiecare intoarsa altfel fata de lumina, crapaturi subtiri, praguri si suprafata zgrunturoasa. Se repeta fara cusatura pe orizontala."""
    SSc = 3; M = N*SSc; u = ((np.arange(M) + 0.5)/M).astype(np.float32); U, V = np.meshgrid(u, u)
    tl = lambda f: f(U, V)*(1 - U) + f(U - 1, V)*U
    wx = 0.05*(tl(lambda U, V: fbm(np.stack([U*5, V*5, U*0 + 1], -1), 4)) - 0.5); wy = 0.05*(tl(lambda U, V: fbm(np.stack([U*5, V*5, U*0 + 9], -1), 4)) - 0.5)
    def cells(K, seed, vs):
        rs = np.random.RandomState(seed); pts = rs.rand(K, 2).astype(np.float32); tilt = rs.randn(K, 2).astype(np.float32); lvl = rs.rand(K).astype(np.float32)
        d1 = np.full((M, M), 9, np.float32); d2 = d1.copy(); sh = np.zeros((M, M), np.float32)
        for i in range(K):
            for k in (-1, 0, 1):
                dx = U + wx - pts[i, 0] - k; dy = (V + wy - pts[i, 1])*vs; d = np.sqrt(dx*dx + dy*dy)
                f = np.clip(-0.55*tilt[i, 0] - 0.4*tilt[i, 1], -1.3, 1.3)*0.16 + 0.12*(lvl[i] - 0.5) + (dx*tilt[i, 0] + dy*tilt[i, 1])*0.5   # fata plana, inclinata
                nr = d < d1; d2 = np.where(nr, d1, np.minimum(d2, d)); d1 = np.where(nr, d, d1); sh = np.where(nr, f, sh)
        return sh, d2 - d1
    s1, e1 = cells(26, 5, 0.55); s2, e2 = cells(110, 8, 0.7)
    rough = tl(lambda U, V: fbm(np.stack([U*12, V*12, U*0 + 3], -1), 5)) - 0.5; grain = tl(lambda U, V: noise(np.stack([U*90, V*90, U*0], -1))) - 0.5
    thin = tl(lambda U, V: fbm(np.stack([U*9, V*9, U*0 + 4], -1), 3))
    ledge = tl(lambda U, V: sstep(0.9, 1.0, 1 - np.abs(2*fbm(np.stack([U*2.5, V*7, U*0 + 6], -1), 4) - 1)))     # praguri aproape orizontale
    g = 0.5 + 0.8*s1 + 0.45*s2 + 0.34*rough + 0.10*grain
    g = g - 0.32*sstep(0.02, 0.0, e1)*sstep(0.25, 0.5, thin) - 0.16*sstep(0.012, 0.0, e2)*sstep(0.55, 0.35, thin) - 0.2*ledge
    g = np.clip(g, 0, 1).reshape(N, SSc, N, SSc).mean(axis=(1, 3)); g = np.clip(0.5 + (g - g.mean())*1.15, 0, 1)
    Image.fromarray((g*255 + 0.5).astype(np.uint8), 'L').save(path, quality=82, optimize=True)
    return os.path.getsize(path)

def render_mount(seed, path, W=800, H=240):
    """lant de munti inzapeziti, vazut de departe, pictat prin calcul: doua creste (una departata, in ceata, una apropiata),
       cu muchii care coboara din varfuri, fete luminate si umbrite, stanca pe fetele abrupte si padure la poale.
       Fond transparent; jocul il coloreaza dupa cer."""
    SSm = 2; Wp, Hp = W*SSm, H*SSm
    x = ((np.arange(Wp) + 0.5)/Wp*W/H).astype(np.float32); y = (1 - (np.arange(Hp) + 0.5)/Hp).astype(np.float32); X, Y = np.meshgrid(x, y)
    A = lambda *c: np.array(c, np.float32)
    def n1(xx, f, o): return fbm(np.stack([xx*f + o, xx*0 + o*0.37, xx*0 + 1.1], -1), 4)
    out = np.zeros((Hp, Wp, 3), np.float32); alpha = np.zeros((Hp, Wp), np.float32)
    for li, (base, amp, fq, haze, so) in enumerate(((0.30, 0.62, 0.8, 0.55, seed), (0.12, 0.55, 1.15, 0.16, seed + 31))):
        def hgt(xx):
            r1 = 1 - np.abs(2*n1(xx, fq, so) - 1); r2 = 1 - np.abs(2*n1(xx, fq*3.1, so + 5) - 1); r3 = n1(xx, fq*11, so + 9)
            return base + amp*(0.78*r1**1.7 + 0.2*r2**1.3*r1 + 0.05*r3)
        h = hgt(X); e = 0.004; slope = (hgt(X + e) - hgt(X - e))/(2*e); d = h - Y; ins = sstep(0.0, 0.004, d)
        G = lambda xx, dd: fbm(np.stack([xx*fq*5 + dd*1.4 + so, dd*fq*2.2, xx*0 + so], -1), 5)         # muchii si vai care coboara din creasta
        g = G(X, d); gx = (G(X + e, d) - G(X - e, d))/(2*e)
        lit = np.clip(0.55 + 0.38*np.tanh(slope*1.1)*np.exp(-d*5) + 0.1*gx, 0, 1)                      # lumina vine din stanga
        snow = A(0.60, 0.68, 0.88)*(1 - lit[..., None]) + A(1.0, 0.99, 0.96)*lit[..., None]
        P = np.stack([X*26, Y*26, X*0 + so], -1)
        rk = sstep(0.42, 0.3, lit + 0.3*(fbm(P, 4) - 0.5))*sstep(0.55, 0.15, d/amp)*sstep(0.0, 0.02, d)    # stanca pe fetele umbrite, sus
        rock = A(0.26, 0.27, 0.34)*(0.6 + 0.9*fbm(P*3 + 4, 3))[..., None]
        col = snow*(1 - rk[..., None]*0.85) + rock*rk[..., None]*0.85
        ft = base*0.55 + 0.1*n1(X, 6, so + 3) + 0.035*n1(X, 60, so + 8)                                 # linia padurii, zimtata
        fo = sstep(0.0, -0.012, Y - ft)*(0.55 + 0.45*sstep(0.35, 0.6, fbm(P*2.2 + 1, 3)))
        col = col*(1 - fo[..., None]) + A(0.11, 0.18, 0.20)*(0.7 + 0.6*fbm(P*4 + 2, 3))[..., None]*fo[..., None]
        hz = np.clip(haze + 0.3*sstep(0.22, 0.0, Y), 0, 0.9)[..., None]
        col = col*(1 - hz) + A(0.72, 0.80, 0.94)*hz
        out = out*(1 - ins[..., None]) + col*ins[..., None]; alpha = np.maximum(alpha, ins)
    rgba = np.concatenate([np.clip(out, 0, 1)*alpha[..., None], alpha[..., None]], -1).reshape(H, SSm, W, SSm, 4).mean(axis=(1, 3))
    res = np.concatenate([rgba[..., :3]/np.maximum(1e-4, rgba[..., 3:]), rgba[..., 3:]], -1)
    im = Image.fromarray((np.clip(res, 0, 1)*255 + 0.5).astype(np.uint8), 'RGBA'); im.quantize(colors=255, method=2).save(path, optimize=True)   # paleta de 255 de culori: de trei ori mai mic
    bg = Image.new('RGBA', im.size, (60, 120, 210, 255)); bg.alpha_composite(im); bg.convert('RGB').save(path.replace('.png', '_pe_zapada.png'))
    return os.path.getsize(path)

def render(obj, path):
    PXM = getattr(obj, 'pxm', 70 if PREV else 120)
    W = int(obj.w*PXM)*SS; H = int(obj.h*PXM)*SS
    xs = (np.arange(W) + 0.5)/(PXM*SS) - obj.w/2; vs = obj.h - 0.3 - (np.arange(H) + 0.5)/(PXM*SS)
    X, V = np.meshgrid(xs.astype(np.float32), vs.astype(np.float32))
    d = np.array([0, -np.sin(PITCH), -np.cos(PITCH)], np.float32); u = np.array([0, np.cos(PITCH), -np.sin(PITCH)], np.float32)
    o = X[..., None]*np.array([1, 0, 0], np.float32) + V[..., None]*u - d*getattr(obj, 'back', 6.0)
    t = np.zeros((H, W), np.float32) + 3.0; hit = np.zeros((H, W), bool)
    for _ in range(90):
        dist, _m = obj.sdf(o + t[..., None]*d); hit = dist < 0.004; t = t + np.where(hit, 0, dist*0.75)
    hit &= t < getattr(obj, 'far', 9)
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
    ice_ = getattr(obj, 'fine', 0) == 0.1
    dust = sstep(0.55, 0.8, n[..., 1] + 0.25*(fbm(p*6 + 2, 3) - 0.5))[..., None]*(mat == 0)[..., None]*(0.0 if getattr(obj, 'nodust', False) else 1.0)    # zapada prinsa pe fetele putin inclinate
    alb = np.where((mat == 0)[..., None], rock*(1 - dust) + snowc*dust, snowc)
    light = dif[..., None]*np.array([1.25, 1.18, 1.05], np.float32) + sky*0.95
    spec = ((mat > 0) | ice_)*(3.5 if ice_ else 1)*np.clip(n @ (L + np.array([0, 0, 1], np.float32))/1.85, 0, 1)**30*0.12*sh
    col = np.clip(alb*light + spec[..., None], 0, 1)**(1/2.2)
    a = hit.astype(np.float32)*np.clip(p[..., 1]/0.02 + 1, 0, 1)
    a = a*np.where(mat == 2, sstep(0.0, 0.09, p[..., 1] + 0.01), 1)
    rgba = np.concatenate([col*a[..., None], a[..., None]], -1).reshape(H//SS, SS, W//SS, SS, 4).mean(axis=(1, 3))
    rgb = rgba[..., :3]/np.maximum(1e-4, rgba[..., 3:]); out = np.concatenate([rgb, rgba[..., 3:]], -1)
    im = Image.fromarray((np.clip(out, 0, 1)*255 + 0.5).astype(np.uint8), 'RGBA')
    if getattr(obj, 'pal', False): im.quantize(colors=255, method=2, dither=(Image.Dither.NONE if getattr(obj, 'flat', False) else Image.Dither.FLOYDSTEINBERG)).save(path, optimize=True)      # brazii: paleta de 255 de culori, de patru ori mai mic
    else: im.save(path, optimize=True)
    bg = Image.new('RGBA', im.size, (226, 233, 248, 255)); bg.alpha_composite(im); bg.resize((im.size[0]*(3 if PREV else 1), im.size[1]*(3 if PREV else 1))).save(path.replace('.png', '_pe_zapada.png'))
    return os.path.getsize(path)

def _grad(Y, stops):
    col = np.zeros(Y.shape + (3,), np.float32)
    for (a0, c0), (a1, c1) in zip(stops[:-1], stops[1:]):
        t = np.clip((Y - a0)/(a1 - a0), 0, 1)[..., None]; m = ((Y >= a0) & (Y <= a1 + 1e-6))[..., None]
        col = np.where(m, np.array(c0, np.float32)*(1 - t) + np.array(c1, np.float32)*t, col)
    return col
def _clouds(X, Y, seed, su, sv, dv=0.0):
    """nori pe un plan care fuge spre orizont; su, sv = cat de intinsi sunt pe latime si in adancime"""
    u = (X - 0.5)/(1.18 - Y); v = 1/(1.18 - Y) + dv; P = np.stack([u*su + 3.1, v*sv, u*0 + seed], -1)
    return fbm(P, 5) + 0.35*fbm(P*3.1 + 9, 3) - 0.17, P
def render_sky(kind, path, W=768, H=480):
    """cer calculat, in patru feluri: day = senin de zi, sunset = apus, over = innorat laptos, storm = intunecat, de ninsoare.
       In joc muntii acopera jumatatea de jos a imaginii, deci ce conteaza e in jumatatea de sus."""
    y = ((np.arange(H) + 0.5)/H).astype(np.float32); x = ((np.arange(W) + 0.5)/W).astype(np.float32); X, Y = np.meshgrid(x, y)
    A = lambda *c: np.array(c, np.float32)
    mx, my = 0.78, 0.30; dm = np.sqrt(((X - mx)*W/H)**2 + (Y - my)**2)
    if kind == 'day':
        out = _grad(Y, [(0, (0.07, 0.27, 0.66)), (0.35, (0.20, 0.47, 0.84)), (0.7, (0.50, 0.72, 0.94)), (1, (0.80, 0.90, 0.98))])
        out *= (0.97 + 0.06*fbm(np.stack([X*3, Y*3, X*0], -1), 3))[..., None]
        d, P = _clouds(X, Y, 1.3, 0.9, 5.0); c = sstep(0.55, 0.9, d)*0.55                                     # cativa nori subtiri, intinsi
        out = out*(1 - c[..., None]) + A(1, 1, 1)*c[..., None]
        halo = 0.9*np.exp(-dm/0.035) + 0.35*np.exp(-dm/0.13) + 0.12*np.exp(-dm/0.4)                           # soarele de iarna, cu stralucire larga
        out = out + halo[..., None]*A(1.0, 0.97, 0.88); out = np.where((dm < 0.03)[..., None], A(1, 1, 0.96), out)
    elif kind == 'sunset':
        out = _grad(Y, [(0, (0.13, 0.13, 0.40)), (0.25, (0.36, 0.22, 0.55)), (0.45, (0.80, 0.36, 0.52)), (0.62, (1.0, 0.52, 0.34)), (0.8, (1.0, 0.72, 0.38)), (1, (1.0, 0.88, 0.58))])
        d, P = _clouds(X, Y, 4.4, 0.8, 4.2); c = sstep(0.38, 0.62, d)
        d2, _ = _clouds(X, Y, 4.4, 0.8, 4.2, 0.09); lit = np.clip((d - d2)*6 + 0.55, 0, 1)                    # burta norilor, aprinsa de soarele de sub orizont
        fire = A(1.0, 0.36, 0.42)*(1 - Y[..., None]) + A(1.0, 0.62, 0.20)*Y[..., None]
        cc = A(0.30, 0.18, 0.42)*(1 - lit[..., None]) + fire*lit[..., None]*1.08
        cc *= (0.85 + 0.3*fbm(P*5 + 2, 3))[..., None]
        wisp = sstep(0.5, 0.8, _clouds(X, Y, 8.1, 0.5, 7.0)[0])*0.45                                          # dare subtiri, roz
        out = out*(1 - wisp[..., None]) + A(1.0, 0.62, 0.66)*wisp[..., None]
        out = out*(1 - c[..., None]*0.95) + cc*c[..., None]*0.95
    elif kind == 'over':
        out = _grad(Y, [(0, (0.56, 0.60, 0.67)), (0.5, (0.70, 0.73, 0.78)), (1, (0.84, 0.85, 0.87))])
        d, P = _clouds(X, Y, 2.2, 1.6, 2.0); c = sstep(0.2, 0.75, d)
        d2, _ = _clouds(X, Y, 2.2, 1.6, 2.0, 0.12); lit = np.clip((d2 - d)*4 + 0.5, 0, 1)
        cc = A(0.40, 0.43, 0.50)*(1 - lit[..., None]) + A(0.80, 0.82, 0.86)*lit[..., None]
        out = out*(1 - c[..., None]*0.7) + cc*c[..., None]*0.7
        out = out + (0.12*np.exp(-dm/0.25))[..., None]*A(1, 0.98, 0.94)                                       # soarele se ghiceste in spatele plafonului
    else:
        out = _grad(Y, [(0, (0.05, 0.08, 0.15)), (0.5, (0.12, 0.17, 0.26)), (1, (0.30, 0.35, 0.44))])
        d, P = _clouds(X, Y, 6.6, 1.3, 1.8); d2, _ = _clouds(X, Y, 6.6, 1.3, 1.8, 0.14)
        body = sstep(0.2, 0.8, d); lit = np.clip((d2 - d)*9 + 0.4, 0, 1)
        cc = A(0.03, 0.05, 0.10)*(1 - lit[..., None]) + A(0.55, 0.62, 0.72)*lit[..., None]                    # nori grei, cu margini mai luminoase
        cc *= (0.8 + 0.4*fbm(P*4 + 1, 3))[..., None]
        out = out*(1 - body[..., None]*0.92) + cc*body[..., None]*0.92
    Image.fromarray((np.clip(out, 0, 1)*255 + 0.5).astype(np.uint8), 'RGB').save(path, quality=82, optimize=True)
    return os.path.getsize(path)

OBJ = {'house0': lambda: house(31, pile=True), 'house1': lambda: house(47, W=3.5, Hw=1.2, D=2.4, base=0.45, wins=(-2.0, 2.0), door=0.0, chim=(-1.9, -0.8), tone=(0.40, 0.25, 0.14), yaw=32),
       'barn': lambda: house(63, W=2.5, Hw=1.45, D=2.0, base=0.0, wins=(), chim=None, tone=(0.26, 0.19, 0.15), stone_to=1.1, barn=True, snow=0.4),
       'snowman': snowman, 'bush0': lambda: bush(5), 'bush1': lambda: bush(11), 'twig': twig, 'aval': avalpile, 'cabin': cabin,
       'fir0': lambda: Fir(3), 'fir1': lambda: Fir(8, H=6.4, R=1.55, tiers=9, snow=0.75),
       'firT0': lambda: FirT(5, H=11.0, R=2.6, tiers=12, snow=0.5, w=6.4), 'firT1': lambda: FirT(12, H=12.0, R=2.4, tiers=13, snow=0.38, w=6.0),
       'canopy': lambda: Canopy(4),
       'rockarch': lambda: Crag(7, [((-13, 4.7, 0), (2.3, 5.7, 1.9), 0.08), ((13.3, 4.4, 0), (2.5, 5.4, 2.0), -0.1), ((0, 10.7, 0), (15.6, 1.75, 1.8), 0.0), ((-9.5, 9.0, 0), (4.6, 1.7, 1.6), 0.0), ((9.8, 9.1, 0), (4.2, 1.6, 1.6), 0.0)], 36, 14.6, pxm=28),
       'spire0': lambda: Crag(21, [((0, 4.7, 0), (1.5, 5.3, 1.3), 0.12), ((1.1, 1.7, 0.2), (1.3, 2.0, 1.0), 0.0)], 6.6, 11.2, pxm=46, back=10.0),
       'spire1': lambda: Crag(33, [((0.2, 4.4, 0), (1.25, 5.0, 1.2), -0.16), ((-1.2, 2.3, 0.1), (1.1, 2.7, 1.0), 0.1)], 6.6, 11.2, pxm=46, back=10.0),
       'spire2': lambda: Crag(45, [((-0.5, 3.6, 0), (1.5, 4.1, 1.3), 0.05), ((1.1, 4.9, 0), (0.95, 5.5, 1.0), -0.06)], 6.6, 11.2, pxm=46, back=10.0),
       'icicle0': lambda: icicles(3, 5.6, 5), 'icicle1': lambda: icicles(8, 7.2, 6), 'icicle2': lambda: icicles(14, 9.0, 7),
       
    'rock0': lambda: Rock(3),
    'rock1': lambda: Rock(11, r=(0.95, 0.62, 0.8), c=(0.05, 0.42, 0), snow=0.5),
    'rock2': lambda: Rock(23, r=(0.8, 0.85, 0.75), c=(0, 0.6, 0), snow=0.75),
    'log0': lambda: Log(5, [((0, 0.4, 0), (1, 0, 0.3), 1.25, 0.42)]),
    'log1': lambda: Log(9, [((-0.74, 0.37, 0), (0.12, 0, 1), 0.8, 0.37, 0), ((0.02, 0.36, 0), (-0.05, 0, 1), 0.85, 0.36, 0), ((0.76, 0.38, 0), (0.1, 0, 1), 0.78, 0.38, 0),
                            ((-0.36, 0.98, 0), (0.02, 0, 1), 0.82, 0.34), ((0.4, 1.0, 0), (0.08, 0, 1), 0.8, 0.36)], snow=0.35),
    'log2': lambda: Log(14, [((0, 0.47, 0), (1, 0, -0.22), 1.2, 0.5)]),
}
SKIES = ['day', 'sunset', 'over', 'storm']
if __name__ == '__main__':
    dr = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites'); os.makedirs(dr, exist_ok=True)
    for k in (sys.argv[1:] or list(OBJ.keys()) + ['sky' + q for q in SKIES]):
        if k == 'cliff': print(k, render_cliff(os.path.join(dr, k + '.jpg')), 'octeti')
        elif k.startswith('mount'): print(k, render_mount(float(k[5:] or 0)*3.7 + 1.3, os.path.join(dr, k + '.png')), 'octeti')
        elif k.startswith('sky'): print(k, render_sky(k[3:], os.path.join(dr, k + '.jpg')), 'octeti')
        else: print(k, render(OBJ[k](), os.path.join(dr, k + '.png')), 'octeti')
