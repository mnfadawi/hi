# Remove a ringtone melody: find flat, narrow tones that hold steady for >=90 ms (speech harmonics glide),
# Usage: python3 tiktok/dering.py in.wav out.wav <start_s> <end_s> <prominence_dB> <min_frames> <cut_dB>   (e.g. 13.8 26.5 9 9 30)
# above 1.2 kHz, in the time range where the phone rang, and turn those STFT bins down.
import sys, numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter, binary_dilation
src, dst, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
x, sr = sf.read(src, always_2d=True)
n, hop = 4096, 512
win = np.hanning(n)
def stft(y):
    pad = np.pad(y, (n, n))
    fr = np.lib.stride_tricks.sliding_window_view(pad, n)[::hop] * win
    return np.fft.rfft(fr, axis=1)
def istft(Z, length):
    fr = np.fft.irfft(Z, axis=1) * win
    out = np.zeros(length + 2 * n); wsum = np.zeros_like(out)
    for i, f in enumerate(fr):
        out[i*hop:i*hop+n] += f; wsum[i*hop:i*hop+n] += win**2
    return (out / np.maximum(wsum, 1e-8))[n:n+length]
mono = x.mean(1)
Z = stft(mono); M = np.abs(Z); L = 20*np.log10(M + 1e-9)
f = np.fft.rfftfreq(n, 1/sr); t = (np.arange(len(Z))*hop - n)/sr
# prominence: bin vs local median-ish (mean of +-12 bins)
loc = uniform_filter(L, size=(1, 25))
peak = (L - loc > float(sys.argv[5])) & (L == maximum_filter1d(L, 3, axis=1))
peak &= (f[None, :] > 1000) & (f[None, :] < 10000)
peak &= ((t > t0) & (t < t1))[:, None]
# steady: same bin (+-1) is a peak for >= 9 consecutive frames (~96 ms)
P = maximum_filter1d(peak.astype(np.uint8), 3, axis=1).astype(bool)
run = np.zeros_like(P, dtype=int); keep = np.zeros_like(P)
for i in range(len(P)):
    run[i] = (run[i-1] + 1) * P[i] if i else P[i]
need = int(sys.argv[6])
mask = np.zeros_like(P)
for i in range(len(P)):
    hit = run[i] >= need
    if hit.any():
        mask[max(0, i-need+1):i+1] |= hit[None, :]
mask &= P
mask = binary_dilation(mask, structure=np.ones((3, 5)))   # cover note edges and the bins either side
gain = np.where(mask, 10**(-float(sys.argv[7])/20), 1.0)
gain = uniform_filter(gain, size=(3, 3))                     # soften so there are no artefacts
print("masked cells:", int(mask.sum()), "frames with masking:", int(mask.any(1).sum()))
y = np.stack([istft(stft(x[:, c]) * gain, len(x)) for c in range(x.shape[1])], 1)
sf.write(dst, y, sr)
