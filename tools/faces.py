# The small faces beside the radio text, cut from the big pictures in public/story: two frames side by side, mouth closed and mouth open.
from PIL import Image
import numpy as np
D = 'public/story/'
def face(src, out, box, jaw, mouth, drop, ink):
    a = np.asarray(Image.open(D + src).convert('RGB')).copy(); x0, y0, x1, y1 = jaw; b = a.copy()
    for x in range(x0, x1):
        k = (x - (x0 + x1 - 1) / 2) / ((x1 - x0) / 2); d = int(round(drop * (1 - k * k) ** .5)); m = int(round(np.interp(x, [p[0] for p in mouth], [p[1] for p in mouth])))
        if d < 1: continue
        b[m + d:y1, x] = a[m:y1 - d, x]; b[m:m + d, x] = ink
    s = Image.new('RGB', (2 * (box[2] - box[0]), box[3] - box[1])); s.paste(Image.fromarray(a).crop(box), (0, 0)); s.paste(Image.fromarray(b).crop(box), (box[2] - box[0], 0))
    s.quantize(128, method=Image.Quantize.MAXCOVERAGE, dither=0).save(D + out, optimize=True)
face('viper.png', 'face-v.png', (112, 60, 280, 228), (166, 170, 212, 236), [(166, 195), (190, 192), (210, 188)], 6, (58, 18, 20))
face('skywatch.png', 'face-s.png', (158, 72, 316, 230), (197, 180, 233, 228), [(197, 197), (212, 200), (232, 196)], 5, (70, 22, 26))
