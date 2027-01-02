"""Pune imaginile din dev/sprites/ in index.html, in blocul dintre /*SPRITES-BEGIN*/ si /*SPRITES-END*/. Rulare: python3 dev/embed_sprites.py"""
import os, base64
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
names = ['rock0.png', 'rock1.png', 'rock2.png', 'log0.png', 'log1.png', 'log2.png', 'skyday.jpg', 'skysunset.jpg', 'skyover.jpg', 'skystorm.jpg', 'mount0.png', 'fir0.png', 'fir1.png', 'snowman.png', 'bush0.png', 'bush1.png', 'twig.png', 'aval.png', 'cabin.png', 'loft.png', 'roof.png', 'cliff.jpg', 'house0.png', 'house1.png', 'barn.png', 'firT0.png', 'firT1.png', 'canopy.png', 'rockarch.png', 'spire0.png', 'spire1.png', 'spire2.png', 'icicle0.png', 'icicle1.png', 'icicle2.png']
names = [n for n in names if os.path.exists(os.path.join(root, 'dev', 'sprites', n))]
parts = []
for n in names:
    b = open(os.path.join(root, 'dev', 'sprites', n), 'rb').read(); parts.append("%s:'data:image/%s;base64,%s'" % (n[:-4], 'png' if n.endswith('png') else 'jpeg', base64.b64encode(b).decode()))
p = os.path.join(root, 'index.html'); s = open(p, encoding='utf-8').read()
a = s.index('/*SPRITES-BEGIN*/'); b = s.index('/*SPRITES-END*/')
s = s[:a] + '/*SPRITES-BEGIN*/\nvar SPRITE_B64 = {' + ',\n'.join(parts) + '};\n' + s[b:]
open(p, 'w', encoding='utf-8').write(s); print('pus in index.html:', len(s), 'caractere')
