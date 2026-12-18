# Periksa PNG templat Tokoh Hidup: python -I REMOTION/renungan/periksa-kartun.py FOLDER [JUMLAH] [UKURAN_MIN, bawaan 1400]
import sys, glob, os
from PIL import Image
d = sys.argv[1]
n = int(sys.argv[2]) if len(sys.argv) > 2 else None
min_sisi = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
fs = sorted(glob.glob(os.path.join(d, "[0-9][0-9].png")))
ok = True
if n and len(fs) != n:
    print(f"JUMLAH {len(fs)} dari {n}"); ok = False
for f in fs:
    im = Image.open(f)
    m = []
    if im.mode != "RGBA": m.append("tanpa alpha")
    else:
        a = im.getchannel("A"); W, H = im.size
        if any(a.getpixel(p) > 8 for p in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3)]): m.append("sudut tidak transparan (latar?)")
        buram = sum(1 for v in a.tobytes() if v > 8) / (W * H)
        if buram > 0.92: m.append(f"terlalu penuh {buram:.0%} (latar?)")
        if a.getbbox() and (a.getbbox()[0] <= 1 or a.getbbox()[1] <= 1 or a.getbbox()[2] >= W - 1): m.append("subjek menempel tepi atas/samping")
    if max(im.size) < min_sisi: m.append(f"kecil {im.size}")
    print(os.path.basename(f), "OK" if not m else "PERIKSA: " + "; ".join(m))
    ok = ok and not m
print("SEMUA OK" if ok else "ADA YANG PERLU DIPERIKSA")
