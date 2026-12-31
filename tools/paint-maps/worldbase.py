# worldbase.py : simple layouts (land, sea, hills, a calm dark middle for the kingdom) that the painter turns into the far maps of the last scene (js/worldzoom.js)
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
W,H=1344,768
def noise(seed,cells):
    r=np.random.default_rng(seed); a=np.zeros((H,W)); k=1; s=0
    for c in cells: a+=k*np.asarray(Image.fromarray(r.random((max(2,round(c*H/W))+1,c+1)).astype('float32')).resize((W,H),Image.BICUBIC)); s+=k; k*=.5
    return a/s
Y,X=np.mgrid[0:H,0:W]; dx=(X-W/2)/(W/2); dy=(Y-H/2)/(H/2)
def make(name,seed,mode):
    n=noise(seed,(5,11,23,50)); r=np.hypot(dx*(1.0),dy*.95)
    if mode=='region': f=n+.42-.5*np.clip(r-.35,0,1)          # one great land that runs off on all sides
    else: f=n-.02+.30*np.exp(-(r/.23)**2)-.28*np.exp(-((r-.42)/.12)**2)+.16*np.clip(r-.5,0,1)   # our land small in the middle, a black sea, far bigger lands around
    land=f>.5; lum=np.where(land,92,16).astype('float32'); im=Image.fromarray(lum.astype('uint8')).convert('RGB')
    edge=Image.fromarray((land*255).astype('uint8')).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3)); im.paste((226,220,224),(0,0),edge); d=ImageDraw.Draw(im); g=np.random.default_rng(seed+1); m=noise(seed+7,(9,18))
    for _ in range(2600):
        x,y=int(g.integers(20,W-20)),int(g.integers(24,H-8)); rr=np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2)*(.62 if mode=='region' else .95))
        if not land[y,x] or m[y,x]<.55 or rr<(.36 if mode=='region' else .1): continue
        h=int(g.integers(9,26) if mode=='region' else g.integers(5,13)); d.polygon([(x-h,y),(x,y-h),(x+h,y)],fill=(40,34,42),outline=(214,206,212)); d.polygon([(x,y-h),(x+h,y),(x+h//5,y)],fill=(14,10,16))
    for _ in range(26):
        x,y=int(g.integers(30,W-30)),int(g.integers(40,H-20))
        if land[y,x] and np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2))>.45: d.ellipse([x-5,y-5,x+5,y+5],fill=(196,22,44))
    im.filter(ImageFilter.GaussianBlur(.8)).save(name)
make('base-region-a.png',5,'region'); make('base-region-b.png',12,'region'); make('base-world-a.png',21,'world'); make('base-world-b.png',34,'world')
