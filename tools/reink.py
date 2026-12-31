"""The look Max chose on 24 December ("B"): the same painting, its lines drawn again as firm dark ink, its shading calmed into clean washes. Nothing is repainted, shape and size stay.
python tools/reink.py in.png out.png [px=4]      px = picture dots per unit of the world (thicker lines for larger pictures). From Python: reink(image, px=4, line=.72, calm=.8)
Always start from the picture before re-inking: doing it twice makes the lines too heavy."""
import sys, numpy as np, cv2
from PIL import Image
INK = np.array([30, 20, 36], 'float32')
def reink(im, px=4.0, line=.72, calm=.8, solid=1.0):
    a = np.asarray(im.convert('RGBA')).astype('float32'); al = a[..., 3:] / 255; rgb = a[..., :3] * al + 246 * (1 - al); u = rgb.clip(0, 255).astype('uint8'); z = max(.6, px / 4); f = .72 * z
    # washes: joined areas of tone with soft borders, as a brush leaves them
    w = u.copy()
    for _ in range(3): w = cv2.bilateralFilter(w, 9, 26 * calm, 7 * z)
    w = cv2.pyrMeanShiftFiltering(w, 7, 13 * calm); w = .7 * cv2.GaussianBlur(w, (0, 0), .7).astype('float32') + .3 * u
    # lines: wherever the drawing is darker than what lies around it
    g = cv2.cvtColor(u, cv2.COLOR_RGB2GRAY).astype('float32') / 255; d = cv2.GaussianBlur(g, (0, 0), f) - .99 * cv2.GaussianBlur(g, (0, 0), f * 2.2); L = np.clip((np.where(d > -.004, 1, 1 + np.tanh((d + .004) * 32)) - .25) / .6, 0, 1)
    # loose specks are grain, not strokes
    b = (L < .8).astype('uint8'); n, lab, st, _ = cv2.connectedComponentsWithStats(b, connectivity=8); ln = np.maximum(st[:, 2], st[:, 3]); small = np.isin(lab, np.where((st[:, 4] < 34 * z * z) | (ln < 9 * z))[0]) & (b > 0); L[cv2.dilate(small.astype('uint8'), np.ones((3, 3), 'uint8')) > 0] = 1; L = cv2.GaussianBlur(L, (0, 0), .5 * z)[..., None]
    m = w.mean(-1, keepdims=True); w = m + (w - m) * 1.1; out = w * (1 - line * (1 - L)) + INK * line * (1 - L)
    k = np.clip((.24 - cv2.GaussianBlur(g, (0, 0), 1.2 * z)) / .12, 0, 1)[..., None] * solid; out = out * (1 - k) + INK * k   # black shapes are filled solid
    red = np.clip((rgb[..., :1] - rgb[..., 1:].max(-1, keepdims=True) - 40) / 50, 0, 1); out = out * (1 - red * .35) + rgb * red * .35   # his reds stay his reds
    return Image.fromarray(np.concatenate([out, a[..., 3:]], -1).clip(0, 255).astype('uint8'))
if __name__ == '__main__':
    o = dict(q.split('=') for q in sys.argv[3:]); reink(Image.open(sys.argv[1]), **{k: float(v) for k, v in o.items()}).save(sys.argv[2], **({'quality': 92, 'method': 6} if sys.argv[2].endswith('webp') else {}))
