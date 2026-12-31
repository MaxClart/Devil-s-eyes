"""Packs the paintings of the ending into art/end/pics.js (pictures as data, so WebGL may read them when the game is opened from a file).
C:/ArtTools/dml/Scripts/python.exe tools/endpics.py [name,name]      sources: E:/ArtTools/devil-frames/ending, table below. Raise pics.js?v= in js/ending1.js afterwards.
Entry: src, layers (cut the figure out so it moves apart from its background), cut (figure only), still / loose = ellipses (x, y, rx, ry in parts of the picture, strength) painted on the sway map, base = sway everywhere, low = extra sway of flowers towards the bottom."""
import sys, os, io, json, base64, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from reink import reink
S='E:/ArtTools/devil-frames/ending/'; T=S+'packed/'; os.makedirs(T,exist_ok=True); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','end')
P=json.load(open(S+'pack.json',encoding='utf8')); ses=None
def cut(im):
    global ses
    if ses is None: from rembg import new_session; ses=new_session('isnet-anime')
    from rembg import remove; return np.asarray(remove(im,session=ses,only_mask=True)).astype('float32')/255
def webp(im,p,q=86): im.save(p,quality=q,method=6)
def sway(p,h,w,al):
    y,x=np.mgrid[0:h,0:w].astype('float32'); x/=w; y/=h; m=np.full((h,w),p.get('base',.0),'float32')
    if al is not None: m=np.maximum(m,cv2.GaussianBlur(al,(0,0),4)*p.get('fig',.5))
    if p.get('low'): m=np.maximum(m,np.clip((y-p.get('lowfrom',.6))/(1-p.get('lowfrom',.6)),0,1)*p['low'])
    for k,sg in (('loose',1),('still',-1)):
        for cx,cy,rx,ry,v in p.get(k,[]):
            d=np.clip(1.25-np.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2)*1.0,0,.5)*2; d=d*d*(3-2*d); m=np.maximum(m,d*v) if sg>0 else m*(1-d*v)
    return Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).resize((w//4,h//4),3).convert('RGB')
def make(n,p):
    if p.get('raw'): # already cut out; the far end (right) is loose
        r=Image.open(S+p['src']).convert('RGBA'); w,h=r.size; webp(r,T+n+'.webp',88); m=np.tile((np.linspace(0,1,w)**1.5*p['raw']*255).astype('uint8'),(h,1)); webp(Image.fromarray(m).resize((w//4,h//4)).convert('RGB'),T+n+'~.webp',80); return [n,n+'~']
    im=Image.open(S+p['src']).convert('RGB')
    if p.get('crop'): im=im.crop(p['crop'])
    if p.get('ink',1): im=reink(im,px=p.get('px',4),line=p.get('line',.6),calm=.55).convert('RGB')
    a=np.asarray(im); h,w=a.shape[:2]; al=None
    if p.get('layers') or p.get('cut'):
        al=cut(Image.open(S+p['src']).convert('RGB').crop(p['crop']) if p.get('crop') else Image.open(S+p['src']).convert('RGB'))
        if p.get('white'): # figure on white paper: everything that is not paper
            g=255-a.min(-1).astype('float32'); al=np.clip((cv2.GaussianBlur(g,(0,0),1)-10)/30,0,1)
        if p.get('big'): # keep only the largest piece
            c,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype('uint8')); k=1+int(np.argmax(st[1:,4])); al=al*cv2.dilate((l==k).astype('uint8'),np.ones((5,5),'uint8'))
        al=np.clip((al-.12)/.8,0,1)
        if p.get('key'): # plain background: whatever is exactly its colour and of some size is empty, also between strands of hair
            bg=np.median(np.concatenate([a[:14].reshape(-1,3),a[:,:14].reshape(-1,3),a[:,-14:].reshape(-1,3)]),0); f=(np.abs(cv2.GaussianBlur(a.astype('float32'),(0,0),.8)-bg).max(-1)<p['key']).astype('uint8'); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),'uint8')); c,l,st,_=cv2.connectedComponentsWithStats(f); f=np.isin(l,[i for i in range(1,c) if st[i,4]>p.get('hole',160)]).astype('uint8'); f=cv2.dilate(f,np.ones((3,3),'uint8')); al=al*(1-cv2.GaussianBlur(f.astype('float32'),(0,0),.7)); c,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype('uint8')); al=al*np.isin(l,[i for i in range(1,c) if st[i,4]>260]).astype('float32')
    F=[]
    if p.get('cut'):
        Image.fromarray(np.dstack([a,(al*255).astype('uint8')])).save(T+n+'.png'); r=Image.open(T+n+'.png'); b=r.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); r=r.crop(b); os.remove(T+n+'.png'); webp(r,T+n+'.webp'); m=sway(p,h,w,al).resize((w,h)).crop(b); webp(m.resize((m.width//4,m.height//4)),T+n+'~.webp',80); return [n,n+'~']
    if p.get('layers'):
        k=(cv2.dilate((al>.05).astype('uint8'),np.ones((25,25),'uint8'))*255); z=4; sm=cv2.inpaint(cv2.resize(a,(w//z,h//z),interpolation=cv2.INTER_AREA),cv2.resize(k,(w//z,h//z),interpolation=cv2.INTER_NEAREST),6,cv2.INPAINT_TELEA); sm=cv2.resize(sm,(w,h),interpolation=cv2.INTER_CUBIC); ks=cv2.GaussianBlur(k.astype('float32')/255,(0,0),5)[...,None]
        webp(Image.fromarray((a*(1-ks)+cv2.GaussianBlur(sm,(0,0),3)*ks).clip(0,255).astype('uint8')),T+n+'-b.webp'); webp(Image.fromarray(np.dstack([a,(al*255).astype('uint8')])),T+n+'-f.webp')
        webp(sway(p,h,w,al),T+n+'-f~.webp',80); webp(sway(dict(p,fig=0),h,w,None),T+n+'-b~.webp',80); return [n+'-b',n+'-b~',n+'-f',n+'-f~']
    webp(im,T+n+'.webp'); webp(sway(p,h,w,None),T+n+'~.webp',80); return [n,n+'~']
if __name__=='__main__':
    only=sys.argv[1].split(',') if len(sys.argv)>1 else list(P)
    for n in only:
        for f in os.listdir(T):
            if f[:-5] in (n,n+'~',n+'-b',n+'-b~',n+'-f',n+'-f~'): os.remove(T+f)
        print(n,make(n,P[n]),flush=True)
    os.makedirs(OUT,exist_ok=True); D={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(T+f,'rb').read()).decode() for f in sorted(os.listdir(T)) if f.endswith('.webp')}
    open(os.path.join(OUT,'pics.js'),'w').write('window.END_PICS='+json.dumps(D)+';\n'); print(len(D),'pictures',round(os.path.getsize(os.path.join(OUT,'pics.js'))/1e6,1),'MB')
