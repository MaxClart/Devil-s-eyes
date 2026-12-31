"""Test copy: calmer grounds and backdrops for the arenas, and flower beds + single blooms put together from the painted lilies (art/ui/lily*.webp)."""
import numpy as np, random, os
from PIL import Image, ImageDraw, ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); p=lambda *a: os.path.join(R,*a)
def grade(src,dst,mul,sat,gam=1,add=(0,0,0),con=1,lift=0):
    a=np.asarray(Image.open(p(src)).convert('RGB')).astype('float32')/255; g=a.mean(-1,keepdims=True); a=(g+(a-g)*sat).clip(0,1); a=(((a-.5)*con+.5+lift).clip(0,1))**gam*np.array(mul)+np.array(add)
    Image.fromarray((a.clip(0,1)*255).astype('uint8')).save(p(dst),quality=93)
grade('art/bg/black-wall-1.webp','art/bg-next/lycoris-wall-1.webp',(.62,.46,.84),.25,1,(.035,.015,.06))
grade('tools/paint-maps/ink-wall-keep.png','art/bg-next/cathedral-wall-1.webp',(.44,.60,.66),.1,1.15,(.02,.05,.07))
grade('art/bg/depths-back-1.webp','art/bg-next/depths-back-1.webp',(.44,.20,.25),.7,1.45,(.05,.015,.03),1.45,-.06)
grade('art/bg/depths-wall-1.webp','art/bg-next/depths-wall-1.webp',(.50,.36,.42),.75,1.25,(.03,.01,.02))
# single blooms
L=[Image.open(p('art/ui',f'lily{i}.webp')).convert('RGBA') for i in (0,1)]
B=[L[1].crop((150,70,500,390)),L[1].crop((330,560,640,780)),L[1].crop((400,260,700,480)),L[0].crop((140,360,300,500)),L[0].crop((600,130,740,290))]
def soft(im):   # fade the crop's border so no straight cut shows
    a=np.asarray(im).astype('float32').copy(); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; d=np.minimum(np.minimum(x,w-1-x)/(w*.10),np.minimum(y,h-1-y)/(h*.10)).clip(0,1); a[...,3]*=d; return Image.fromarray(a.astype('uint8'))
def clean(im):   # only the red petals and their dark lines stay: the thin pale scratches go
    a=np.asarray(im).astype('float32').copy(); red=(a[...,0]-np.maximum(a[...,1],a[...,2]))/255; k=((red-.12)/.22).clip(0,1); a[...,3]*=k; a[...,:3]*=1.05; return Image.fromarray(a.clip(0,255).astype('uint8'))
B=[clean(soft(b)) for b in B]
def tint(im,m): a=np.asarray(im).astype('float32').copy(); a[...,:3]=(a[...,:3]@np.array(m).T).clip(0,255); return Image.fromarray(a.astype('uint8'))
VI=[[.42,.2,.2],[.16,.35,.2],[.72,.25,.3]]; names=[]
for i,b in enumerate(B[:3]):
    for k,m in (('r',np.eye(3)),('v',VI)):
        o=tint(b,m); o.thumbnail((220,220)); f=f'bloom{k}-{i}.webp'; o.save(p('art/map-next',f),quality=92); names.append((k,f,*o.size))
beds=[]
for n in range(3):
    random.seed(20+n); W,H=760,330; o=Image.new('RGBA',(W,H)); 
    def leaves(cnt,col,ink,hmin,hmax):
        l=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(l)
        for _ in range(cnt):
            t=random.gauss(.5,.2); x=max(.06,min(.94,t))*W*2; e=1-abs(t-.5)*1.5; h=random.uniform(hmin,hmax)*max(.35,e)*2; b=random.uniform(-60,60)*2; w=random.uniform(5,11)
            P=[(x+b*(s/12)**2,H*2-h*(s/12)) for s in range(13)]; A=[(a-w*(1-s/12),y) for s,(a,y) in enumerate(P)]; C=[(a+w*(1-s/12),y) for s,(a,y) in enumerate(P)]
            d.polygon(A+C[::-1],fill=col); d.line(A,fill=ink,width=3); d.line(C,fill=ink,width=3)
        return l.resize((W,H),Image.LANCZOS)
    o.alpha_composite(leaves(120,(26,14,40,255),(10,4,18,255),90,200))
    for layer,(cnt,dk,s0,s1) in enumerate(((26,.42,.34,.55),(26,.72,.4,.62),(24,1,.42,.72))):
        for _ in range(cnt):
            b=random.choice(B[:3]); s=random.uniform(s0,s1); b=b.resize((int(b.width*s),int(b.height*s)),Image.LANCZOS).rotate(random.uniform(-30,30),expand=True,resample=Image.BICUBIC)
            if random.random()<.5: b=b.transpose(Image.FLIP_LEFT_RIGHT)
            b=tint(b,np.eye(3)*dk); t=max(.1,min(.9,random.gauss(.5,.2))); e=max(.2,1-abs(t-.5)*1.7); y=H-40-random.uniform(20,220)*e-(2-layer)*14
            o.alpha_composite(b,(max(0,min(W-b.width,int(t*W-b.width/2))),max(0,min(H-b.height,int(y-b.height/2)))))
        if layer<2: o.alpha_composite(leaves(34,(38+layer*10,20+layer*6,52+layer*8,255),(12,5,20,255),50,130))
    f=f'flora-{n}.webp'; o.save(p('art/map-next',f),quality=92); beds.append((f,W,H))
q=p('art/map-next/list.js'); import json,re
s=open(q,encoding='utf8').read(); m=json.loads(re.search(r'MAPART\s*=\s*(\{.*\})\s*;',s,re.S).group(1).replace("'",'"')) if '{};' not in s else {}
m['flora']=[list(b) for b in beds]; m['bloomr']=[list(n[1:]) for n in names if n[0]=='r']; m['bloomv']=[list(n[1:]) for n in names if n[0]=='v']
open(q,'w',encoding='utf8').write('var MAPART = '+json.dumps(m)+';\n'); print(m)
