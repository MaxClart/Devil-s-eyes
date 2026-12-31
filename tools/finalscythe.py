"""Auren's final form: her scythe, the crimson one re-coloured white (cutting edge), purple and black (spine). Lines and shape stay.
python tools/finalscythe.py   -> art/char/final/scythe.webp (same cell and foot as part.scythe-idle.webp)."""
import os, numpy as np, cv2
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../art/char/'; q=np.asarray(Image.open(D+'part.scythe-idle.webp').convert('RGBA')).astype('float32'); H,W=q.shape[:2]; c=q[...,:3]; Y=c.mean(-1); yy,xx=np.mgrid[:H,:W]
def dist(P): m=np.full((H,W),255,'uint8'); cv2.polylines(m,[np.array(P)],False,0,1); return cv2.distanceTransform(m,cv2.DIST_L2,5)
a=dist([(497,212),(535,270),(548,350),(525,430),(470,500),(385,573)]); b=dist([(600,165),(655,230),(668,310),(640,400),(590,465),(500,535),(385,573)]); u=a/(a+b+1e-3)
blade=np.clip((xx-478)/10,0,1)*np.clip((yy-172-np.maximum(0,(xx-540))*.02)/8,0,1); blade=np.maximum(blade,(yy>215).astype('float32')); gem=(np.hypot(xx-568,yy-166)<31).astype('float32'); blade*=1-gem
ramp=lambda v,S,C:np.stack([np.interp(v,S,[k[i] for k in C]) for i in range(3)],-1)
base=ramp(u,[0,.1,.26,.42,.62,.82,1],[(255,255,255),(250,247,255),(214,196,248),(138,78,214),(70,30,122),(28,13,46),(14,7,24)])
red=c[...,0]; loc=cv2.GaussianBlur(red,(0,0),9); light=np.clip((c[...,1]-cv2.GaussianBlur(c[...,1],(0,0),7)-8)/45,0,1)[...,None]; dark=np.clip((red-28)/95,0,1)[...,None]      # veins and ink lines of the painting
B=base*(.18+.82*dark); B=B*(1-light*.8)+np.array([226,200,255],'float32')*light*.8
sat=c.max(-1)-c.min(-1); neutral=np.clip((sat-14)/30,0,1)[...,None]; edge=((Y>200)&(sat<40)).astype('float32')[...,None]; B=B*(1-edge)+255*edge
spine=((sat<40)&(Y<70)).astype('float32')[...,None]; B=B*(1-spine)+c*np.array([.95,.8,1.25])*spine
y2=np.clip(Y/200,0,1); rest=ramp(y2,[0,.25,.5,.75,1],[(8,4,14),(46,22,78),(112,62,178),(188,146,240),(252,248,255)]); rest=c*(1-neutral)+rest*neutral
gm=ramp(np.clip(Y/210,0,1),[0,.3,.6,1],[(20,6,40),(104,34,196),(178,108,255),(255,255,255)])
out=rest*(1-blade[...,None])+B*blade[...,None]; out=out*(1-gem[...,None])+gm*gem[...,None]
im=Image.fromarray(np.dstack([out.clip(0,255),q[...,3]]).astype('uint8')); im.save(D+'final/scythe.webp',quality=94,method=6); t=Image.new('RGB',(W,H),(150,110,150)); t.paste(im,(0,0),im); t.save('E:/ArtTools/devil-frames/final/scythe-see.png')
