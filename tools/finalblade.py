"""Auren's final form: her blade, the angelic sword: a very long slim katana, white edge, violet temper line, black back, two swept angel wings and a halo ring at the guard.
python tools/finalblade.py   -> art/char/final/blade.webp (3 px per game px) and blade-hi.webp (8, close views); ribbons, light and glow are live in js/aurenfinal.js, the grip at (OX, OY); it points right, the cutting edge down."""
import os, math, random, numpy as np, cv2
from PIL import Image
S=14; OX,OY,W,H=48,46,228,88; R=random.Random(4); C=np.zeros((H*S,W*S,4),'float32'); yy,xx=np.mgrid[:H*S,:W*S].astype('float32'); X=xx/S-OX; Yv=yy/S-OY
FULL=(C,X,Yv); O0=[0,0]; P=lambda p:(((np.array(p,'float32')+[OX,OY])*S-O0)*16).astype('int32')
def window(p=None,pad=3):      # work on a small piece of the picture only (None: all of it)
    global C,X,Yv,O0
    C,X,Yv=FULL; O0=[0,0]
    if p is None: return
    q=(np.array(p)+[OX,OY])*S; a=np.maximum(q.min(0)-pad*S,0).astype(int); b=(q.max(0)+pad*S).astype(int); k=np.s_[a[1]:b[1],a[0]:b[0]]; C,X,Yv=C[k],X[k],Yv[k]; O0=[int(a[0]),int(a[1])]
def mask(p): m=np.zeros(X.shape,'uint8'); cv2.fillPoly(m,[P(p)],255,cv2.LINE_AA,4); return m.astype('float32')/255
def put(m,col,a=1.0): m=(m*a)[...,None]; C[...,:3]=C[...,:3]*(1-m)+np.asarray(col,'float32')*m; C[...,3:]=C[...,3:]*(1-m)+m
def grow(m,d): r=int(d*S); return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
def cut(p,pad):      # the small piece of the current picture round some points: its slices and corner
    q=(np.array(p,'float32')+[OX,OY])*S-O0; h,w=X.shape; a=np.clip(q.min(0)-pad*S-3,0,[w,h]).astype(int); b=np.clip(q.max(0)+pad*S+4,0,[w,h]).astype(int); return np.s_[a[1]:b[1],a[0]:b[0]],a
def piece(p,k,a): m=np.zeros(X[k].shape,'uint8'); m.size and cv2.fillPoly(m,[P(p)-(a*16).astype('int32')],255,cv2.LINE_AA,4); return m.astype('float32')/255
def lay(k,m,col,a=1.0):
    D=C[k]; m=(m*a)[...,None]; col=np.asarray(col,'float32'); col=col[k] if col.ndim==3 else col; D[...,:3]=D[...,:3]*(1-m)+col*m; D[...,3:]=D[...,3:]*(1-m)+m
def shape(p,col,line=.62,ink=(8,4,14)):
    k,a=cut(p,line); m=piece(p,k,a); full=np.zeros(X.shape,'float32')
    if m.size: lay(k,grow(m,line),ink); lay(k,m,col); full[k]=m
    return full
def dot(x_,y_,r_,col,clip=None):
    k,a=cut([(x_,y_)],r_+.2); m=np.clip((r_-np.hypot(X[k]-x_,Yv[k]-y_))*S,0,1); lay(k,m if clip is None else m*clip[k],col)
def stroke(p,w0,w1,col,a=1.0,clip=None):
    p=np.array(p,'float32'); t=np.gradient(p,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-6; n=np.stack([-t[:,1],t[:,0]],1); w=np.linspace(w0,w1,len(p))[:,None]/2; q=np.vstack([p+n*w,(p-n*w)[::-1]]); k,o=cut(q,.1); m=piece(q,k,o)
    if m.size: lay(k,m if clip is None else m*clip[k],col,a)
ramp=lambda v,s,c:np.stack([np.interp(v,s,[k[i] for k in c]) for i in range(3)],-1)
INK=(20,12,28); curve=lambda a:-13.5*np.clip((a-10)/165,0,None)**2
x=np.linspace(8,176,500); q=(x-8)/168; mid=curve(x); wd=6.7-1.8*q; tipk=np.clip((q-.93)/.07,0,1); s=mid-wd/2; e=mid+wd/2-tipk**1.5*wd
m=mask([(a,b) for a,b in zip(x,s)]+[(a,b) for a,b in zip(x[::-1],e[::-1])]); put(grow(m,.52),INK)
sy=np.interp(X,x,s); v=np.clip((Yv-sy)/np.interp(X,x,wd),0,1); wave=.05*np.sin(X*.30)+.028*np.sin(X*.83+1)+.012*np.sin(X*2.1)
w1=.535+.055*np.sin(X*.30)+.03*np.sin(X*.83+1)+.014*np.sin(X*2.1); hue=np.zeros(X.shape+(3,),'float32')+(247,245,250)
def wash(edge,soft,col): global hue; k_=np.clip((edge-v)/soft+.5,0,1)[...,None]; hue=hue*(1-k_)+np.asarray(col,'float32')*k_
wash(w1+.13,.05,(206,192,228)); wash(w1,.03,(132,82,206)); wash(w1*.5+.17,.03,(88,48,152)); wash(np.full_like(v,.34),.02,(26,17,36)); wash(np.full_like(v,.10),.03,(62,48,80)); put(m,hue)
at=lambda u,k:(float(np.interp(u,q,x)),float(np.interp(u,q,s)+k*np.interp(u,q,wd)))
stroke([at(u,.11) for u in np.linspace(.01,.93,120)],.22,.12,(176,140,236),.95,m); stroke([at(u,.335) for u in np.linspace(.0,.94,120)],.2,.15,INK,1,m); stroke([at(.93,.34),at(.937,.7),at(.931,1)],.22,.22,(120,90,170),1,m)
for u in np.arange(.0,.93,.0052):
    j_=R.uniform(-.002,.002); L_=R.uniform(.05,.15); stroke([at(u+j_,.33),at(u+j_+.004,.33+L_*.6),at(u+j_+.010,.33+L_)],.24*R.uniform(.7,1.2),.05,INK,1,m)
for u in np.arange(.01,.90,.021): L_=R.uniform(.02,.05); k_=R.uniform(.86,.93); stroke([at(u,k_),at(u+L_*.5,k_-.012),at(u+L_,k_-.006)],.13,.04,(110,96,134),.9,m)
# engraving: a lycoris vine grows from the guard along the pale steel, thinner and thinner; sparks of light sit on the temper line
VI=(44,22,74); VL=(96,58,150); kk=.755
vine=[at(u,kk+.085*math.sin(u*46)*(1-u*.6)) for u in np.linspace(.035,.74,260)]; stroke(vine,.34,.1,VI,.95,m)
def lily(cx,cy,sz,ang,clip,cl=VI,cd=VL):
    for z in range(6):
        a=ang+(z-2.5)*.62; t=np.linspace(0,1,14); bend=a+(1 if z>2.5 else -1)*2.0*t**2; px=cx+np.cumsum(np.cos(bend))*sz/14; py=cy+np.cumsum(np.sin(bend))*sz/14; stroke(np.stack([px,py],1),.34*sz/2.2,.08,cl if z%2 else cd,1,clip)
    for z in range(5): a=ang+(z-2)*.42; stroke([(cx,cy),(cx+math.cos(a)*sz*.9,cy+math.sin(a)*sz*.8),(cx+math.cos(a)*sz*1.35,cy+math.sin(a)*sz*.95)],.12,.07,cl,1,clip); dot(cx+math.cos(a)*sz*1.38,cy+math.sin(a)*sz*.97,.13,cl,clip)
for n_,u in enumerate((.085,.17,.262,.36,.465,.575,.685)):
    c0=at(u,kk+.085*math.sin(u*46)*(1-u*.6)); up=1 if n_%2 else -1; lily(c0[0],c0[1],2.95-1.9*u,-.35*up,m)
for u in np.linspace(.05,.72,26):
    c0=np.array(at(u,kk+.085*math.sin(u*46)*(1-u*.6))); up=1 if int(u*1000)%2 else -1; l_=1.5*(1-u*.6); stroke([c0,c0+[l_*.5,up*l_*.34],c0+[l_,up*l_*.2]],.36*(1-u*.5),.06,(138,88,216),.95,m)
for u in np.linspace(.03,.92,70): c0=at(u+R.uniform(-.005,.005),.47+R.uniform(-.05,.07)); dot(c0[0],c0[1],R.uniform(.06,.17),(255,255,255),m)
stroke([at(u,.22) for u in np.linspace(.02,.90,140)],.55,.3,(8,4,16),1,m); stroke([at(u,.27) for u in np.linspace(.02,.90,140)],.16,.08,(206,176,250),1,m)      # the groove in the black back
for u in np.arange(.05,.62,.034): a_,b_=at(u,.225),at(u+.012,.225); stroke([a_,b_],.26,.1,(186,132,255),1,m)      # violet runes in the groove
stroke([at(u,.965) for u in np.linspace(.0,.93,140)],.3,.2,(255,255,255),1,m); stroke([at(u,.90) for u in np.linspace(.02,.90,120)],.12,.08,(172,156,206),.9,m)
# handle: slim, gently curved the other way, silk wrap with small diamonds
hx=np.linspace(-41,4,90); yh=lambda a:-.0030*(np.asarray(a)-5)**2; hw=lambda a:1.75+.25*np.abs((np.asarray(a)+18)/22)**2; h=shape([(a,yh(a)-hw(a)) for a in hx]+[(a,yh(a)+hw(a)) for a in hx[::-1]],ramp(np.clip((Yv-yh(X))/3.6+.5,0,1),[0,.35,1],[(252,250,255),(222,212,240),(150,132,186)]),.34,INK)
for a in np.arange(-41,4,3.1):
    for d in(1,-1): stroke([(a,yh(a)-d*2.2),(a+1.55,yh(a+1.55)),(a+3.1,yh(a+3.1)+d*2.2)],1.15,1.15,INK,1,h); stroke([(a,yh(a)-d*2.2),(a+1.55,yh(a+1.55)),(a+3.1,yh(a+3.1)+d*2.2)],.8,.8,(74,42,126) if d>0 else (98,60,160),1,h)
g3=ramp(np.clip((Yv-yh(X))/5+.5,0,1),[0,.3,.55,1],[(255,255,255),(214,204,232),(120,102,154),(210,198,232)])
shape([(-41,yh(-41)-2.3),(-43.6,yh(-43)-2.5),(-45.6,yh(-44)),(-43.6,yh(-43)+2.5),(-41,yh(-41)+2.3)],g3,.32,INK); shape([(5,-2.7),(11.5,-3.1),(12.6,-.2),(11.5,2.9),(5,2.7)],g3,.32,INK)
for z in range(7): u=z/6; c0=np.array([-24+u*9,float(yh(-24+u*9))]); stroke([c0,c0+[-2.4+u*.6,-1.35+u*.4]],.75,.15,INK); stroke([c0,c0+[-2.3+u*.6,-1.25+u*.4]],.45,.1,(244,240,252)); stroke([c0,c0+[-2.4+u*.6,1.35-u*.4]],.75,.15,INK); stroke([c0,c0+[-2.3+u*.6,1.25-u*.4]],.45,.1,(206,196,226))
stroke([(-26,yh(-26)),(-19,yh(-19)),(-13.4,yh(-13.4))],.5,.2,INK); stroke([(-26,yh(-26)),(-19,yh(-19)),(-13.8,yh(-13.8))],.26,.1,(255,255,255))
def gemd(cx,cy,rx,ry,ink=.16):
    gr=np.abs(X-cx)/rx+np.abs(Yv-cy)/ry; put(np.clip((1+ink*2/min(rx,ry)-gr)*S*min(rx,ry)*.6,0,1),INK); f=np.where(X<cx,0,.3)+np.where(Yv<cy,0,.25)+.25*gr; put(np.clip((1-gr)*S*min(rx,ry)*.6,0,1),ramp(f,[0,.3,.6,.85],[(232,206,255),(164,96,252),(108,44,206),(62,18,132)])); stroke([(cx-rx*.45,cy-ry*.2),(cx-rx*.1,cy-ry*.62)],.05*(rx+ry)+.08,.06,(255,255,255))
gemd(-43.3,float(yh(-43.3)),1.0,1.35); stroke([(-41.2,yh(-41)-2.2),(-41.2,yh(-41)+2.2)],.35,.35,(120,84,178)); stroke([(4.9,-2.5),(4.9,2.5)],.5,.5,(74,42,126))
for d_ in(-1,1): stroke([(12.2,-.1),(10.4,d_*1.0),(8.6,d_*2.2)],.2,.12,(104,70,160)); stroke([(10.6,-.1),(9.4,d_*.8),(8.4,d_*1.4)],.16,.1,(150,120,200))
# the wings: bone sweeps up and back, feathers stream forward along the blade
WH=dict(f=[(168,152,204),(243,241,248),(253,252,255),(222,208,246)],a=(196,186,214),s=(38,24,56),b=(92,76,120),bone=(250,247,255),bs=(180,160,222)); BK=dict(f=[(14,9,20),(30,21,42),(40,28,56),(76,48,120)],a=(16,10,24),s=(150,124,190),b=(108,86,146),bone=(48,34,70),bs=(150,110,214))
def wing(d,sc,K=WH,back=0):
    B=np.array([(5.5,2.2),(1.5,7.5),(-1.0,14),(.5,21),(5,26)],'float32')*[1,sc]; B=B if not back else np.array([(6,2.0),(8.5,6.0),(9,10.5),(7.5,15),(4,18.5)],'float32')*[1,sc]; k=np.linspace(0,1,5); bone=lambda u:np.array([np.interp(u,np.linspace(0,1,50),nd1(np.interp(np.linspace(0,1,50),k,B[:,i]))) for i in(0,1)])
    for n,L0,L1,w0,lift,a0,a1 in((12,15,33,3.0,0,16,52),(11,10,19,2.5,.4,20,58),(10,6,11,2.0,.7,24,64),(10,3.6,6,1.6,.9,30,74)):
        for z in range(n):
            u=z/(n-1); b=bone(.04+.96*u); an=math.radians(180-(a0+14+(a1-a0)*u) if back else a0+(a1-a0)*u); L=(L0+(L1-L0)*u**.8)*sc; t=np.linspace(0,1,24); bd=an-(-1 if back else 1)*.42*t*(1-.3*u); L*=.86 if back else 1; px=b[0]+lift*(-.4 if back else .4)+np.cumsum(np.cos(bd))*L/24; py=(b[1]+np.cumsum(np.sin(bd))*L/24)*d
            w=w0*sc*np.minimum(1,t*5+.35)*np.clip(1-t**3.2,0,1)**.8/2; c=np.stack([px,py],1); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-6; N=np.stack([-T[:,1],T[:,0]],1)*d
            P2=np.vstack([c+N*w[:,None]*.8,(c-N*w[:,None]*1.2)[::-1]]); window(P2); dd=np.clip(((X-b[0])*math.cos(an)+(Yv*d-b[1])*math.sin(an))/L,0,1); fm=shape(P2,ramp(dd,[0,.30,.80,1],K['f']),.27+.12*(z%3==0),INK); stroke(c-N*w[:,None]*.62,.1,.55*w0/2.4,K['a'],.45,fm); stroke(c[:-3],.2,.08,K['s'],1,fm)
            if lift<.3:
                for y_ in range(7+z%3,19,4):
                    for sg in(1,-1):
                        if sg<0 or R.random()<.15: stroke([c[y_]-N[y_]*w[y_]*(1.15 if sg<0 else -.75),c[y_]-N[y_]*w[y_]*(.62 if sg<0 else -.35)+T[y_]*.35*sc],.17,.05,K['b'],1,fm)
    window(); bb=[bone(u)*[1,d] for u in np.linspace(0,1,40)]; stroke(bb,3.0,1.0,INK); stroke(bb,2.35,.55,K['bone']); stroke([b+np.array([.35,0]) for b in bb[3:]],.5,.15,K['bs'])
nd1=lambda a:np.convolve(np.pad(a,6,mode='edge'),np.hanning(13)/np.hanning(13).sum(),mode='valid')
wing(1,.80,BK,1); wing(-1,.92,BK,1); wing(1,.8); wing(-1,.92)
for d_,k_ in((1,.8),(-1,.92)): gemd(-.6,d_*14*k_,.85,1.25)
# halo ring and gem on the guard
def ring(cx,cy,rx,ry,w,col,ink=.3):
    r=np.hypot((X-cx)/rx,(Yv-cy)/ry); k=(rx+ry)/2; put(np.clip((w/2+ink-np.abs(r-1)*k)*S/1.6,0,1),INK); put(np.clip((w/2-np.abs(r-1)*k)*S/1.6,0,1),col)
for z in range(12):
    a=z/12*2*math.pi+.26; l_=2.6 if z%3==1 else 1.5; q0=np.array([6+3.5*math.cos(a),6.7*math.sin(a)]); dr=np.array([math.cos(a)*.8,math.sin(a)]); dr/=np.hypot(*dr)
    if abs(math.sin(a))>.45: stroke([q0,q0+dr*(l_+.5)],1.15,.2,INK); stroke([q0,q0+dr*l_],.7,.1,(244,238,255))
ring(6,0,3.4,6.7,1.25,g3); ring(6,0,3.4,6.7,.28,(134,88,206),0); ring(6,0,2.6,5.3,.3,(236,228,250),.14)
for a in np.linspace(0,2*math.pi,9)[:-1]+.39: stroke([(6+2.5*math.cos(a),5.2*math.sin(a)),(6+1.6*math.cos(a+.35),3.6*math.sin(a+.35)),(6+1.3*math.cos(a+.1),2.9*math.sin(a+.1))],.3,.12,(222,210,244))
gr=np.abs(X-6)/2.1+np.abs(Yv)/4.6; put(np.clip((1.16-gr)*S*1.4,0,1),INK); gm=np.clip((1-gr)*S*1.4,0,1); fac=np.where(X<6,0,.3)+np.where(Yv<0,0,.25)+.25*gr; put(gm,ramp(fac,[0,.3,.6,.85],[(226,196,255),(160,92,250),(108,44,206),(62,18,132)])); stroke([(4.7,-1.6),(5.7,-3.4)],.4,.15,(255,255,255))
a=C[...,3:]; Image.fromarray(np.dstack([(C[...,:3]/np.maximum(a,.004)).clip(0,255),a*255]).astype('uint8')).save('E:/ArtTools/devil-frames/final/blade-big.png')
O=os.path.dirname(os.path.abspath(__file__))+'/../art/char/final/'; prem=np.dstack([C[...,:3].clip(0,255)*1.0,C[...,3:]*255])
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from reink import reink
z0=8; b0=cv2.resize(prem,(W*z0,H*z0),interpolation=cv2.INTER_AREA); al=b0[...,3:]/255; b0=Image.fromarray(np.dstack([(b0[...,:3]/np.maximum(al,.004)).clip(0,255),al*255]).astype('uint8')); b0=reink(b0,px=4.4,line=.62,calm=.6); prem=np.asarray(b0.convert('RGBa')).astype('float32')
for n_,z in(('blade',3),('blade-hi',8)):      # small for the fight, large for close views
    im=cv2.resize(prem,(W*z,H*z),interpolation=cv2.INTER_AREA); al=im[...,3:]/255; im=Image.fromarray(np.dstack([(im[...,:3]/np.maximum(al,.004)).clip(0,255),al*255]).astype('uint8')); im.save(O+n_+'.webp',quality=94,method=5)
t=Image.new('RGB',im.size,(92,62,132)); t.paste(im,(0,0),im); t.save('E:/ArtTools/devil-frames/final/blade-see.png')
