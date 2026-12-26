"""Turns a finished painting into a fighter's title picture and face button.
  python3 tools/art/fit.py picture.png talus --face 560,0,540 [--box x,y,w,h]
The painting is either already cut out (transparent) or stands on ONE flat colour that is nowhere on the fighter; green suits all three.
--box: which part of the painting to use (default: the fighter, resting on the bottom and right edges). --face: x, y and side of the
square for the button, measured on the finished 1264 x 1664 picture. Run tools/stamp.mjs afterwards. Needs Pillow, numpy and opencv."""
import argparse, os
import cv2, numpy as np
from PIL import Image, ImageOps

W, H = 1264, 1664
GROUND = {'talus': '#ff7a00', 'nightveil': '#8d6bff', 'oathless': '#d8202c'}
FACE = {'talus': '560,0,540', 'nightveil': '395,480,600', 'oathless': '330,250,620'}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')

def cut(im):
    a = np.array(im)
    if (a[..., 3] < 20).mean() > .02: return im
    edge = np.concatenate([a[0, :, :3], a[:, 0, :3], a[:, -1, :3]]); key = np.median(edge, axis=0)
    if (np.abs(edge - key).max(1) < 40).mean() < .5: raise SystemExit('The background is not one flat colour. Cut the fighter out first.')
    lab = lambda x: cv2.cvtColor(np.uint8(x), cv2.COLOR_RGB2LAB).astype(np.float32)
    far = np.linalg.norm(lab(a[..., :3]) - lab(key.reshape(1, 1, 3)), axis=2); alpha = np.clip((far - 22) / 38, 0, 1)
    rgb = a[..., :3].astype(np.float32); s = alpha[..., None]; rgb = np.where(s > .02, (rgb - key * (1 - s)) / np.maximum(s, .02), 0)   # take the background's colour back out of the soft edge
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA')

p = argparse.ArgumentParser(); p.add_argument('picture'); p.add_argument('who', choices=GROUND); p.add_argument('--box'); p.add_argument('--face'); p.add_argument('--out', default=OUT); o = p.parse_args()
im = cut(ImageOps.exif_transpose(Image.open(o.picture)).convert('RGBA'))
if o.box: x, y, w, h = map(int, o.box.split(',')); im = im.crop((x, y, x + w, y + h))
else: im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
k = min(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
if k > 1.15: print(f'Warning: enlarged {k:.2f} times, so it will look soft. Ask for a bigger picture.')
page = Image.new('RGBA', (W, H)); page.paste(im, (W - im.width, H - im.height)); page.save(os.path.join(o.out, f'{o.who}-poster.webp'), quality=88, method=6)
x, y, s = map(int, (o.face or FACE[o.who]).split(',')); b = Image.new('RGBA', (200, 200), GROUND[o.who]); b.alpha_composite(page.crop((x, y, x + s, y + s)).resize((200, 200), Image.LANCZOS)); b.convert('RGB').save(os.path.join(o.out, f'{o.who}-face.webp'), quality=88)
print('poster', page.size, 'picture used', im.size)
