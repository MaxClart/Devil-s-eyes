"""Auren's final form: cuts the painted katana (tools/paintblade.py, chosen 0.55:7, its gem from 0.66:33) off its paper and re-inks it in style B.
python tools/cutblade.py   -> art/char/final/blade.webp (4 px per game px, grip at 46, 42). Raise V in js/aurenfinal.js afterwards."""
import sys, os, numpy as np, cv2
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from PIL import Image
from scipy import ndimage as nd
from reink import reink
R='E:/ArtTools/devil-frames/final/'; L=lambda n:np.asarray(Image.open(R+n).convert('RGB')).astype('float32'); v=L('kat-0.55-7.png'); g=L('kat-0.66-33.png'); H,W=v.shape[:2]; yy,xx=np.mgrid[:H,:W]
# where the guide drawing is, the picture is solid; its lavender shading washes the feathers
G=Image.new('RGBA',(W,H)); G.paste(Image.open(R+'blade-big.png').resize((1536,573),Image.LANCZOS),(0,1)); G=np.asarray(G).astype('float32'); core=nd.binary_erosion(G[...,3]>128,iterations=6)
wing=((xx>270)&(xx<404)&((yy<262)|(yy>326)))[...,None]; w=cv2.GaussianBlur(G[...,:3]*G[...,3:]/255+255-G[...,3:],(0,0),2.2)/255; v=np.where(wing&(v.min(-1,keepdims=True)>120),v*(1-.6*(1-np.maximum(w,.55))),v)
m=np.clip((49-np.hypot(xx-367,yy-296))/2,0,1)[...,None]; v=v*(1-m)+g*m
Y=v.mean(-1); l,n=nd.label((Y>205)&~core&(m[...,0]<.5)); e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}; paper=np.isin(l,list(e)); near=nd.binary_dilation(paper,iterations=4)&~core; a=np.where(near,np.clip((235-Y)/150,0,1),1.); a[paper&(Y>228)]=0
l,n=nd.label(a>.25); s=nd.sum(a>.25,l,range(1,n+1)); a*=nd.binary_dilation(l==1+int(np.argmax(s)),iterations=2)
c=np.where(near[...,None],((v-250*(1-a[...,None]))/np.maximum(a[...,None],.2)).clip(0,255),v)
h=cv2.cvtColor(c.astype('uint8'),cv2.COLOR_RGB2HSV).astype('float32'); p=(h[...,0]>80)&(h[...,1]>30); h[...,0]=np.where(p,h[...,0]*.3+137*.7,h[...,0]); c=cv2.cvtColor(h.astype('uint8'),cv2.COLOR_HSV2RGB)      # blue ink towards violet
im=reink(Image.fromarray(np.dstack([c,a*255]).astype('uint8')),px=6,line=.6); o=im.crop((0,1,W,574)).convert('RGBa').resize((880,328),Image.LANCZOS).convert('RGBA'); o.save(D+'/../art/char/final/blade.webp',quality=95,method=6)
t=Image.new('RGB',(1320,492),(150,110,160)); b=o.resize(t.size,Image.LANCZOS); t.paste(b,(0,0),b); t.save(R+'blade-see.png')
