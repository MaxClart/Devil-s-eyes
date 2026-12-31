# sheets.py NAME[,NAME] denoise seed : paint over a sheet, cut every piece to its own shape, write art/obj + list.js
import sys,ex,os,json,glob,re
from PIL import Image,ImageFilter,ImageChops
D="E:/devil's eyes/art/obj/"; S=ex.S+"/"
C={'crypt':"pale lavender stone, skulls, bones, white",'black':"dark crimson and black, wood, earth, thatched roof, red theme",'keep':"grey stone, iron, lavender shadows, statue",'larder':"red flesh, bone, rope",'town':"timber framed house, red roof tiles, brown wood, stone, amber lit window",'weald':"black tree, bare tree, thorns, red rose, white rose, snow",'cathedral':"pale teal stone, statue, pipe organ, gold trim",'foundry':"dark iron, rust, gear, rivets, molten metal",'depths':"white bone, tooth, pink flesh, red vein, eyeball",'castle':"white marble, gold trim, statue, red curtain, mirror",'lycoris':"violet crystal, red spider lily, torii"}
SKIP={'castle-c':['eye160-','eye200-'],'black-d':['left'],'castle-b':['eye160'],'weald-b':['chair','dish'],'keep-b':['chair'],'keep-c':['dish'],'black-b':['reach'],'depths-prop':None,'keep-prop':['rib'],'town-prop':['board']}   # pieces that came out wrong: the sculpted ones stay
EAT=[7]
class _X:
    def __contains__(s,n): return n.endswith(('trunk','edge','keep-d'))
EXACT=_X()
def matte(im,mk):   # the painted outline: everything the flat paper colour cannot reach from outside
    import numpy as np
    from scipy import ndimage as N
    a=np.asarray(im).astype(float); g=np.asarray(mk)>40; far=~N.binary_dilation(g,iterations=12)
    w=far.astype(float); bg=np.dstack([N.gaussian_filter(a[...,i]*w,40)/np.maximum(N.gaussian_filter(w,40),1e-4) for i in range(3)])
    d=np.abs(a-bg).max(2); paper=d<13; lab,n=N.label(paper); size=np.bincount(lab.ravel()); out=paper&(size[lab]>60)&~N.binary_erosion(g,iterations=EAT[0])
    al=np.clip((d-7)/22,0,1); al[~N.binary_dilation(out,iterations=2)]=1; al[~N.binary_dilation(g,iterations=9)]=0
    keep,n=N.label(al>.3); cnt=np.bincount(keep.ravel()); al[(keep>0)&(cnt[keep]<30)]=0
    col=np.clip((a-bg*(1-al[...,None]))/np.maximum(al[...,None],.15),0,255); col=np.where(al[...,None]>.98,a,col)
    return Image.fromarray(np.dstack([col,al*255]).astype('uint8'),'RGBA')
def cut(n,img,only=None):   # only: cut just the pieces with one of these words in their name (used by the ink look, which outlines by the painting except for the pieces that must meet)
    if n in SKIP and SKIP[n] is None and not only: return
    j=json.load(open(S+f"sh-{n}.json")); im=Image.open(img).convert("RGB"); mk=Image.open(S+f"sh-{n}-m.png").convert("RGBA").getchannel("A"); im=im.resize(mk.size,Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,50,2)); EAT[0]=2 if n[:6] in ("castle","weald-") and "tree" not in n else 7; raw=im; im=matte(im,mk); E=6
    full=im
    if n in EXACT and not only: im.putalpha(mk)   # these must meet their neighbours exactly
    for p in j:
        if any(k in p['key'] for k in SKIP.get(n,[])): continue
        if only:
            if not any(k in p['key'] for k in only): continue
            ex=p['key'].startswith(('lip','wlip','quoin','trunk','pier7')); im=full
            if ex: im=raw.convert('RGBA'); im.putalpha(mk)
        s=p['s']; e=0 if (ex if only else n in EXACT) else E; b=(round(p['x']-e),round(p['y']-e),round(p['x']+p['w']*s+e),round(p['y']+p['h']*s+e)); q=im.crop(b); f=re.sub(r'[^\w-]','_',p['key'])+'.webp'; q.save(D+f,quality=90,method=6); json.dump([f,round(p['w'],1),round(p['h'],1),round(p['ox'],1),round(p['oy'],1),p['lit'],round(e/s,2)],open(D+f[:-5]+'.json','w'))
def index():
    o={}
    for f in sorted(glob.glob(D+'*.json')): v=json.load(open(f)); o.setdefault(v[0][:-5].rsplit('-',1)[0],[]).append(v)
    open(D+'list.js','w').write("// painted objects, by model name: [file, width, height, foot x, foot y, lights]. Written by the painting script; remove a line to go back to the sculpted model\nvar PAINTED_MODELS = {\n"+"".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k,v in o.items())+"};\n")
if __name__=="__main__":
    for n in sys.argv[1].split(','):
        o=f"done-{n}-{int(float(sys.argv[2])*100)}-{sys.argv[3]}.png"; b=n.split('-')[0]
        if not os.path.exists(S+o) and not ex.run(o,1216,832,24,5.5,"euler","normal",int(sys.argv[3]),float(sys.argv[2]),S+f"sh-{n}.png","no humans, simple background, game asset, detailed illustration, gothic, dark fantasy, "+C[b]): continue
        cut(n,S+o); index()
