# newcut.py NAME picture.png [min share of the area=.01] : a free painting on white, cut into its separate things, inked in style B, saved as art/map/NAME-0.webp.. and listed in art/map/list.js
import sys,os,json,re,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); sys.path[:]=[q for q in sys.path if os.path.normcase(os.path.abspath(q or '.'))!=os.path.normcase(H)]; sys.path.insert(0,H+'/..')
from PIL import Image; from scipy import ndimage as N; from reink import reink
n,f=sys.argv[1:3]; mn=float(sys.argv[3]) if len(sys.argv)>3 else .01; D=H+'/../../art/map-next/'
im=Image.open(f if os.path.isabs(f) else H+'/'+f).convert('RGB'); a=np.asarray(im).astype('float32'); h,w,_=a.shape
bg=np.median(np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3),a[:,:12].reshape(-1,3),a[:,-12:].reshape(-1,3)]),0); d=np.abs(a-bg).max(-1)
paper=d<16; lab,k=N.label(paper); edge=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); size=np.bincount(lab.ravel()); out=np.isin(lab,edge[edge>0])|(paper&(size[lab]>500))
al=np.where(N.binary_dilation(out,iterations=2),np.clip((d-8)/60,0,1),1.); al[out]=0
g,k=N.label(N.binary_dilation(al>.35,iterations=6)); o=[]
for i,s in enumerate(N.find_objects(g),1):
    m=(g[s]==i); 
    if m.sum()<mn*w*h: continue
    A=al[s]*m; c=np.clip((a[s]-bg*(1-A[...,None]))/np.maximum(A[...,None],.2),0,255); o.append((s[1].start,Image.fromarray(np.dstack([c,A*255]).astype('uint8'))))
for q in os.listdir(D):
    if re.match(re.escape(n)+r'-\d+\.webp',q): os.remove(D+q)
L=[]
for i,(x,q) in enumerate(sorted(o,key=lambda v:v[0])): q=q.crop(q.getbbox()); r=reink(q,px=4); r.save(D+f'{n}-{i}.webp',quality=92,method=6); L.append([f'{n}-{i}.webp',*q.size])
p=D+'list.js'; J=json.loads(open(p,encoding='utf8').read().split('=',1)[1].strip().rstrip(';')) if os.path.exists(p) else {}; J[n]=L; open(p,'w',encoding='utf8').write('// painted map pieces: name: [file, width, height]. Written by tools/paint-maps/newcut.py\nvar MAPART = '+json.dumps(J)+';\n'); print(L)
