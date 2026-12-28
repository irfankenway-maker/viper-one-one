# The belly tank's own place on the paint sheet: the wing tank's patch again, a little flatter, with 300 GAL instead of 370 GAL.
# Run once after paint_f16.py and bake.py: python3 tools/tank300.py
from PIL import Image, ImageDraw, ImageFont, ImageOps
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tex'); FROM = (.299, .8, .495, .996); TO = (.75, .8, .946, .925)
for name, q in (('f16_c', 86), ('f16_c_s', 88), ('f16_n', 86), ('f16_n_s', 88), ('f16_ao', 88)):
    f = os.path.join(D, name + '.webp'); im = Image.open(f).convert('RGB'); W = im.size[0]; box = [round(v * W) for v in FROM]; p = im.crop(box)
    if name.startswith('f16_c'):
        k = W / 2048; T = Image.new('L', (400, 100), 0); d = ImageDraw.Draw(T); font = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBold.ttf', 88); d.text((8, 4), '300 GAL', 255, font); T = T.crop(T.getbbox())
        for y, up in ((1754, True), (1909, False)):   # the two sides of the tank; one is stored upside down
            x0, y0, w, h = round(741 * k) - box[0], round(y * k) - box[1], round(24 * k), round(17 * k); m = round(3 * k); clean = p.crop((x0 + w + m, y0 - m, x0 + 2 * w + 3 * m, y0 + h + m)); p.paste(clean, (x0 - m, y0 - m)); t = (ImageOps.flip(T) if up else ImageOps.mirror(T)).resize((w, h), Image.LANCZOS); p.paste((46, 50, 54), (x0, y0), t.point(lambda v: int(v * .8)))
    to = [round(v * W) for v in TO]; im.paste(p.resize((to[2] - to[0], to[3] - to[1]), Image.LANCZOS), (to[0], to[1])); im.save(f, quality=q, method=6); print(name, os.path.getsize(f) // 1024, 'KB')
