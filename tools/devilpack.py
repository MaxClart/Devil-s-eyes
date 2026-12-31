"""The ink paintings of the Devil's pieces (tools/devilink.py) -> art/char/devil/{face,horn,palm,fore,phal,nail}.webp: re-inked, cut by their old outlines, firm ink edge.
devilpack.py face=<picture> bones=<picture>      then raise ?v= of DEVILART in js/cinedevil2.js"""
import sys, os, numpy as np, cv2
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); from reink import reink; from devilink import PLACE, R, S
OUT=D+'/../art/char/devil/'; A=dict(a.split('=') for a in sys.argv[1:])
def piece(n,pic,x,y,w,h,size,edge):
    al=Image.open(S+n+'.png').convert('RGBA').getchannel('A').resize(size,3); im=pic.crop((round(x),round(y),round(x+w),round(y+h))).resize(size,3).convert('RGB'); v=np.asarray(im).astype('float32'); y_=v.mean(-1); a=np.asarray(al).astype('float32')/255; m=a>.6; lo,hi=np.percentile(y_[m],[3,90]); g=np.clip((v-lo)/(hi-lo),0,1.02)*247; soft=cv2.GaussianBlur(g,(0,0),1.1); g=247*(np.maximum(g,soft)/255).clip(0,1)**.6; red=np.clip((v[...,0]-v[...,1:].max(-1)-22)/50,0,1)[...,None]; mono=g.mean(-1,keepdims=True)*np.array([.985,.965,1.0],'float32'); g=mono*(1-red)+np.array([206,22,38],'float32')*np.clip(mono/150,.3,1.1)*red
    q=np.asarray(reink(Image.fromarray(np.dstack([g.clip(0,255),np.full(a.shape,255.)]).astype('uint8')),px=edge*2.2,line=.85,calm=.9).convert('RGB')).astype('float32')
    d=cv2.distanceTransform((a>.5).astype('uint8'),cv2.DIST_L2,5); wob=1+.45*np.sin(np.arctan2(*np.mgrid[-1:1:a.shape[0]*1j,-1:1:a.shape[1]*1j])*9+.6); k=np.clip(edge*wob-d+.5,0,1)[...,None]      # outline that swells like a pen's
    q=q*(1-k)+np.array([12,7,16],'float32')*k; Image.fromarray(np.dstack([q,a*255]).clip(0,255).astype('uint8')).save(OUT+n+'.webp',quality=93,method=5); print(n,size)
if 'face' in A:
    p=Image.open(R+A['face']+'.png').convert('RGB'); f=Image.open(S+'face.png'); w=f.width*1120/f.height; piece('face',p,(832-f.width*1120//f.height)//2 if 0 else (832-round(w))//2,48,w,1120,(round(f.width*1120/f.height),1120),3.2)
if 'bones' in A:
    p=Image.open(R+A['bones']+'.png').convert('RGB')
    for n,(x,y,w) in PLACE.items(): f=Image.open(S+n+'.png'); h=f.height*w/f.width; z=1.35; piece(n,p,x,y,w,h,(round(w*z),round(h*z)),3.0 if n in('phal','nail') else 2.6)
t=Image.new('RGB',(1500,1130),(140,70,130)); x=560; y=5; i=Image.open(OUT+'face.webp').convert('RGBA'); t.paste(i,(5,5),i)
for n in('horn','palm','fore','phal','nail'):
    i=Image.open(OUT+n+'.webp').convert('RGBA'); i=i.resize((i.width*2//3,i.height*2//3),3); t.paste(i,(x,y),i); y+=i.height+12
    if n=='palm': x,y=1010,5
t.save(R+'pack-see.jpg')
