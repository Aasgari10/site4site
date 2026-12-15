# The opening up to the trailer build-up (0 to 6.36 s): the scared face, the laptop with the site scrolling on it,
# his reaction, the laptop again; no text, no zoom. The film sits in the same band as the build-up that follows.
import os, numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw

D = os.path.dirname(os.path.abspath(__file__))
OUT = f'{D}/fr2'; os.makedirs(OUT, exist_ok=True)
W, H = 1080, 1920
F = lambda t: round(t * 30)
END = F(6.73)                                   # 202: the build-up starts here in v9
BH = 450; BY = 948 - BH // 2                    # the full film frame, centred where the build-up band is
CROP_W = 1918; CROP_H = CROP_W * BH / W         # the whole picture, as in the film
QUAD = [(452, 140), (1691, 140), (1672, 912), (378, 892)]
SCROLL = sorted(os.listdir(f'{D}/../teaser/dscroll'))
# shots: (first frame, last frame, kind, source start index)
SHOTS = [(0, F(1.18), 'man', 0), (F(1.18), F(3.78), 'lap', 0), (F(3.78), F(4.53), 'man', 36), (F(4.53), END, 'lap', 78)]
M0, M1 = F(1.18), END                           # the site scrolls over this whole span

def coeffs(src, dst):
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()

MASK = Image.new('L', (1918 * 2, 1078 * 2), 0); ImageDraw.Draw(MASK).polygon([(x * 2, y * 2) for x, y in QUAD], fill=255)
MASK = MASK.resize((1918, 1078), Image.LANCZOS)
GLOW = MASK.filter(ImageFilter.GaussianBlur(40))

def with_site(fr, site):
    sw, sh = site.size
    site = ImageEnhance.Brightness(site.convert('RGB')).enhance(.8)
    warped = site.transform(fr.size, Image.PERSPECTIVE, coeffs([(0, 0), (sw, 0), (sw, sh), (0, sh)], QUAD), Image.BICUBIC)
    out = Image.composite(warped.filter(ImageFilter.GaussianBlur(.6)), fr, MASK)
    lit = Image.eval(out, lambda v: min(255, v + 12))
    return Image.blend(out, Image.composite(out, lit, MASK).convert('RGB'), 0) if False else Image.composite(lit, out, GLOW.point(lambda v: v // 3))

def grade(im):
    im = ImageEnhance.Contrast(im).enhance(1.1); im = ImageEnhance.Color(im).enhance(.88)
    r, g, b = im.split(); return Image.merge('RGB', (r.point(lambda v: min(255, int(v * 1.06))), g, b.point(lambda v: int(v * .94))))

def band(fr, cx, cy):
    box = (cx - CROP_W / 2, cy - CROP_H / 2, cx + CROP_W / 2, cy + CROP_H / 2)
    return fr.resize((W, BH), Image.BICUBIC, box=box)

ease = lambda k: k * k * (3 - 2 * k)
bg = Image.new('RGB', (W, H), (0, 0, 0))
g = Image.new('L', (W, H), 0); ImageDraw.Draw(g).ellipse((W * .2, H * .35, W * .8, H * .65), fill=46); g = g.filter(ImageFilter.GaussianBlur(140))
bg = Image.composite(Image.new('RGB', (W, H), (170, 20, 32)), bg, g)
edge = Image.new('L', (W, H), 0); d = ImageDraw.Draw(edge)
for i in range(18):
    a = int(170 * (1 - i / 18)); d.line((0, BY + i, W, BY + i), fill=a); d.line((0, BY + BH - 1 - i, W, BY + BH - 1 - i), fill=a)

for f in range(END):
    s0, s1, kind, start = next(s for s in SHOTS if s[0] <= f < s[1])
    i = start + (f - s0)
    if kind == 'man':
        src = Image.open(f'{D}/sa/{i + 1:03d}.png').convert('RGB'); cx = 959
    else:
        n = 104; i = i % (2 * n - 2); i = i if i < n else 2 * n - 2 - i      # the shot is still: run back and forth if it is too short
        prog = ease(min(1, max(0, (f - M0) / (M1 - M0))))
        site = Image.open(f'{D}/../teaser/dscroll/{SCROLL[round(prog * (len(SCROLL) - 1))]}')
        src = with_site(Image.open(f'{D}/sb/{i + 1:03d}.png').convert('RGB'), site); cx = 959
    fr = bg.copy(); fr.paste(grade(band(src, cx, 540)), (0, BY)); fr = Image.composite(bg, fr, edge)
    fr.save(f'{OUT}/{f:04d}.png')
print('frames', END)
