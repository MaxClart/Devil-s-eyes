# bases.py : measures every painted object: where it touches the ground and how far it reaches. Writes art/bases.js (js/ground.js places things with it). Run again after adding a painting.
# name -> [l, r, L, R, T, B]: contact from l to r, whole picture from L to R, top T, bottom B, as parts of the picture's width and height
import glob,json,os,numpy as np
from PIL import Image
W=os.path.dirname(os.path.abspath(__file__))+'/../'; o={}
for d in ('art/map','art/map-next','art/obj'):
    for f in sorted(glob.glob(W+d+'/*.webp')):
        a=np.asarray(Image.open(f).convert('RGBA'))[...,3]>110; h,w=a.shape; ys=np.where(a.sum(1)>max(2,w*.01))[0]; xs=np.where(a.sum(0)>max(2,h*.006))[0]
        if not len(ys) or not len(xs): continue
        T,B=ys[0],ys[-1]; band=a[max(T,int(B-(B-T)*.09)):B+1]; c=np.where(band.sum(0)>0)[0]; o[os.path.basename(d).replace('-next','')+'/'+os.path.basename(f)[:-5]]=[round(float(v),3) for v in (c[0]/w,(c[-1]+1)/w,xs[0]/w,(xs[-1]+1)/w,T/h,(B+1)/h)]
open(W+'art/bases.js','w',encoding='utf8').write('// written by tools/bases.py: what each painted object really stands on\nvar BASES = '+json.dumps(o,separators=(',',':'))+';\n'); print(len(o))
