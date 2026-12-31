"""Auren's final form: cuts E:/ArtTools/devil-frames/final/aurG.png (free painting) into body, arm and hair, re-inked in style B, for js/aurenfinal.js.
python tools/finalparts.py      -> art/char/final/{body,arm,hair}.webp and final.js (sizes, mesh cells). Raise V in js/aurenfinal.js afterwards."""
import sys, os, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from scipy import ndimage as nd
from reink import reink
R='E:/ArtTools/devil-frames/final/'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../art/char/final/')
src=np.asarray(Image.open(R+'aurG.png').convert('RGB')); cut=np.asarray(Image.open(R+'aurG-cut.png').convert('RGBA')); H,W=src.shape[:2]
def poly(P,soft=1.0):
    m=np.zeros((H*4,W*4),'uint8'); cv2.fillPoly(m,[np.array(P,'float32').__mul__(4).astype('int32')],255); m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype('float32')/255; return cv2.GaussianBlur(m,(0,0),soft) if soft else m
al=np.clip((cut[...,3].astype('float32')-120)/90,0,1); rgb=src.copy()
ARM=[(318,446),(326,428),(350,411),(412,401),(426,425),(441,447),(461,455),(471,475),(500,494),(530,509),(550,520),(600,540),(625,552),(680,565),(740,580),(803,583),(791,608),(767,622),(787,640),(799,669),(772,654),(803,701),(781,697),(796,733),(783,737),(772,753),(755,742),(735,702),(724,722),(719,752),(707,742),(699,714),(688,704),(662,690),(610,656),(560,611),(520,591),(500,576),(470,546),(450,529),(430,519),(405,506),(394,496),(364,466),(344,451)]
FAR=[(541,446),(552,446),(632,556),(600,543),(560,524),(541,516)]
HAIR=[(462,30),(832,0),(832,560),(628,560),(560,450),(549,430),(541,402),(512,372),(507,311),(476,309),(482,270),(497,240),(503,214),(488,186),(470,150),(452,128)]
RED=[(606,680),(640,722),(668,748),(700,800),(832,960),(832,760),(772,752),(760,742),(700,716),(690,705),(662,692)]
FEATH=[(0,590),(150,610),(182,745),(100,735),(0,745)]
arm=poly(ARM,.8); hair=poly(HAIR,.8)
# paper caught between the strands
g=cv2.cvtColor(src,cv2.COLOR_RGB2GRAY).astype('float32'); flat=cv2.GaussianBlur(np.abs(g-cv2.GaussianBlur(g,(0,0),3)),(0,0),4)<1.3; holes=flat&(g>247); lab,n=nd.label(holes); sz=nd.sum(holes,lab,range(1,n+1)); big=np.isin(lab,[i+1 for i in range(n) if sz[i]>160]); yy,xx=np.mgrid[:H,:W]
zone=((xx<415)&(yy>395)&(yy<665)&~((xx>300)&(yy<450)))|(hair>.5); paper=nd.binary_dilation(big&zone,iterations=3); al=al*(1-cv2.GaussianBlur(paper.astype('float32'),(0,0),1.2))
def keep(a,small=500):
    l,n=nd.label(a>.35); s=nd.sum(a>.35,l,range(1,n+1)); return a*nd.binary_dilation(np.isin(l,[i+1 for i in range(n) if s[i]>=small]),iterations=2)
def save(name,c,a,k=1.0,flip=False):
    v=c.astype('float32')/255; y=v.mean(-1,keepdims=True); k=np.clip((.86-y)/.3,0,1); v=v*(1-k*(1-np.clip(y/.86,0,1)**DARK)); im=Image.fromarray(np.dstack([(v*255).clip(0,255).astype('uint8'),(a*255).clip(0,255).astype('uint8')])); im=reink(im,px=5,line=.66); b=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox(); im=im.crop(b)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(OUT+name+'.webp',quality=93,method=6); return {'at':[b[0],b[1]],'size':[im.width,im.height]},im
DARK=1.15   # greys go down towards black, white stays white
M={}
M['arm'],_=save('arm',src,keep(arm*al,900))
M['hair'],hi=save('hair',src,keep(hair*al,500),flip=True)
# the body without them: what the arm hid is painted in from its surroundings, inside the line of bodice and skirt
under=poly([(350,405),(430,395),(541,440),(543,500),(531,556),(545,585),(600,650),(640,700),(520,700),(440,560),(425,528),(398,498),(362,466)],.8); hole=((arm>.02)|(poly(FAR,0)>.02)).astype('uint8')*255
fill=cv2.inpaint(cv2.cvtColor(src,cv2.COLOR_RGB2BGR),cv2.dilate(hole,np.ones((5,5),'uint8')),9,cv2.INPAINT_TELEA)[...,::-1].astype('float32'); fill*=.42
body=np.where(hole[...,None]>0,fill,src).clip(0,255).astype('uint8'); a=al*(1-hair)*(1-poly(RED,.8))*(1-poly(FEATH,.8))*(1-poly([(0,1186),(150,1168),(215,1188),(270,1201),(400,1197),(520,1196),(600,1176),(832,1150),(832,1216),(0,1216)],1)); hm=cv2.GaussianBlur(hole.astype('float32')/255,(0,0),.8); a=a*(1-hm)+np.minimum(hm,under)
M['body'],bi=save('body',body,keep(a,3000))
NX,NY=12,20; A=np.asarray(bi.getchannel('A')); has=[''.join('1' if A[int(j*bi.height/NY):int((j+1)*bi.height/NY)+1,int(i*bi.width/NX):int((i+1)*bi.width/NX)+1].max()>8 else '0' for i in range(NX)) for j in range(NY)]
M['body'].update(grid=[NX,NY],has=has); open(OUT+'final.js','w').write('// made by tools/finalparts.py\nwindow.FINALART = '+json.dumps(M)+';\n')
S=Image.new('RGB',(1900,1220),(96,70,130)); x=0
for n in('body','arm','hair'): i=Image.open(OUT+n+'.webp'); S.paste(i,(x,0),i); x+=i.width+20
S.save(R+'parts.jpg'); print({k:(v['at'],v['size']) for k,v in M.items()})
