"""The Devil's giant body behind the arena: cuts E:/ArtTools/devil-frames/final/devT.png (free painting) off its paper, enlarges and re-inks it (B look: paper white, black ink, red kept).
python tools/devilbody.py   -> art/char/devil/body.webp. Raise ?v= in js/devilfight.js afterwards."""
import sys, os, numpy as np, cv2
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from PIL import Image
from scipy import ndimage as nd
from reink import reink
R='E:/ArtTools/devil-frames/final/'; im=Image.open(R+'devT.png').convert('RGB'); v=np.asarray(im).astype('float32'); H,W=v.shape[:2]; yy,xx=np.mgrid[:H,:W]
Y=v.mean(-1); sat=v.max(-1)-v.min(-1); blur=cv2.GaussianBlur(Y,(0,0),2); skin=np.zeros((H,W),'uint8')
for P in([(400,150),(800,150),(815,280),(740,350),(610,375),(470,350),(415,280)],[(400,110),(420,230),(400,290),(230,290),(235,215),(300,140)],[(395,280),(400,320),(330,420),(180,480),(135,470),(190,345)],[(800,125),(850,135),(935,210),(985,310),(960,330),(810,270)],[(215,335),(290,285),(400,268),(400,300),(230,345)],[(815,275),(985,320),(1090,470),(1060,500),(960,470),(860,380)],[(425,125),(500,120),(500,165),(430,165)],[(640,120),(720,120),(720,160),(640,165)],[(755,108),(850,95),(850,135),(760,135)],[(860,135),(960,160),(975,215),(900,205)],[(905,98),(960,112),(1000,165),(1026,235),(1012,240),(985,200),(950,150),(900,118)],[(262,118),(318,104),(325,125),(275,140),(238,200),(218,195),(228,165)]): cv2.fillPoly(skin,[np.array(P)],1)
skin=skin>0
flat=(((blur>226)&(sat<18))|((Y>222)&(sat<16)))&~skin; l,n=nd.label(flat); s=nd.sum(flat,l,range(1,n+1)); e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]])); paper=np.isin(l,[i+1 for i in range(n) if s[i]>45])
near=nd.binary_dilation(paper,iterations=9)&~skin; a=np.where(near,np.clip((226-Y)/90,0,1),1.0); a[paper&(Y>214)]=0; a[(yy>640)&(Y>196)&(sat<18)]=0
l,n=nd.label(a>.3); s=nd.sum(a>.3,l,range(1,n+1)); a=a*nd.binary_dilation(np.isin(l,[i+1 for i in range(n) if s[i]>2500]),iterations=2)
ink=np.where(near[...,None],np.clip((v-245*(1-a[...,None]))/np.maximum(a[...,None],.15),0,255),v)         # the paper taken out of the edge pixels
Z=1.6; src=Image.fromarray(np.dstack([ink,a*255]).astype('uint8')).convert('RGBa').resize((round(W*Z),round(H*Z)),Image.LANCZOS).convert('RGBA'); sv=np.asarray(src).astype('float32'); gy=cv2.GaussianBlur(sv[...,:3],(0,0),1.4); sv[...,:3]=np.clip(sv[...,:3]+(sv[...,:3]-gy)*1.3,0,255); src=Image.fromarray(sv.astype('uint8')); W,H=src.size; yy,xx=np.mgrid[:H,:W]
rgba=reink(src,px=6,line=.85,calm=.9); q=np.asarray(rgba).astype('float32'); c=q[...,:3]; y=np.clip((c.mean(-1)-18)/215,0,1)
stops=np.array([0,.25,.5,.75,1]); cols=np.array([[12,7,16],[52,42,62],[128,116,140],[196,187,204],[236,231,238]],'float32'); g=np.stack([np.interp(y,stops,cols[:,i]) for i in range(3)],-1)
red=np.clip((c[...,0]-np.maximum(c[...,1],c[...,2])-45)/60,0,1)[...,None]; g=g*(1-red)+np.stack([c[...,0]*.95,c[...,1]*.35,c[...,2]*.45],-1)*red
low=np.clip((yy/Z-470)/360,0,1)[...,None]; g=g*(1-.38*low)      # it sinks into the dark below
al=q[...,3]*np.clip((H-yy)/90,0,1); out=Image.fromarray(np.dstack([g.clip(0,255),al]).astype('uint8')); out.save(D+'/../art/char/devil/body.webp',quality=90,method=6)
t=Image.new('RGB',(W,H),(140,70,130)); t.paste(out,(0,0),out); t.save(R+'body-see.jpg')
# one painted arm, straightened: shoulder at the left, wrist at the right, for the sleeves of the striking hands (dfSleeve)
A=np.asarray(out.convert('RGBa')).astype('float32'); SW,SH=900,370
up=np.array([(800,95),(905,95),(1010,200),(1075,330),(1150,430),(1212,540)],'float32'); lo=np.array([(805,300),(845,385),(905,470),(955,505),(985,560),(1030,680)],'float32'); k=np.linspace(0,1,6); u=np.linspace(0,1,SW)
up*=Z; lo*=Z; U=np.stack([np.interp(u,k,up[:,i]) for i in(0,1)],1); L=np.stack([np.interp(u,k,lo[:,i]) for i in(0,1)],1); U=nd.gaussian_filter1d(U,38,axis=0,mode='nearest'); L=nd.gaussian_filter1d(L,38,axis=0,mode='nearest'); w=np.linspace(0,1,SH)[:,None,None]; M=(U[None]*(1-w)+L[None]*w).astype('float32')
arm=cv2.remap(A,M[...,0],M[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,255); arm[...,:3]=np.minimum(arm[...,:3],arm[...,3:]); arm=Image.fromarray(arm.astype('uint8'),'RGBa').convert('RGBA'); arm.save(D+'/../art/char/devil/arm.webp',quality=90,method=6); t=Image.new('RGB',(SW,SH),(140,70,130)); t.paste(arm,(0,0),arm); t.save(R+'arm-see.jpg')
