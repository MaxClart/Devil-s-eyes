"""The girl in style B: cuts lyc/girlB.png (body, leg) and lyc/girl.png (sleeve) into the parts js/girldoll.js moves.
   python tools/girlparts.py E:/ArtTools/devil-frames ; then node tools/packfigures.js (same root) part.body part.bodybare part.sleeve part.fore part.leg"""
import json, os, sys, numpy as np, cv2
from PIL import Image, ImageDraw
R=sys.argv[1].rstrip('/')+'/'; F=R+'lyc/'; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../art/char/'); INK=(58,50,74)
def put(n,a,px,foot):
    o=R+'out/part.%s/'%n; os.makedirs(o,exist_ok=True); im=a if isinstance(a,Image.Image) else Image.fromarray(a.clip(0,255).astype('uint8')); im.save(o+'idle-0.png')
    json.dump({'name':'part.'+n,'px':px,'cell':list(im.size),'foot':[round(float(v),1) for v in foot],'frames':[{'p':'idle','i':0,'n':1,'by':'t','fps':1,'file':'idle-0.png'}]},open(o+'meta.json','w'))
def mask(sz,P,z=1,soft=.8):
    m=np.zeros((sz[1],sz[0]),'uint8'); cv2.fillPoly(m,[np.round(np.array(P)*np.array([sz[0],sz[1]])/10).astype('int32')],255); return cv2.GaussianBlur(m,(0,0),soft).astype('float32')/255
def warp(rgba,mx,my):
    p=rgba.astype('float32').copy(); p[...,:3]*=p[...,3:]/255; b=cv2.remap(p,mx.astype('float32'),my.astype('float32'),cv2.INTER_AREA if 0 else cv2.INTER_CUBIC,borderValue=(0,0,0,0)); a=b[...,3:]; b[...,:3]=np.where(a>1,b[...,:3]/np.maximum(a,1)*255,255); return b
def turn(rgba,p0,p1,at,s,size):  # p0 goes to `at`, the way p0->p1 becomes the x axis
    d=np.array(p1,float)-p0; an=np.arctan2(d[1],d[0]); y,x=np.mgrid[0:size[1],0:size[0]]; u=(x-at[0])/s; v=(y-at[1])/s; return warp(rgba,p0[0]+u*np.cos(an)-v*np.sin(an),p0[1]+u*np.sin(an)+v*np.cos(an))
def calm(c,k):  # ink and paper: less lavender, a touch more contrast
    g=c.mean(-1,keepdims=True); c=g+(c-g)*k; return np.clip((c-128)*1.05+133,0,255)
def firm(a,grow=3,k=1.9):  # she is seen small: her ink lines are made thicker and darker before that, skin and eyes stay
    c=a[...,:3]; v=c.min(-1); d=cv2.erode(v,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(grow,grow))); warm=np.clip((c[...,0]-c[...,2]-3)/8,0,1); warm=cv2.GaussianBlur(cv2.dilate(warm.astype('float32'),np.ones((7,7))),(0,0),2); t=(v*.35+d*.65)/255; q=np.clip(t,0,1)**k; n=np.stack([q*255*(1-.0)+(1-q)*52,q*255+(1-q)*44,q*255+(1-q)*70],-1); o=a.copy(); o[...,:3]=n*(1-warm[...,None])+c*warm[...,None]; return o
def shade(a,S):  # soft lavender shade, S = 0..1
    o=a.copy(); o[...,:3]=a[...,:3]*(1-S[...,None]*(1-np.array([198,193,222])/255)); return o
src=np.asarray(Image.open(F+'girlB.png').convert('RGB')).astype('float32'); H,W=src.shape[:2]; T=lambda *P:np.array(P,float)*[W/10,H/10]
Y,X=np.mgrid[0:H,0:W].astype('float32')
# ---- body: head, dress and the long hair behind her, without legs, floor hair, loose threads and the painted arm
flat=cv2.floodFill(cv2.cvtColor(src.astype('uint8'),cv2.COLOR_RGB2BGR),np.zeros((H+2,W+2),'uint8'),(5,5),(0,0,0),(5,5,5),(5,5,5),cv2.FLOODFILL_FIXED_RANGE|cv2.FLOODFILL_MASK_ONLY|(255<<8))[2][1:-1,1:-1]
keep=[(4.6,.3),(3.4,.4),(1.5,.9),(1.4,2.2),(1.7,3),(2.5,3.5),(2.68,4.2),(2.8,5.2),(2.72,6),(2.72,6.7),(2.62,7.3),(2.5,7.9),(2.2,8.5),(1.7,9.0),(2.5,8.72),(2.3,9.12),(2.95,8.6),(2.88,9.02),(3.4,8.35),(3.45,8.72),(3.8,7.75),(3.9,7.1),(4.2,7.2),(4.55,7.22),(5.0,7.24),(5.6,7.34),(6.3,7.28),(6.7,7.22),(6.72,7.05),(7.06,7.0),(6.93,6.5),(6.7,5.9),(6.38,5.2),(6.05,4.5),(6.0,3.35),(6.35,3.0),(6.5,2.75),(6.8,2.2),(6.8,1.5),(6.4,.9),(5.6,.5)]
c=src.copy()
D=mask((W,H),[(4.66,3.8),(5.02,3.78),(5.1,4.35),(5.0,4.62),(4.62,6.1),(4.22,6.02),(4.27,5.4),(4.42,4.6),(4.54,4.1)],soft=1.6)[...,None]; edge=np.clip((X/W*10-(4.62-(Y/H*10-3.8)*.19))/.42,0,1)[...,None]; cloth=np.array([232,231,240])*(1-edge)+np.array([251,250,253])*edge; c=c*(1-D)+cloth*D
L=c.clip(0,255).astype('uint8').copy()
def ink(P,w=2,col=INK,al=.85):
    global L
    P=np.array(P,float)*[W/10,H/10]; t=np.linspace(0,1,60)[:,None]; Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2]; z=4; M=Image.new('L',(W*z,H*z)); d=ImageDraw.Draw(M)
    for i,q in enumerate(Q): v=max(.5,w*np.sin(np.pi*(.1+.8*i/59)))*z/2; d.ellipse([q[0]*z-v,q[1]*z-v,q[0]*z+v,q[1]*z+v],fill=255)
    d.line([tuple(q*z) for q in Q],fill=255,width=int(w*z*.6)); M=np.asarray(M.resize((W,H),Image.LANCZOS)).astype('float32')[...,None]/255*al; L=(L*(1-M)+np.array(col)*M).clip(0,255).astype('uint8')
def rim(a,w=1.6,col=INK,al=.9):  # an ink line along the edge of a finished part
    m=(a[...,3]>120).astype('uint8'); z=4; h2,w2=m.shape; M=Image.new('L',(w2*z,h2*z)); d=ImageDraw.Draw(M)
    for q in cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
        q=q[:,0].astype(float); n=len(q)
        if n<30: continue
        q=np.stack([np.convolve(np.r_[q[-4:,j],q[:,j],q[:4,j]],np.ones(9)/9,'valid') for j in(0,1)],1); d.line([tuple(v*z+z/2) for v in q]+[tuple(q[0]*z+z/2)],fill=255,width=int(w*z),joint='curve')
    M=np.asarray(M.resize((w2,h2),Image.LANCZOS)).astype('float32')[...,None]/255*al; a=a.copy(); a[...,:3]=a[...,:3]*(1-M)+np.array(col)*M; a[...,3:]=np.maximum(a[...,3:],M*255); return a
ink([(4.64,3.8),(4.42,4.7),(4.18,6.1)],3); ink([(5.0,4.62),(4.86,5.3),(4.5,6.05)],2,(120,114,146)); ink([(4.88,4.7),(4.66,5.3),(4.36,6.0)],2,(120,114,146)); ink([(5.02,3.82),(5.12,4.1),(5.04,4.5)],2,(140,134,166)); ink([(5.03,4.56),(5.3,4.5),(5.55,4.46)],2,(120,114,146))
al=(flat==0).astype('uint8'); al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((3,3))); al=cv2.erode(al,np.ones((3,3))); al=cv2.GaussianBlur(al*255,(0,0),.7).astype('float32')*mask((W,H),keep)
skin=(c[...,0]-c[...,2]>4)[...,None]; rgb=np.where(skin,L,calm(L.astype('float32'),.62)); full=np.dstack([rgb,al])
# ends of the hair: a thin ink edge, so no cut shows
low=((Y>H*.735)&(X<W*.4))[...,None]; full=np.where(low,rim(full,1.5,(92,86,112)),full)
# from the picture to her size in the game: a big head on a small body, a wide skirt
yy=np.arange(H,dtype=float); s=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1)); Uy=8.5+(11.8-8.5)*s(395,455,yy); up=np.concatenate([[0],np.cumsum(1/Uy)]); up=up[-1]-up if 0 else up; gy=up[:-1]-np.interp(1100,yy,up[:-1])
Ux=8.5+(10.6-8.5)*s(400,480,yy)-(10.6-8.3)*s(520,850,yy); x0=386+29*s(385,470,yy)+22*s(600,860,yy); px=9; top=np.interp(0,[0],[0])+gy[int(.045*H)]; left,right=-36,24; w,h=int((right-left)*px),int((3-top)*px); vy=np.interp(top+np.arange(h)/px,gy,yy); vx=(left+np.arange(w)[None]/px)*np.interp(vy,yy,Ux)[:,None]+np.interp(vy,yy,x0)[:,None]; my=np.repeat(vy[:,None],w,1); foot=[-left*px,-top*px]
gyv,gxv=np.mgrid[0:h,0:w].astype('float32'); ux=gxv/px+left; uy=gyv/px+top; sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
SH=.75*sm(-6,-14,ux)*sm(-62,-50,uy)+.9*sm(-47,-56,uy)*(uy>-58)*sm(-14,-8,ux)+.5*sm(-24,-17,uy)+.55*sm(3,-9,ux)*sm(-50,-40,uy)*(ux>-12)+.55*sm(-12,-26,ux)*sm(-96,-70,uy)*(uy<-55)+.35*sm(-90,-62,uy)*sm(-8,-16,ux)*(uy<-55); SH=cv2.GaussianBlur(np.clip(SH,0,1).astype('float32'),(0,0),9)
finish=lambda a:rim(shade(firm(a),SH),4.6,(44,34,58),.95)
body=finish(warp(full,vx,my)); put('body',body,px,foot)
q=cv2.cvtColor(full[...,:3].astype('uint8'),cv2.COLOR_RGB2BGR); m=np.zeros((H,W),'uint8'); cv2.ellipse(m,(472,533),(17,24),0,0,360,255,-1); cv2.polylines(m,[np.round(T((5.18,3.58),(5.35,3.85),(5.62,4.3))).astype('int32')],False,255,9); bare=np.dstack([cv2.cvtColor(cv2.inpaint(q,m,6,cv2.INPAINT_TELEA),cv2.COLOR_BGR2RGB).astype('float32'),al]); put('bodybare',finish(warp(bare,vx,my)),px,foot)
nx,ny=16,24; a=body[...,3]; Z=json.loads(open(G+'girlrest.js').read().split('=',1)[1].rstrip().rstrip(';')); Z['grid']=[nx,ny]; Z['has']=[''.join('1' if a[max(0,j*h//ny-3):(j+1)*h//ny+3,max(0,i*w//nx-3):(i+1)*w//nx+3].max()>8 else '0' for i in range(nx)) for j in range(ny)]; Z['sway']=[-7,-13]; open(G+'girlrest.js','w').write('var GIRLREST = '+json.dumps(Z)+';\n')
# ---- leg: white stocking, lace sock and shoe
lm=mask((W,H),[(4.66,7.62),(5.3,7.62),(5.28,8.02),(5.4,8.06),(5.38,8.35),(5.42,8.5),(5.7,8.62),(6.1,8.68),(6.36,8.78),(6.36,8.9),(6.25,9.06),(5.5,9.07),(4.55,9.07),(4.5,8.95),(4.56,8.66),(4.6,8.55),(4.68,8.3),(4.55,8.05),(4.68,8.0)]); lc=calm(src.copy(),.5); pk=(src[...,0]-src[...,2]>8)[...,None]; lc=np.where(pk,np.maximum(lc,236),lc); leg=np.dstack([lc,lm*255]); k=.95; cw,ch=226,339; yv,xv=np.mgrid[0:ch,0:cw].astype('float32'); sx=(xv-100)/k+414; sy=(yv-318)/k+1101; cut=7.72*H/10; stretch=np.where(sy<cut,cut-(cut-sy)*.02,sy); leg=warp(leg,sx,stretch); leg[...,3]*=np.clip((yv-20)/4,0,1); leg=firm(leg,3,1.6); leg=rim(shade(leg,.8*np.clip((100-xv)/30,0,1)*(yv<205)+.55*(yv>285)),5.5,(44,34,58),.95); put('leg',leg,12,[107.5,70])
# ---- sleeve and forearm from the other picture of her, with a small closed hand
g=calm(np.asarray(Image.open(F+'girl.png').convert('RGB')).astype('float32'),.35); SP=[(4.6,5.35),(4.74,5.08),(4.98,4.97),(5.25,5.06),(5.44,5.33),(5.6,5.6),(5.75,5.9),(5.86,6.15),(5.3,6.3),(4.9,6.3),(4.54,6.2),(4.5,5.8),(4.5,5.55)]; FP=[(4.52,5.62),(5.0,5.4),(5.5,5.5),(5.8,5.92),(6.0,6.33),(6.12,6.52),(6.3,6.72),(6.2,6.88),(6.36,7.02),(6.24,7.2),(6.03,7.23),(5.6,7.2),(5.3,7.34),(4.95,7.33),(4.62,7.29),(4.68,7.17),(4.76,7.12),(4.54,6.98),(4.56,6.6),(4.65,6.4),(4.53,6.2)]
def limb(P,p0,p1,at,s,size):
    r=np.dstack([g,mask((W,H),P)*255]); a=firm(turn(r,T(p0)[0],T(p1)[0],at,s,size),3,1.5); yy2=np.mgrid[0:size[1],0:size[0]][0]; return rim(shade(a,.8*np.clip((yy2-at[1]-8)/40,0,1).astype('float32')),6,(44,34,58),.95)
put('sleeve',limb(SP,(5.0,5.2),(5.2,6.1),(50,90),160/112,(270,180)),14,[50,90])
fore=limb(FP,(5.05,5.6),(5.42,7.25),(42,84),134/203,(280,168)); z=4; hand=Image.new('RGBA',(280*z,168*z)); d=ImageDraw.Draw(hand); O=lambda p:(p[0]*z,p[1]*z); sk,ln=(255,246,242,255),(92,70,88,255)
def blob(P,w=4.6):
    n=len(P); Q=[]
    for i in range(n):
        a,b,c2=np.array(P[i-1]),np.array(P[i]),np.array(P[(i+1)%n]); A,B=(a+b)/2,(b+c2)/2
        Q+=[tuple(((1-t)**2*A+2*t*(1-t)*b+t*t*B)*z) for t in np.linspace(0,1,9)]
    d.polygon(Q,fill=sk); d.line(Q+Q[:1],fill=ln,width=int(w*z),joint='curve')
blob([(166,66),(192,60),(214,64),(226,78),(224,96),(208,106),(184,106),(166,100)])
for y in (74,85,96): blob([(204,y-6),(222,y-7),(232,y),(222,y+7),(204,y+6)],3)
blob([(180,60),(200,52),(214,56),(212,66),(196,70),(182,72)],3.6)
hand=hand.resize((280,168),Image.LANCZOS); fa=Image.fromarray(fore.clip(0,255).astype('uint8')); hand.alpha_composite(fa); put('fore',hand,14,[42,84])
print('body',w,h,foot,'top',round(top,1))
