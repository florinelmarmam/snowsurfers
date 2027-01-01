"""Pune imaginile din dev/sprites/ in index.html, in blocul dintre /*SPRITES-BEGIN*/ si /*SPRITES-END*/. Rulare: python3 dev/embed_sprites.py"""
import os, base64
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
names = ['rock0', 'rock1', 'rock2', 'log0', 'log1', 'log2']
parts = []
for n in names:
    b = open(os.path.join(root, 'dev', 'sprites', n + '.png'), 'rb').read(); parts.append("%s:'%s'" % (n, base64.b64encode(b).decode()))
p = os.path.join(root, 'index.html'); s = open(p, encoding='utf-8').read()
a = s.index('/*SPRITES-BEGIN*/'); b = s.index('/*SPRITES-END*/')
s = s[:a] + '/*SPRITES-BEGIN*/\nvar SPRITE_B64 = {' + ',\n'.join(parts) + '};\n' + s[b:]
open(p, 'w', encoding='utf-8').write(s); print('pus in index.html:', len(s), 'caractere')
