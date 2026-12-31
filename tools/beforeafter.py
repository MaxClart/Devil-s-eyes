"""Before/after sheet.  python tools/beforeafter.py oldfolder out.jpg name[=Label],... [columns]"""
import sys
from PIL import Image, ImageDraw, ImageFont
old, out, names = sys.argv[1], sys.argv[2], [n.split('=') for n in sys.argv[3].split(',')]; C = int(sys.argv[4]) if len(sys.argv) > 4 else len(names); W = 470; H = 2 * W + 70; R = -(-len(names) // C)
k = Image.new('RGB', (C * W, R * H), (138, 130, 150)); d = ImageDraw.Draw(k); f = ImageFont.truetype('C:/Windows/Fonts/georgia.ttf', 26); g = ImageFont.truetype('C:/Windows/Fonts/georgia.ttf', 19)
for i, n in enumerate(names):
    x, y = i % C * W, i // C * H; d.text((x + W / 2, y + 28), n[-1], fill=(255, 255, 255), font=f, anchor='mm')
    for j, (p, t) in enumerate(((old, 'before'), ('art/char/cast', 'now'))):
        im = Image.open('%s/%s.webp' % (p, n[0])).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((W - 30, W - 45)); yy = y + 56 + j * W; d.rectangle((x + 6, yy, x + W - 6, yy + W - 6), fill=(120, 112, 134) if j == 0 else (152, 146, 164)); k.paste(im, (x + (W - im.width) // 2, yy + W - 14 - im.height), im); d.text((x + 16, yy + 8), t, fill=(240, 234, 246), font=g)
k.save(out, quality=92)
