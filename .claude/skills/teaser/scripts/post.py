# Shock effects on the rendered frames, on exact beat frames: shake, glitch, whip pan, negative, flicker,
# a short jump scare and blackouts. Reads frames/, writes framesp/.
import os, random
from PIL import Image, ImageChops, ImageFilter, ImageOps, ImageEnhance
D = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = f'{D}/frames', f'{D}/framesp'
os.makedirs(OUT, exist_ok=True)
N = len(os.listdir(SRC)); W, H = 1080, 1920
F = lambda t: round(t * 30)
load = lambda i: Image.open(f'{SRC}/{i:04d}.png').convert('RGB')
rnd = random.Random(7)

def shake(im, amp):
    dx, dy = rnd.randint(-amp, amp), rnd.randint(-amp, amp)
    bg = Image.new('RGB', (W, H), (9, 9, 12)); bg.paste(im.resize((int(W * 1.04), int(H * 1.04))), (dx - int(W * .02), dy - int(H * .02))); return bg

def rgb_split(im, d):
    r, g, b = im.split()
    r = ImageChops.offset(r, d, 0); b = ImageChops.offset(b, -d, 0)
    return Image.merge('RGB', (r, g, b))

def glitch(im, strength):
    im = rgb_split(im, int(18 * strength)); out = im.copy()
    for _ in range(int(14 * strength) + 3):
        y = rnd.randint(0, H - 40); h = rnd.randint(8, 90); dx = rnd.randint(-int(120 * strength), int(120 * strength))
        band = im.crop((0, y, W, y + h)); out.paste(ImageChops.offset(band, dx, 0), (0, y))
    if strength > .6:
        out = Image.blend(out, Image.new('RGB', (W, H), (255, 30, 50)), .12)
    return out

def whip(im, k, direction):  # k 0..1 how far, motion blur along x
    off = int(direction * k * W * .9)
    moved = ImageChops.offset(im, off, 0)
    blur = moved.filter(ImageFilter.BoxBlur(int(6 + 40 * k)))
    return blur

fx = {}
def add(i, fn): fx.setdefault(i, []).append(fn)

# the drop: two black frames, then a strong shake
for i in (F(8.96) - 2, F(8.96) - 1): add(i, lambda im: Image.new('RGB', (W, H), (0, 0, 0)))
for n in range(9): add(F(8.96) + n, (lambda a: lambda im: shake(im, a))(int(26 * (1 - n / 9)) + 2))
# shakes on strong hits
for t in (11.19, 20.09):
    for n in range(6): add(F(t) + n, (lambda a: lambda im: shake(im, a))(int(18 * (1 - n / 6)) + 2))
# glitch on the phrase change, a light one on 15.63
for n, s in enumerate((.6, 1, .9, .7, .4, .2)): add(F(13.40) - 2 + n, (lambda s: lambda im: glitch(im, s))(s))
for n, s in enumerate((.5, .3, .15)): add(F(15.63) + n, (lambda s: lambda im: rgb_split(im, int(30 * s)))(s))
# whip pan into the shot at 17.86: out to the left, in from the right
c = F(17.86)
for n in range(4): add(c - 4 + n, (lambda k: lambda im: whip(im, k, -1))((n + 1) / 4))
for n in range(4): add(c + n, (lambda k: lambda im: whip(im, k, 1))(1 - n / 4))
# negative flash
for i in (F(24.52), F(24.52) + 2): add(i, lambda im: ImageOps.invert(im))
# flicker before the quiet part, a jump scare, then black
scare = Image.open(f'{D}/new/blog1.png').convert('RGB')
sw, sh = scare.size; face = scare.crop((int(sw * .22), int(sh * .30), int(sw * .66), int(sh * .60))).resize((W, int(W * (sh * .42) / (sw * .40))))
face = ImageEnhance.Contrast(ImageEnhance.Brightness(face).enhance(.8)).enhance(1.6)
scare_frame = Image.new('RGB', (W, H), (0, 0, 0)); scare_frame.paste(face, (0, (H - face.size[1]) // 2)); scare_frame = Image.blend(scare_frame, Image.new('RGB', (W, H), (120, 0, 10)), .25)
pattern = [1, .15, 1, 1, .05, .7, 1, 0, 0, 1, .9, .2, 1]
for n, v in enumerate(pattern): add(F(26.73) + n, (lambda v: lambda im: ImageEnhance.Brightness(im).enhance(v))(v))
for i in (F(27.12), F(27.12) + 1): add(i, lambda im: scare_frame)
for n in range(3): add(F(27.12) + 2 + n, (lambda v: lambda im: ImageEnhance.Brightness(glitch(im, .5)).enhance(v))(.6 - n * .2))
for i in range(F(27.12) + 5, F(27.49)): add(i, lambda im: Image.new('RGB', (W, H), (0, 0, 0)))
# last hit: glitch on the end card
for n, s in enumerate((1, .8, .5, .3, .15)): add(F(31.55) + n, (lambda s: lambda im: glitch(im, s))(s))

for i in range(N):
    dst = f'{OUT}/{i:04d}.png'
    if i in fx:
        im = load(i)
        for fn in fx[i]: im = fn(im)
        im.save(dst)
    else:
        if os.path.exists(dst): os.remove(dst)
        os.symlink(f'{SRC}/{i:04d}.png', dst)
print('frames', N, 'with effects', len(fx))
