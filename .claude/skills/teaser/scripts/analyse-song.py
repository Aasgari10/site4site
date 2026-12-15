# The original song on a half-beat grid: lead note, bass note and drum hits for every half beat, saved for
# the cover to play from. Thresholds are relative to each band's own loud hits.
import librosa, numpy as np, json
from scipy.signal import butter, sosfilt
SR = 22050
y, _ = librosa.load('$WORK/teaser/music33.wav', sr=SR)
Hm, Pc = librosa.effects.hpss(y, margin=2.0)
BT = [0.42,0.81,1.18,1.56,1.93,2.3,2.67,3.04,3.41,3.78,4.16,4.53,4.9,5.27,5.64,6.01,6.36,6.73,7.11,7.48,7.85,8.22,8.59,8.96,9.33,9.71,10.08,10.45,10.82,11.19,11.56,11.94,12.31,12.65,13.03,13.4,13.79,14.16,14.54,14.88,15.26,15.63,16.0,16.37,16.74,17.11,17.48,17.86,18.23,18.6,18.97,19.34,19.71,20.09,20.46,20.83,21.2,21.55,21.92,22.29,22.69,23.03,23.41,23.78,24.15,24.52,24.89,25.26,25.63,26.01,26.35,26.73,27.12,27.49,27.84,28.21,28.58,28.96,29.33,29.7,30.07,30.44,30.81,31.18,31.55]
grid = []
for k in range(len(BT) - 1): grid += [BT[k], (BT[k] + BT[k + 1]) / 2]
grid += [BT[-1], BT[-1] + .186]
while grid[-1] + .186 < 33.3: grid.append(round(grid[-1] + .186, 3))
hop = 128
C = np.abs(librosa.cqt(Hm, sr=SR, hop_length=hop, fmin=librosa.note_to_hz('C1'), n_bins=84))
t = librosa.frames_to_time(np.arange(C.shape[1]), sr=SR, hop_length=hop)
def band(lo, hi):
    s = sosfilt(butter(4, [lo, hi], 'band', fs=SR, output='sos'), Pc)
    return librosa.onset.onset_strength(y=s, sr=SR, hop_length=hop)
kick, snare, hat = band(35, 120), band(1500, 4500), band(7000, 10500)
bass_on = librosa.onset.onset_strength(y=sosfilt(butter(4, 160, 'low', fs=SR, output='sos'), Hm), sr=SR, hop_length=hop)
def peak(x, a): sel = (t >= a - .03) & (t < a + .07); return float(x[sel].max()) if sel.any() else 0.0
ref = {n: np.percentile([peak(x, a) for a in grid], 90) for n, x in (('k', kick), ('s', snare), ('h', hat), ('b', bass_on))}
mel_ref = np.percentile(C[36:72].max(0), 90); bas_ref = np.percentile(C[:24].max(0), 90)
out = []
for i, a in enumerate(grid):
    b = grid[i + 1] if i + 1 < len(grid) else a + .186
    sel = (t >= a) & (t < b)
    spec = C[:, sel].mean(1)
    mi = int(np.argmax(spec[36:72])) + 36; mv = spec[mi] / mel_ref
    bi = int(np.argmax(spec[:24])); bv = spec[bi] / bas_ref
    out.append({'t': round(a, 3), 'mel': mi + 24 if mv > .25 else None, 'melv': round(float(mv), 2),
                'bass': bi + 24 if bv > .2 else None, 'bassv': round(float(bv), 2),
                'bon': round(peak(bass_on, a) / ref['b'], 2),
                'k': round(peak(kick, a) / ref['k'], 2), 's': round(peak(snare, a) / ref['s'], 2), 'h': round(peak(hat, a) / ref['h'], 2)})
json.dump(out, open('$WORK/music/grid.json', 'w'))
names = 'C C# D D# E F F# G G# A A# B'.split(); nm = lambda m: '-' if m is None else f'{names[m % 12]}{m // 12 - 1}'
for g in out:
    if 22.2 <= g['t'] <= 28.0:
        print(f"{g['t']:6.2f} mel {nm(g['mel']):4s} bass {nm(g['bass']):4s} bon {g['bon']:.2f}  kick {g['k']:.2f} snare {g['s']:.2f} hat {g['h']:.2f}")
