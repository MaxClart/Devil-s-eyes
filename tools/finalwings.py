"""Auren's final form: her four wings, laid feather by feather (ink line, clean wash, shaft and barbs) for js/aurenfinal.js.
python tools/finalwings.py   -> art/char/final/{wingw,wingk}.webp and their sizes in final.js (run after finalparts.py). Root at the right, tip at the left."""
import os, json, re, math, random, numpy as np, cv2
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../art/char/final/'); S=3; W,H=1010,560; RX,RY=960,250
np.seterr(invalid='ignore')
def wing(name,pal,seed,ragged):
    R=random.Random(seed); C=np.zeros((H*S,W*S,4),'float32')
    def lay(P,col,a=1.0,box=None):
        P=np.array(P,'float32')*S; x0,y0=np.maximum(np.floor(P.min(0)).astype(int)-3,0); x1,y1=np.minimum(np.ceil(P.max(0)).astype(int)+4,[W*S,H*S])
        if x1<=x0 or y1<=y0: return
        m=np.zeros((y1-y0,x1-x0),'uint8'); cv2.fillPoly(m,[((P-[x0,y0])*16).astype('int32')],255,cv2.LINE_AA,4); put(x0,y0,m.astype('float32')/255*a,col)
    def put(x0,y0,m,col):
        h,w=m.shape; D=C[y0:y0+h,x0:x0+w]; m=m[...,None]; c=np.asarray(col,'float32') if not callable(col) else col(x0,y0,w,h); D[...,:3]=D[...,:3]*(1-m)+c*m; D[...,3:]=D[...,3:]*(1-m)+m
    def stroke(P,w0,w1,col,a=1.0):
        P=np.array(P,'float32'); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-6; N=np.stack([-T[:,1],T[:,0]],1); w=np.linspace(w0,w1,len(P))[:,None]/2; lay(np.vstack([P+N*w,(P-N*w)[::-1]]),col,a)
    def feather(x,y,ang,L,wd,curl,shade,tip=.8,barbs=True):
        n=20; sp=[]; a=ang; px,py=x,y
        for i in range(n+1): sp.append((px,py)); a+=curl/n*(.4+1.2*i/n); px+=math.cos(a)*L/n; py+=math.sin(a)*L/n
        sp=np.array(sp); T=np.gradient(sp,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.stack([-T[:,1],T[:,0]],1); u=np.linspace(0,1,n+1)
        prof=np.minimum(1,(u*5+.28))*np.where(u>tip-.25,np.clip(1-((u-(tip-.25))/(1.25-tip))**2.1,0,1),1)
        wa,wb=prof*wd*.42,prof*wd*.62; cut=[(R.randint(7,n-4),R.choice([0,1]),R.uniform(.25,.6)) for _ in range(R.choice(ragged))]
        for i,s,d in cut:
            w=wa if s==0 else wb; w[i]*=1-d; w[i+1]*=1-d*.35
        A=sp+N*wa[:,None]; B=sp-N*wb[:,None]; poly=np.vstack([A,B[::-1]]); ln=pal['line']
        cen=poly.mean(0); lay(poly+np.array([1.5,7]),pal['cast'],.3)
        T2=np.gradient(poly,axis=0); T2/=np.linalg.norm(T2,axis=1,keepdims=True)+1e-6; N2=np.stack([-T2[:,1],T2[:,0]],1); sg=1 if ((poly+N2-cen)**2).sum()>((poly-N2-cen)**2).sum() else -1; lay(poly+N2*sg*1.7,ln)
        dx,dy=math.cos(ang),math.sin(ang); base,mid,end=[np.array(pal[k],'float32')*shade for k in('base','mid','end')]
        def grad(x0,y0,w,h):
            yy,xx=np.mgrid[y0:y0+h,x0:x0+w].astype('float32')/S; v=np.clip(((xx-x)*dx+(yy-y)*dy)/L,0,1)[...,None]; c=np.where(v<.45,base+(mid-base)*(v/.45),mid+(end-mid)*((v-.45)/.55)); return np.clip(c,0,255)
        lay(poly,grad)
        lay(np.vstack([sp,(sp-N*wb[:,None]*.96)[::-1]]),pal['under'],pal['ua'])          # the vane that lies under is in shadow
        if barbs:
            for i in range(3,n-1):
                if R.random()<.62:
                    for s,w in((1,wa),(-1,wb)):
                        if R.random()<.6: q=sp[i]; e=q+N[i]*s*w[i]*R.uniform(.55,.95)+T[i]*w[i]*1.1; stroke([q,(q+e)/2+T[i]*1.2,e],1.0,.3,pal['barb'],.5)
        if barbs and pal['rim'] is not None: stroke(A[3:-2]-N[3:-2]*1.6,.6,2.6,pal['rim'],.9)
        stroke(sp[:-3],2.3,.6,pal['shaft'])
    # the arm of the wing: shoulder, elbow, wrist, tip of the hand
    J=np.array([(RX,RY),(830,205),(670,118),(540,92),(440,120)],'float32'); t=np.linspace(0,1,61)
    k=np.linspace(0,1,len(J)); arm=np.stack([np.polyval(np.polyfit(k,J[:,i],4),t) for i in(0,1)],1); at=lambda u:arm[int(round(np.clip(u,0,1)*60))]
    deg=math.radians; NP=11; NS=11
    for i in range(NS):          # secondaries, from the body outwards
        u=i/(NS-1); p=at(.06+u*.56); feather(p[0],p[1]+10,deg(97+u*36+R.uniform(-2,2)),195+u*150+R.uniform(-12,12),40,deg(20),.86+.08*u)
    for i in range(NP):          # primaries, the long hand
        u=i/(NP-1); p=at(.64+u*.36); feather(p[0],p[1]+4,deg(136+u*42+R.uniform(-1.5,1.5)),365+math.sin(u*2.5)*95-u*85+R.uniform(-10,10),39,deg(15-u*24),.93+.07*u,tip=.74)
    for i in range(17):          # greater coverts
        u=i/16; p=at(.03+u*.95); feather(p[0],p[1]+3,deg(98+u*70+R.uniform(-3,3)),118+u*48+R.uniform(-8,8),31,deg(14),.95+.04*u)
    for i in range(21):          # lesser coverts
        u=i/20; p=at(.01+u*.97); feather(p[0],p[1]-4,deg(108+u*66+R.uniform(-4,4)),62+u*20+R.uniform(-5,5),25,deg(10),1.0,barbs=False)
    for i in range(27):          # the small ones over the bone
        u=i/26; p=at(u*.99); feather(p[0]+3,p[1]-12+5*u,deg(135+u*42+R.uniform(-6,6)),36+R.uniform(-3,4),19,deg(4),1.02,barbs=False)
    stroke(arm-[0,14],7,3,pal['line']); stroke(arm-[0,13.2],3.6,1.2,pal['bone'])
    for u in(.0,.62,1): p=at(u)-[0,14]; f=1 if u==.62 else .6; lay([(p[0]-13*f,p[1]+7*f),(p[0]-3*f,p[1]-34*f),(p[0]+15*f,p[1]+7*f)],pal['line']); lay([(p[0]-8*f,p[1]+5*f),(p[0]-3*f,p[1]-22*f),(p[0]+9*f,p[1]+5*f)],pal['claw'])
    im=cv2.resize(C,(W,H),interpolation=cv2.INTER_AREA); a=im[...,3:]; im[...,:3]=np.where(a>.004,im[...,:3]/np.maximum(a,.004),0) if False else im[...,:3]/np.maximum(a,.004)
    im=Image.fromarray(np.dstack([im[...,:3].clip(0,255),a*255]).astype('uint8')); b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(b); K=560/im.width; im=im.convert('RGBa').resize((560,round(im.height*K)),Image.LANCZOS).convert('RGBA'); im.save(OUT+name+'.webp',quality=93,method=6)
    return im,{'size':[im.width,im.height],'root':[round((RX-b[0])*K),round((RY-b[1])*K)],'len':round((RX-b[0])*K)}
WHITE=dict(line=(26,18,38),base=(176,166,204),mid=(240,238,250),end=(255,255,255),under=(150,140,190),ua=.24,barb=(120,108,156),shaft=(92,80,124),rim=None,bone=(250,248,255),claw=(214,40,58),cast=(40,24,70))
BLACK=dict(line=(5,2,8),base=(22,16,32),mid=(48,39,64),end=(26,18,34),under=(6,3,12),ua=.45,barb=(104,90,130),shaft=(150,34,50),rim=(196,34,54),bone=(118,104,142),claw=(222,44,62),cast=(0,0,0))
if __name__=='__main__':
    f=OUT+'final.js'; M=json.loads(re.search(r'\{.*\}',open(f).read(),re.S).group(0)); w,M['wingw']=wing('wingw',WHITE,5,[0,0,0,1]); k,M['wingk']=wing('wingk',BLACK,9,[0,0,1])
    open(f,'w').write('// made by tools/finalparts.py and tools/finalwings.py\nwindow.FINALART = '+json.dumps(M)+';\n')
    s=Image.new('RGB',(2000,460),(104,78,140)); s.paste(w,(10,10),w); s.paste(k,(1000,10),k); s.save('E:/ArtTools/devil-frames/final/wings.jpg'); print(M['wingw'],M['wingk'])
