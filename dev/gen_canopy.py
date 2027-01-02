"""Bolta tunelului de conifere, compusa din imaginile brazilor inalti (firT0/firT1): brazi aplecati peste drum din ambele parti,
   din care ramane doar partea de deasupra drumului. Calculul direct al scenei dura prea mult. Rulare: python3 dev/gen_canopy.py -> dev/sprites/canopy.png"""
import os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites')
PXM = 36; WM, HM = 22.0, 16.6; W, H = int(WM*PXM), int(HM*PXM); GY = H - int(0.3*PXM)
def lift(im):
    """varfurile brazilor inalti ies aproape negre din calcul (umbra proprie): le aduc la verdele inchis al crengilor din umbra"""
    a = np.asarray(im.convert('RGBA')).astype(np.float32); rs = np.random.RandomState(3)
    dark = np.clip((74 - a[..., :3].max(axis=-1))/34.0, 0, 1)[..., None]*0.85
    tone = np.array([26, 66, 48], np.float32)*(0.8 + 0.4*rs.rand(a.shape[0], a.shape[1], 1))
    a[..., :3] = a[..., :3]*(1 - dark) + tone*dark
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
for name in ('firT0', 'firT1'):                      # corectia se aplica si imaginilor de brad inalt folosite direct in joc (a doua rulare nu mai schimba nimic)
    fp = os.path.join(D, name + '.png'); im = lift(Image.open(fp))
    im.quantize(colors=255, method=2, dither=Image.Dither.FLOYDSTEINBERG).save(fp, optimize=True)
out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
# (imagine, inaltime brad, x baza, aplecare in grade spre mijloc, oglindit)
for name, hh, bx, lean in (('firT1', 17.0, -8.0, 31), ('firT0', 16.5, 8.0, -31), ('firT0', 15.5, -9.6, 42), ('firT1', 15.5, 9.6, -42), ('firT1', 14.5, -10.4, 53), ('firT0', 14.5, 10.4, -53)):
    im = Image.open(os.path.join(D, name + '.png')).convert('RGBA')
    if lean < 0: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    k = hh/11.0*PXM/46.0; im = im.resize((int(im.size[0]*k), int(im.size[1]*k)), Image.LANCZOS)
    big = Image.new('RGBA', (W*2, H*2), (0, 0, 0, 0)); px = int((bx + WM/2)*PXM) + W//2; py = GY + H//2
    big.alpha_composite(im, (px - im.size[0]//2, py - im.size[1] + int(0.3*PXM*k)))
    big = big.rotate(-lean, resample=Image.BICUBIC, center=(px, py))
    out.alpha_composite(big.crop((W//2, H//2, W//2 + W, H//2 + H)))
a = np.asarray(out).astype(np.float32)
xs = (np.arange(W) + 0.5)/PXM - WM/2; ys = (GY - np.arange(H) - 0.5)/PXM; X, Y = np.meshgrid(xs, ys)
cut = 5.3 + 1.3*(1 - np.clip(np.abs(X)/8.0, 0, 1)**2) + 0.5*np.sin(X*2.3) + 0.35*np.sin(X*5.1 + 1) + 0.25*np.sin(X*11 + 2)      # dedesubt ramane loc de trecut
a[..., 3] *= np.clip((Y - cut)/0.25, 0, 1)
a[..., :3] *= (0.72 + 0.28*np.clip((Y - cut)/3.0, 0, 1))[..., None]                                                            # crengile de jos, in umbra
im = Image.fromarray(a.astype(np.uint8), 'RGBA')
im.quantize(colors=255, method=2, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(D, 'canopy.png'), optimize=True)
bg = Image.new('RGBA', im.size, (226, 233, 248, 255)); bg.alpha_composite(im); bg.save(os.path.join(D, 'canopy_pe_zapada.png'))
print('canopy', os.path.getsize(os.path.join(D, 'canopy.png')), 'octeti')
