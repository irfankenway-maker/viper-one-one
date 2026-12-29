# The small faces beside the radio text, cut from the big pictures in public/story: two frames side by side, mouth closed and mouth open.
# who: picture, middle of the face, chin, width of the cut, the line of the lips as (x, y) from left to right, how far the jaw drops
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
WHO = {
    'v': ('viper', 193, 232, 176, [(162, 196), (182, 195), (210, 189)], 6), 's': ('skywatch', 222, 226, 160, [(200, 201), (214, 200), (232, 198)], 5),
    'h': ('hammer', 198, 231, 160, [(172, 202), (195, 201), (219, 196)], 6), 'n': ('anchor', 206, 227, 160, [(188, 199), (206, 202), (225, 200)], 5),
    'm': ('mercy', 188, 226, 160, [(166, 201), (180, 201), (203, 197)], 5), 'j': ('sentry', 218, 228, 160, [(200, 207), (214, 205), (233, 206)], 4),
    'k': ('dagger', 226, 234, 160, [(203, 207), (219, 205), (238, 200)], 5), 't': ('atlas', 162, 240, 168, [(143, 206), (158, 209), (184, 209)], 6),
    'w': ('wraith', 188, 231, 160, [(164, 204), (180, 204), (197, 204)], 4), 'r': ('regent', 200, 206, 152, [(177, 186), (191, 186), (205, 186)], 4),
    'l': ('lancet', 220, 227, 160, [(203, 204), (222, 204), (238, 198)], 5), 'g': ('talon', 186, 252, 168, [(169, 232), (186, 232), (202, 231)], 4),
    'u': ('hush', 224, 225, 160, [(202, 204), (214, 204), (226, 204)], 3), 'e': ('mantle', 192, 232, 164, [(176, 194), (190, 193), (205, 194)], 5),
    'q': ('kodiak', 184, 236, 164, [(166, 201), (182, 200), (198, 201)], 5) }
for k, (pic, cx, chin, w, lips, drop) in WHO.items():
    y = chin + 12; face(pic + '.png', f'face-{k}.png', (cx - w // 2, y - w, cx + w // 2, y), (lips[0][0], 0, lips[-1][0] + 1, chin + 5), lips, drop, (50, 12, 22))
