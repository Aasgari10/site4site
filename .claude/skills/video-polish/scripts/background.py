# Replace the background of the intro video. Matting by Robust Video Matting (recurrent, so it runs over
# the frames in order); background A = the room itself, blurred like a portrait lens; B = a studio wall
# with soft neon light and bokeh in site4site's colours. Usage: bg.py A|B [max_frames] [out]
import sys, subprocess, numpy as np, cv2, onnxruntime as ort
D = './'
MODE = sys.argv[1]; MAXF = int(sys.argv[2]) if len(sys.argv) > 2 else 10**9; OUT = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 1920, 1080
CROP = (200, 40, 1700, 956)   # the same framing as the final version
sess = ort.InferenceSession(D + 'rvm.onnx', providers=['CPUExecutionProvider'])
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
ds = np.array([0.25], np.float32)
rng = np.random.default_rng(1)

def studio():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    img = np.zeros((H, W, 3), np.float32)
    top, bot = np.array([42, 30, 70]), np.array([18, 14, 34])          # BGR: deep purple to near black
    t = (y / H)[..., None]; img[:] = top * (1 - t) + bot * t
    def glow(cx, cy, r, col, a):
        d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2); img[:] += (np.exp(-(d / r) ** 2)[..., None] * np.array(col) * a)
    glow(W * .42, H * .38, 520, (120, 90, 170), .55)                     # soft light behind the head
    for xx, col in ((W * .78, (200, 120, 255)), (W * .86, (230, 210, 90)), (W * .08, (230, 210, 90))):   # neon strips
        strip = np.exp(-((x - xx) / 9) ** 2) * ((y > H * .08) & (y < H * .82)); halo = np.exp(-((x - xx) / 140) ** 2) * .35 * ((y > H * .02) & (y < H * .9))
        img[:] += ((strip + halo)[..., None] * np.array(col)) * .9
    for _ in range(26):                                                  # bokeh
        cx, cy, r = rng.uniform(0, W), rng.uniform(0, H * .55), rng.uniform(18, 60)
        col = [(255, 140, 240), (240, 220, 100), (180, 160, 255), (140, 200, 255)][rng.integers(4)]
        d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2); img[:] += (np.clip(1 - d / r, 0, 1) ** .6)[..., None] * np.array(col) * rng.uniform(.08, .22)
    img = cv2.GaussianBlur(img, (0, 0), 6)
    vign = 1 - .45 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)[..., None]
    return np.clip(img * vign, 0, 255)

BG_B = studio() if MODE == 'B' else None

def grade(img):
    lut = np.interp(np.arange(256), [0, 64, 128, 192, 255], [0, 84, 153, 209, 255]).astype(np.uint8)
    out = cv2.LUT(img, lut).astype(np.float32)
    out[..., 2] *= 1.03; out[..., 0] *= .97
    return np.clip(out, 0, 255)

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', D + 'intro.mp4', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
enc = None
if OUT:
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                            '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', D + OUT + '.video.mp4'], stdin=subprocess.PIPE)
n = 0
while n < MAXF:
    raw = dec.stdout.read(1920 * 1080 * 3)
    if len(raw) < 1920 * 1080 * 3: break
    fr = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3)
    x0, y0, cw, ch = CROP; fr = cv2.resize(fr[y0:y0 + ch, x0:x0 + cw], (W, H), interpolation=cv2.INTER_CUBIC)
    src = (fr[..., ::-1].astype(np.float32) / 255).transpose(2, 0, 1)[None]
    fgr, pha, *rec = sess.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': ds})
    a = pha[0, 0][..., None]
    person = grade(fr)
    if MODE == 'A':
        bgm = (1 - a)
        num = cv2.GaussianBlur(person * bgm, (0, 0), 18); den = cv2.GaussianBlur(bgm, (0, 0), 18)[..., None] + 1e-4
        bg = num / den
        bg = np.clip(bg * 1.02 + 4, 0, 255)
    else:
        bg = BG_B.copy()
        # a little of the studio's colour on the person, and a soft light wrap at the edges
        edge = cv2.GaussianBlur(a, (0, 0), 6)[..., None] if a.ndim == 2 else cv2.GaussianBlur(a[..., 0], (0, 0), 6)[..., None]
        wrap = np.clip(edge - a, 0, 1)
        person = person * .94 + cv2.GaussianBlur(bg, (0, 0), 40) * .06
        person = person + wrap * cv2.GaussianBlur(bg, (0, 0), 12) * .5
    out = person * a + bg * (1 - a)
    out = out + rng.normal(0, 2.0, out.shape)              # the same fine grain all over, so the parts match
    out = np.clip(out, 0, 255).astype(np.uint8)
    if enc: enc.stdin.write(out.tobytes())
    n += 1
    if n in (60,): cv2.imwrite(D + f'sample_{MODE}.jpg', out)
if enc: enc.stdin.close(); enc.wait()
print(MODE, 'frames', n)
