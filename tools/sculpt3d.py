"""Sculpts the Devil's bones as solid shapes (distance fields) and packs the meshes into art/end/devil3d.js for js/film3d.js.
C:/ArtTools/dml/Scripts/python.exe tools/sculpt3d.py       Every vertex: position, normal, shade (0 = deep in a hollow .. 1 = open)."""
import numpy as np, base64, json, os
from skimage import measure
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','end','devil3d.js')
V=lambda *a: np.array(a,'float32')
def ln(q): return np.sqrt((q*q).sum(-1))
def ell(p,c,r,R=None):
    q=p-V(*c); q=q if R is None else q@R; r=V(*r); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-5)
def cap(p,a,b,r0,r1=None):
    r1=r0 if r1 is None else r1; a=V(*a); b=V(*b); ab=b-a; h=np.clip(((p-a)@ab)/(ab@ab),0,1); return ln(p-a-h[...,None]*ab)-(r0+(r1-r0)*h)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)          # a without b, soft edge
def rot(ax,an):
    c,s=np.cos(an),np.sin(an); return {'x':V([1,0,0],[0,c,-s],[0,s,c]),'y':V([c,0,s],[0,1,0],[-s,0,c]),'z':V([c,-s,0],[s,c,0],[0,0,1])}[ax]
def chain(p,P,r):
    d=None
    for i in range(len(P)-1): e=cap(p,P[i],P[i+1],r[i],r[i+1]); d=e if d is None else np.minimum(d,e)
    return d
def skull(p):
    m=p*V(1,1,1); a=np.abs(p[...,0]); q=np.stack([a,p[...,1],p[...,2]],-1)
    d=ell(p,(0,.62,-.2),(.74,.92,.92)); d=su(d,ell(p,(0,-.1,.3),(.52,.72,.5)),.22)
    d=su(d,cap(q,(.24,-.2,.7),(.74,-.02,.05),.1,.12),.12)                                    # cheek bones
    d=su(d,cap(q,(.06,.13,.80),(.66,.44,.42),.12,.13),.10)                                   # angry brow
    d=su(d,ell(p,(0,-.62,.46),(.37,.36,.34)),.16)                                            # upper jaw
    d=ss(d,ell(q,(.35,.0,.74),(.25,.19,.42),rot('z',.38)),.05)                               # eye sockets
    d=ss(d,ell(q,(.075,-.34,.82),(.08,.17,.3),rot('z',-.22)),.03)                            # nose
    d=ss(d,ell(p,(0,.82,.72),(.2,.33,.5)),.05)                                               # the hole of the torn eye
    d=ss(d,ell(q,(.98,-.0,.36),(.28,.36,.34)),.12); d=ss(d,ell(q,(.62,-.55,.42),(.26,.3,.4)),.1)
    for k in range(7): # grooves running out of the hole
        an=k/7*6.283+.2; d=ss(d,cap(p,(np.cos(an)*.2,.82+np.sin(an)*.33,.62),(np.cos(an)*.62,.82+np.sin(an)*.8,.28),.028,.006),.03)
    for i in range(6): # upper teeth
        t=(i+.5)/6.2*1.25; x,z=np.sin(t)*.36,.46+np.cos(t)*.32; L=(.34,.30,.42,.30,.26,.2)[i]; d=np.minimum(d,cap(q,(x,-.80,z),(x*.95,-.92-L,z+.04),.066,.008))
    return ss(d,ell(p,(0,-1.0,.36),(.26,.3,.3)),.05)
def jaw(p):
    q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1); d=chain(q,[(.62,-.32,.02),(.6,-.8,.02),(.42,-1.22,.4),(.0,-1.46,.78)],[.1,.12,.13,.17]); d=su(d,ell(p,(0,-1.5,.72),(.2,.16,.14)),.12)
    for i in range(6):
        t=(i+.4)/6.2*1.2; x,z=np.sin(t)*.35,.40+np.cos(t)*.36; L=(.28,.34,.4,.28,.24,.2)[i]; d=np.minimum(d,cap(q,(x,-1.34+.05*i,z),(x*.97,-1.24+.05*i+L,z+.03),.062,.008))
    return d
def lbone(p): # along +y, 0..1, thin waist, two knuckles at each end
    d=chain(p,[(0,0,0),(.02,.3,0),(-.01,.7,.01),(0,1,0)],[.075,.05,.048,.07]); 
    for y,k in ((0,1),(1,.9)): d=su(d,np.minimum(ell(p,(.055,y,0),(.072*k,.075,.075*k)),ell(p,(-.055,y,0),(.072*k,.075,.075*k))),.05)
    return d
def phal(p): # finger bone along +y
    d=chain(p,[(0,0,0),(0,.5,.02),(0,1,0)],[.17,.10,.14]); return su(d,np.minimum(ell(p,(0,0,0),(.21,.14,.2)),ell(p,(0,1,0),(.18,.12,.17))),.08)
def claw(p): return su(chain(p,[(0,0,0),(0,.35,.05),(0,.75,.0),(0,1.12,-.16)],[.17,.13,.075,.004]),ell(p,(0,0,0),(.2,.14,.2)),.08)
def palm(p): # wrist at 0, knuckles at y 1
    d=su(ell(p,(-.1,.08,0),(.2,.16,.13)),ell(p,(.14,.1,0),(.17,.15,.12)),.08)
    for i,x in enumerate((-.36,-.12,.13,.36)): d=su(d,chain(p,[(x*.5,.12,0),(x*.8,.55,.05),(x,1-.06*abs(i-1.3),.0)],[.075,.055,.085]),.03)
    return su(d,chain(p,[(-.16,.1,.02),(-.42,.42,.12)],[.08,.09]),.04)
def ribs(p): # chest, centre 0, about 2 tall
    q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1); d=chain(p,[(0,1.15,-.42),(0,.4,-.62),(0,-.5,-.58),(0,-1.2,-.35)],[.12,.13,.14,.13])
    for i in range(9): d=su(d,ell(p,(0,1.1-i*.28,-.5-.14*np.sin(i/8*3.14)),(.17,.1,.17)),.04)
    d=np.minimum(d,chain(p,[(0,.85,.5),(0,.2,.72),(0,-.3,.66)],[.12,.09,.05]))
    for i in range(7):
        y=.9-i*.27; w=(.55,.78,.92,.98,.96,.86,.7)[i]; P=[]; e=(1,1,1,1,1,.8,.55)[i]
        for k in range(9): t=k/8*np.pi*e; P.append((np.sin(t)*w+.04,y+.10-.36*np.sin(t*.5)**2-.05*i*(k/8)+.16*max(0,k/8-.75)*4*(i<5)*.6,-.55*np.cos(t)-.02+(.12 if k==8 else 0)))
        d=np.minimum(d,chain(q,P,[.055,.062,.07,.07,.068,.064,.06,.056,.05]))
    d=np.minimum(d,chain(q,[(.06,.95,.5),(.5,1.12,.42),(1.12,1.12,-.05)],[.075,.06,.09]))                     # collar bones
    return np.minimum(d,np.maximum(ell(q,(.68,.55,-.62),(.36,.62,.1),rot('z',.25)),-ell(q,(.72,.5,-.74),(.22,.42,.09),rot('z',.25)))) # shoulder blades
def blade(p):
    q=np.abs(p); d=np.maximum(np.maximum((q[...,0]*.92+(p[...,1]-.25)*.30-.24)/.97,(q[...,0]*.75-(p[...,1])*.62-.1)/.97),q[...,2]*1+q[...,0]*.42-.12+.06*np.clip(p[...,1]-.3,0,1)); return np.minimum(d,cap(p,(0,-.35,0),(0,.05,0),.07,.09))
def mesh(f,lo,hi,h):
    ax=[np.arange(a,b+h,h,'float32') for a,b in zip(lo,hi)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=np.concatenate([f(s) for s in np.array_split(g,8)]); v,t,n,_=measure.marching_cubes(D,0,spacing=(h,)*3); v=(v+V(*lo)).astype('float32')
    e=h*.6; N=np.stack([f(v+V(*d))-f(v-V(*d)) for d in ((e,0,0),(0,e,0),(0,0,e))],-1); N/=np.maximum(ln(N),1e-6)[:,None]
    sz=(V(*hi)-V(*lo)).max(); oc=np.zeros(len(v),'float32'); W=0
    for k,s in ((1,.035),(.8,.08),(.6,.15)): oc+=k*np.clip(f(v+N*s*sz*.5)/(s*sz*.5),0,1); W+=k
    if ((np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])*N[t[:,0]]).sum(-1)).mean()<0: t=t[:,::-1]
    return v,N,oc/W,t
M={}
for n,f,lo,hi,h in (('skull',skull,(-1.05,-1.45,-1.25),(1.05,1.65,1.1),.028),('jaw',jaw,(-.85,-1.8,-.2),(.85,-.1,1.1),.028),('lbone',lbone,(-.2,-.14,-.14),(.2,1.14,.14),.014),('phal',phal,(-.28,-.2,-.26),(.28,1.18,.26),.034),('claw',claw,(-.28,-.2,-.26),(.28,1.18,.26),.034),('palm',palm,(-.6,-.16,-.22),(.6,1.16,.3),.03),('ribs',ribs,(-1.35,-1.45,-.95),(1.35,1.35,.95),.036),('blade',blade,(-.5,-.5,-.2),(.5,1.5,.2),.022)):
    v,N,o,t=mesh(f,lo,hi,h); s=float(np.abs(v).max()); A=np.zeros((len(v),4),'int16'); A[:,:3]=np.round(v/s*32767); B=np.zeros((len(v),4),'int8'); B[:,:3]=np.round(N*127); B[:,3]=np.round(o*127); assert len(v)<65536,(n,len(v))
    M[n]=dict(s=s,n=len(t)*3,p=base64.b64encode(A.tobytes()).decode(),q=base64.b64encode(B.tobytes()).decode(),i=base64.b64encode(t.astype('uint16').tobytes()).decode()); print(n,len(v),len(t))
open(OUT,'w').write('window.DEVIL3D='+json.dumps(M)+';\n'); print(round(os.path.getsize(OUT)/1e6,2),'MB')
