"""The Lycoris Angel's painting cut into the pieces js/angeldoll.js moves: gown (arm taken off, cloth continued behind it), arm with its hanging sleeve, halo, closed eyelid.
python tools/angeldollparts.py   (reads art/char/cast/angel@bare.webp, writes art/char/angel/doll-*.webp, all in the painting's own pixels)"""
import os, numpy as np, cv2
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); A = np.asarray(Image.open('art/char/cast/angel@bare.webp').convert('RGBA')).astype('float32'); H, W = A.shape[:2]
SS = 4
def poly(pts, soft=.8):
    m = np.zeros((H * SS, W * SS), 'uint8'); cv2.fillPoly(m, [np.round(np.array(pts) * SS).astype('int32')], 255); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype('float32') / 255; return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
# the arm: shoulder, folds at the elbow, forearm, hand, and the lace edge of the wide sleeve back up to the shoulder
ARM = [(684, 268), (700, 259), (722, 258), (744, 264), (758, 276), (768, 292), (770, 312), (764, 336), (758, 352), (770, 368), (786, 384), (799, 405), (812, 421), (821, 436), (834, 440), (836, 470), (848, 486), (850, 502), (842, 519), (830, 522), (822, 508), (817, 486), (809, 468), (804, 459), (790, 473), (778, 482), (768, 494), (764, 512), (752, 528), (742, 546), (728, 566), (712, 582), (702, 596), (688, 610), (676, 620), (664, 632), (646, 642), (632, 650), (618, 664), (612, 667), (600, 650), (594, 630), (588, 612), (581, 598), (580, 560), (586, 530), (600, 480), (618, 440), (648, 390), (656, 350), (658, 316), (668, 290)]
arm = poly(ARM, .5); a = A.copy(); a[..., 3] *= arm
Image.fromarray(a.clip(0, 255).astype('uint8')).save('art/char/angel/doll-arm.webp', quality=94)
# halo
hal = A.copy(); hal[92:, :, 3] = 0; Image.fromarray(hal.astype('uint8')).save('art/char/angel/doll-halo.webp', quality=94)
# the gown behind the arm: its folds all run from the waist to the hem, so each hidden spot takes the cloth further out along its own fold
B = A.copy(); B[:92, :, 3] = 0; hole = cv2.dilate((poly(ARM, 0) > .02).astype('uint8'), np.ones((5, 5), 'uint8')) > 0; ap = np.array([742., 150.]); yy, xx = np.nonzero(hole); src = A[..., :3]; ok = (~cv2.dilate(hole.astype('uint8'), np.ones((9, 9), 'uint8')).astype(bool)) & (A[..., 3] > 250)
# one stretch per direction (not per spot) keeps the folds unbroken: find how far out the sleeve's edge lies along each ray, then mirror-free push past it
ang = np.arctan2(xx - ap[0], yy - ap[1]); r = np.hypot(xx - ap[0], yy - ap[1]); bins = np.linspace(-1.2, 1.2, 721); edge = np.zeros(721)
for i, t in enumerate(bins):
    for q in range(700, 60, -2):
        X, Y = int(ap[0] + np.sin(t) * q), int(ap[1] + np.cos(t) * q)
        if 0 <= X < W and 0 <= Y < H and hole[Y, X]: edge[i] = q; break
edge = cv2.GaussianBlur(edge.reshape(1, -1).astype('float32'), (0, 0), 5).ravel(); e = np.interp(ang, bins, edge); t = np.clip(r / np.maximum(e, 1), 0, 1); q = e + 14 + (e - r) * np.minimum(.95, np.maximum(0, (905 - ap[1]) / np.maximum(np.cos(ang), .3) - e - 60) / np.maximum(e - 95, 1)) # hidden stretch laid over the visible stretch below it
qx, qy = (ap[0] + np.sin(ang) * q).astype('float32'), (ap[1] + np.cos(ang) * q).astype('float32'); mx, my = np.meshgrid(np.arange(W, dtype='float32'), np.arange(H, dtype='float32')); mx[yy, xx] = qx; my[yy, xx] = qy; fill = cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
# shade it towards the arm's old place: under a sleeve it is a little darker and more violet
sh = np.ones((H, W, 3), 'float32'); d = cv2.distanceTransform(hole.astype('uint8'), cv2.DIST_L2, 5); k = np.clip(d / 40, 0, 1)[..., None] * .07; fill = fill * (1 - k * np.array([1, 1.1, .55]))
m = cv2.GaussianBlur(hole.astype('float32'), (0, 0), 2.2)[..., None]; m = np.where(hole[..., None], np.maximum(m, .0), m); m = np.clip(m * 1.6, 0, 1); B[..., :3] = B[..., :3] * (1 - m) + fill * m
# front of the gown where the forearm and hand were: chest, waist, then straight down to where the gown shows again
FR = np.array([(757, 262), (767, 280), (771, 300), (769, 322), (764, 342), (764, 360), (770, 380), (779, 402), (790, 430), (801, 460), (812, 490), (822, 520), (831, 546)], 'float32'); fy = np.interp(np.arange(H), FR[:, 1], FR[:, 0]); keepR = np.zeros((H, W), 'float32'); X = np.arange(W)[None, :]
band = np.zeros(H); band[262:546] = 1; cut = np.clip(X - fy[:, None] + .5, 0, 1) * band[:, None]; armz = cv2.dilate((poly([(757, 336), (790, 336), (816, 396), (826, 432), (842, 440), (846, 480), (858, 500), (846, 524), (832, 548), (770, 548), (757, 400)], 0) > .1).astype('uint8'), np.ones((3, 3), 'uint8')); B[..., 3] *= 1 - cut * armz
ln = np.zeros((H * SS, W * SS), 'uint8'); cv2.polylines(ln, [np.round(FR * SS).astype('int32')], False, 255, 7, cv2.LINE_AA); ln = cv2.resize(ln, (W, H), interpolation=cv2.INTER_AREA).astype('float32') / 255 * (B[..., 3] > 0); B[..., :3] = B[..., :3] * (1 - ln[..., None] * .85) + np.array([52, 40, 66]) * ln[..., None] * .85
Image.fromarray(B.clip(0, 255).astype('uint8')).save('art/char/angel/doll-gown.webp', quality=94)
# last touch by the painter: E:/ArtTools/devil-frames/angel/gown-in.png goes through tools/paint.py, its answer gown-out.png replaces only the cloth behind the arm
R = 'E:/ArtTools/devil-frames/angel/'; os.makedirs(R, exist_ok=True); box = (430, 180, 942, 948); g = Image.new('RGB', (W, H), (236, 234, 238)); G = Image.fromarray(B.clip(0, 255).astype('uint8')); g.paste(G, (0, 0), G); g.crop(box).resize((1024, 1536), Image.LANCZOS).save(R + 'gown-in.png')
if os.path.exists(R + 'gown-out.png'):
    o = np.zeros_like(B[..., :3]); o[box[1]:box[3], box[0]:box[2]] = np.asarray(Image.open(R + 'gown-out.png').convert('RGB').resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS)); m = cv2.GaussianBlur(cv2.dilate(hole.astype('uint8'), np.ones((11, 11), 'uint8')).astype('float32'), (0, 0), 4) * (1 - ln * .8); m[:258] *= np.linspace(0, 1, 258)[:, None] ** 12; m = m[..., None]; q = hole & (B[..., 3] > 250); o += (B[..., :3][q].mean(0) - o[q].mean(0)) * .7
    # specks along one fold: covered with the clean cloth a hand's width to the right
    sp = poly([(650, 262), (722, 262), (716, 306), (694, 350), (684, 392), (662, 440), (638, 490), (612, 545), (584, 545), (592, 500), (612, 440), (630, 390), (640, 330)], 5)[..., None]; o = o * (1 - sp) + np.roll(o, -58, 1) * sp
    B[..., :3] = B[..., :3] * (1 - m) + o * m; Image.fromarray(B.clip(0, 255).astype('uint8')).save('art/char/angel/doll-gown.webp', quality=94)
# closed eye: skin over the open one, one lash line curving down
L = np.zeros((H * SS, W * SS, 4), 'float32'); sk = A[186, 722, :3]; e = np.zeros((H * SS, W * SS), 'uint8'); cv2.ellipse(e, (int(728 * SS), int(167 * SS)), (int(13 * SS), int(8 * SS)), 8, 0, 360, 255, -1); L[..., :3] = sk; L[..., 3] = cv2.GaussianBlur(e, (0, 0), 2 * SS)
p = np.array([[711 + 32 * u, 164 + 7.5 * np.sin(u * 3.0) + 6 * u] for u in np.linspace(0, 1, 24)]); e = np.zeros((H * SS, W * SS), 'uint8'); cv2.polylines(e, [np.round(p * SS).astype('int32')], False, 255, 7, cv2.LINE_AA)
for u, l in ((.15, 5), (.3, 5), (.45, 4)): i = int(u * 23); cv2.line(e, tuple(np.round(p[i] * SS).astype(int)), tuple(np.round((p[i] + [-l * .5, l]) * SS).astype(int)), 255, 4, cv2.LINE_AA)
z = e.astype('float32')[..., None] / 255; L[..., :3] = L[..., :3] * (1 - z) + np.array([112, 40, 74]) * z; L[..., 3] = np.maximum(L[..., 3], e); L = cv2.resize(L, (W, H), interpolation=cv2.INTER_AREA); Image.fromarray(L[140:200, 700:760].clip(0, 255).astype('uint8')).save('art/char/angel/doll-lid.webp', quality=95)
# where each picture has paint (the game may not read pixels itself), and only the filled box of the arm and halo
import json
def grid(n, nx, ny, crop):
    im = Image.open('art/char/angel/doll-%s.webp' % n).convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox() if crop else (0, 0, W, H); b = (max(0, b[0] - 3), max(0, b[1] - 3), min(W, b[2] + 3), min(H, b[3] + 3)) if crop else b
    im = im.crop(b); im.save('art/char/angel/doll-%s.webp' % n, quality=94); al = np.asarray(im)[..., 3]; h, w = al.shape; return {'x': b[0], 'y': b[1], 'w': w, 'h': h, 'nx': nx, 'ny': ny, 'has': [''.join('1' if al[int(j * h / ny):int(np.ceil((j + 1) * h / ny)), int(i * w / nx):int(np.ceil((i + 1) * w / nx))].max() > 8 else '0' for i in range(nx)) for j in range(ny)]}
open('art/char/angel/doll.js', 'w').write('window.ANGELDOLL = ' + json.dumps({'gown': grid('gown', 26, 22, 0), 'arm': grid('arm', 11, 15, 1), 'halo': grid('halo', 1, 1, 1)}) + ';\n')
