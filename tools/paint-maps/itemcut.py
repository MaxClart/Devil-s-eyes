# itemcut.py NAME picture.png [x,y ...] [crop=x0,y0,x1,y1] : one thing on white, cut along its outline (pale parts inside stay whole), inked in style B, as art/map-next/NAME-0.webp. x,y (0..1) are points in see-through holes
import sys,os,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); sys.path[:]=[q for q in sys.path if os.path.normcase(os.path.abspath(q or '.'))!=os.path.normcase(H)]; sys.path.insert(0,H+'/..')
from PIL import Image; from scipy import ndimage as N; from reink import reink
n,f=sys.argv[1:3]; seeds=[]; D=H+'/../../art/map-next/'; im=Image.open(H+'/'+f).convert('RGB')
for q in sys.argv[3:]:
    if q.startswith('crop='): x0,y0,x1,y1=[float(v) for v in q[5:].split(',')]; w,h=im.size; im=im.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h)))
    else: seeds.append([float(v) for v in q.split(',')])
im2=Image.new('RGB',(im.width+24,im.height+24),im.getpixel((3,3))); im2.paste(im,(12,12)); a=np.asarray(im2).astype('float32'); h,w,_=a.shape
bg=np.median(np.concatenate([a[14:22].reshape(-1,3),a[:,14:22].reshape(-1,3),a[:,-22:-14].reshape(-1,3)]),0); d=np.abs(a-bg).max(-1)
line=N.binary_dilation(d>34,iterations=3); lab,k=N.label(~line); ids={lab[2,2]}
for x,y in seeds:
    X,Y=int(12+x*im.width),int(12+y*im.height); t=lab[max(0,Y-12):Y+13,max(0,X-12):X+13]; t=t[t>0]
    if len(t): ids.add(np.bincount(t).argmax())
    else: print('no hole at',x,y)
out=N.binary_dilation(np.isin(lab,list(ids)-{0} if isinstance(ids,list) else [i for i in ids if i]),iterations=4)&(d<60)
al=(~out).astype('float32'); g,k=N.label(al>0); sz=np.bincount(g.ravel()); sz[0]=0; al[(sz[g]<250)]=0; al=N.gaussian_filter(al,.8)
r=Image.fromarray(np.dstack([a,al*255]).astype('uint8'),'RGBA'); r=r.crop(r.getbbox()); r=reink(r,px=4); r.save(D+n+'-0.webp',quality=92,method=6)
p=D+'list.js'; J=json.loads(open(p,encoding='utf8').read().split('=',1)[1].strip().rstrip(';')); J[n]=[[n+'-0.webp',*r.size]]; open(p,'w',encoding='utf8').write('// painted map pieces: name: [file, width, height]. Written by tools/paint-maps/newcut.py\nvar MAPART = '+json.dumps(J)+';\n'); print(n,r.size)
