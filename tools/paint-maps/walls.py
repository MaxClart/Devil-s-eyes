# walls.py ZONE[=SOURCE.png] ... : makes a wall painting repeat without a joint (looks for the width and height at which the picture fits itself, then cuts along the ink lines, nothing is faded),
# gives it the colours of the zone's present wall, inks it (style B) and writes art/bg-next/ZONE-wall-1.webp
import sys,os
import numpy as np
from PIL import Image
from scipy import ndimage as N
H=os.path.dirname(os.path.abspath(__file__)); G=os.path.normpath(H+'/../..'); OV=110
def path(e):   # cheapest way down through the overlap, ending where it began
    h,w=e.shape
    def go(e):
        c=e.copy()
        for y in range(1,h): c[y]+=np.minimum(np.minimum(np.r_[9e9,c[y-1,:-1]],c[y-1]),np.r_[c[y-1,1:],9e9])
        x=int(c[-1].argmin()); cost=c[-1,x]; p=[x]
        for y in range(h-2,-1,-1): lo=max(0,x-1); x=lo+int(c[y,lo:x+2].argmin()); p.append(x)
        return cost,p[::-1]
    cost,p=go(e); f=e.copy(); m=p[0]; f[0]=9e8; f[0,m]=0; f[-1]=9e8; f[-1,m]=0; return go(f)[0]/h,go(f)[1]
def across(a):   # a: h,w,3 ; returns the tile that repeats sideways
    g=N.gaussian_filter(a.mean(2),1.2); best=[]
    for P in range(560,a.shape[1]-OV): best.append((np.abs(g[:,:OV]-g[:,P:P+OV]).mean(),P))
    best.sort(); R=[]
    for _,P in best[:14]: e=((a[:,:OV]-a[:,P:P+OV])**2).sum(2)**.5; c,p=path(N.gaussian_filter(e,.8)); R.append((c-P*.004,P,p))
    c,P,p=min(R); x=np.arange(OV)[None]; k=np.clip((x-np.array(p)[:,None])/3+.5,0,1)[...,None]; o=a[:,:P].copy(); o[:,:OV]=a[:,P:P+OV]*(1-k)+a[:,:OV]*k; return o,round(float(c),1)
def tone(a,ref):   # the zone's colours, by brightness: the darkest tenth gets the colour of the darkest tenth...
    la=a@[.3,.59,.11]; lr=ref@[.3,.59,.11]; q=np.linspace(0,100,41); xa=np.percentile(la,q); xr=np.percentile(lr,q); xa=np.maximum.accumulate(xa+np.arange(41)*1e-3); out=np.zeros_like(a)
    tab=[]
    for i in range(41): d=np.abs(lr-xr[i]); m=d<=max(2.5,np.partition(d.ravel(),2000)[2000]); tab.append(ref[m].mean(0))
    tab=N.gaussian_filter1d(np.array(tab),1.,axis=0)
    for c in range(3): out[...,c]=np.interp(la,xa,tab[:,c])
    warm=(a[...,0]-a[...,1:].max(2)); r=np.clip((warm-45)/40,0,1)[...,None]; return out*(1-r)+np.array([176,34,44])*r
if __name__=='__main__':
    sys.path[:]=[q for q in sys.path if os.path.normcase(os.path.abspath(q or '.'))!=os.path.normcase(H)]; sys.path.insert(0,H+'/..'); from reink import reink
    for q in sys.argv[1:]:
        z,_,s=q.partition('='); a=np.asarray(Image.open(H+'/'+(s or f'ink-wall-{z}.png')).convert('RGB').resize((1024,1024))).astype(float); ref=np.asarray(Image.open(f'{G}/art/bg/{z}-wall-1.webp').convert('RGB').resize((512,512))).astype(float)
        o,c1=across(a); o,c2=across(o.transpose(1,0,2)); o=o.transpose(1,0,2); sh=o.shape[1::-1]
        if s!='keepcolour' : o=tone(o,ref)
        im=Image.fromarray(np.clip(o,0,255).astype('uint8')); w=np.tile(np.asarray(im),(3,3,1)); m=60; H0,W0=o.shape[:2]; big=Image.fromarray(w[H0-m:2*H0+m,W0-m:2*W0+m]); big=reink(big,px=2.4,line=.6,calm=.8,solid=.7).convert('RGB') if '+' not in q else big
        big.crop((m,m,m+W0,m+H0)).save(f'{G}/art/bg-next/{z}-wall-1.webp',quality=90,method=6); print(z,sh,c1,c2,flush=True)
