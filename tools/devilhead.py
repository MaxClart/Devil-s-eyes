"""The Devil's head from its ink painting -> art/char/devil/face.webp (skull with the upper teeth) and jaw.webp (lower teeth and chin, the game drops it when he opens his mouth).
devilhead.py [picture=face-.82-5]    Same box as the old face: 104 x 216 units, 1120 px high. Raise ?v= of DEVILART in js/cinedevil2.js"""
import sys, os, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); from reink import reink; from devilink import R, S
im=Image.open(R+(sys.argv[1] if len(sys.argv)>1 else 'face-.82-5')+'.png').convert('RGB'); H=1120; f=Image.open(S+'face.png').convert('RGBA'); W=round(f.width*H/f.height); x0=(832-W)//2; pad=14
v=np.asarray(im).astype('float32')[48-pad:48+H+pad,x0-pad:x0+W+pad]; al=np.zeros(v.shape[:2],'float32'); al[pad:-pad,pad:-pad]=np.asarray(f.getchannel('A').resize((W,H),3))/255
old=cv2.dilate((al>.5).astype('uint8'),np.ones((17,17),'uint8'))>0; Y=v.mean(-1); shut=cv2.erode(Y,np.ones((3,3))); paper=(shut>232); l,n=nd.label(paper|~old); e=l[0,0]; out=l==e; inn=nd.binary_fill_holes(~out); l,n=nd.label(nd.binary_opening(inn,iterations=3)); s=nd.sum(np.ones_like(l),l,range(1,n+1)); inn=l==1+int(np.argmax(s)); inn=nd.binary_dilation(inn,iterations=1)
Z=2; sz=(v.shape[1]*Z,v.shape[0]*Z); g=cv2.resize(np.clip((v-8)/236,0,1.0)*250,sz,interpolation=cv2.INTER_CUBIC).clip(0,255); m=g.mean(-1,keepdims=True)*np.array([.985,.965,1.0],'float32'); q=np.asarray(reink(Image.fromarray(np.dstack([m,np.full(m.shape[:2],255.)]).clip(0,255).astype('uint8')),px=8,line=.8,calm=.8).convert('RGB')).astype('float32')
a=np.clip((cv2.GaussianBlur(cv2.resize(inn.astype('float32'),sz,interpolation=cv2.INTER_CUBIC),(0,0),2.4)-.5)*3+.5,0,1); d=cv2.distanceTransform((a>.5).astype('uint8'),cv2.DIST_L2,5); yy,xx=np.mgrid[:sz[1],:sz[0]]; k=np.clip(6.5+3*np.sin(np.arctan2(yy-sz[1]/2,xx-sz[0]/2)*7+.8)-d,0,1)[...,None]; q=q*(1-k)+np.array([12,7,16],'float32')*k
q=q[pad*Z:-pad*Z,pad*Z:-pad*Z]; a=a[pad*Z:-pad*Z,pad*Z:-pad*Z]; h,w=a.shape; U=h/216; yy,xx=np.mgrid[:h,:w]; ux=xx/U-52; uy=yy/U-106
# the seam between the rows of teeth, and further out through the hollow cheeks
sx=np.array([-60,-26,-18,-15,-10,-5,0,5,10,15,18,26,60],'float32'); sy=np.array([46,50,56.0,57.5,58.8,59.5,60,59.5,58.8,56.5,55,48,44],'float32'); seam=np.interp(ux[0],sx,sy)[None]
# between the teeth the cut follows the ink line itself: the darkest path from cheek to cheek
c0,c1=int((52-17)*U),int((52+17)*U); ds=4; G=cv2.GaussianBlur(q.mean(-1),(0,0),2)[:,c0:c1:ds]/255; gy=np.interp(ux[0][c0:c1:ds],sx,sy); off=np.abs(yy[:,c0:c1:ds]/U-106-gy[None]); cost=G+.03*off+np.where(off>6,9,0); T=cost.copy(); B=np.zeros(T.shape,int); r=3*ds
for j in range(1,T.shape[1]):
    P=np.stack([np.roll(T[:,j-1],o)+abs(o)*.012 for o in range(-r,r+1)]); b=P.argmin(0); B[:,j]=np.arange(h)-(b-r); T[:,j]+=P.min(0)
y_=int(T[:,-1].argmin()); path=[]
for j in range(T.shape[1]-1,-1,-1): path.append(y_); y_=int(B[y_,j])if j else y_
seam[0,c0:c1]=np.interp(np.arange(c0,c1),np.arange(c0,c1,ds),np.array(path[::-1])/U-106)
for n_,c_ in(('face',np.clip((seam-uy)*U+.5,0,1)),('jaw',np.clip((uy-seam)*U+.5,0,1))):
    o=Image.fromarray(np.dstack([q,a*c_*255]).clip(0,255).astype('uint8')).resize((w//2*3//2,h//2*3//2),Image.LANCZOS); o.save(D+'/../art/char/devil/'+n_+'.webp',quality=93,method=5); print(n_,o.size)
t=Image.new('RGB',(w*2,h),(140,70,130)); full=Image.fromarray(np.dstack([q,a*255]).clip(0,255).astype('uint8')); t.paste(full,(0,0),full)
for n_,dy in(('jaw',130),('face',0)): i=Image.open(D+'/../art/char/devil/'+n_+'.webp').convert('RGBA').resize((w,h)); t.paste(i,(w,dy),i)
t.resize((w,h//2)).save(R+'head-see.jpg')
