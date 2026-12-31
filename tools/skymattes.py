"""Which parts of each backdrop are open sky, so that the moon hangs behind the towers. Writes art/sky/mattes.js.
Needs numpy, opencv, onnxruntime and depth-anything-v2-small as model.onnx: python3 tools/skymattes.py model.onnx [previews folder]
A new backdrop: add one line to P with the place of the moon, its size, and the depth where the sky starts (9 = no sky, the moon shows through the wall)."""
import numpy as np,cv2,os,sys,base64
import onnxruntime as ort
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');B=ROOT+'/art/bg/';PV=sys.argv[2] if len(sys.argv)>2 else None
net=ort.InferenceSession(sys.argv[1])
def depth(im):
  x=(cv2.resize(im,(924,518),interpolation=cv2.INTER_AREA)[:,:,::-1]/255.-[.485,.456,.406])/[.229,.224,.225]; d=net.run(None,{net.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('float32')})[0][0]; return (d-d.min())/(d.max()-d.min())
# the edges of the matte follow the edges of the painting
def guided(I,p,r=7,e=4e-4):
  b=lambda x:cv2.blur(x,(2*r+1,2*r+1)); mi,mp=b(I),b(p); a=(b(I*p)-mi*mp)/(b(I*I)-mi*mi+e); return np.clip(b(a)*I+b(mp-a*mi),0,1)
# name: x, y, r (of the height), depth threshold, softness, row-relative
P={'black-back-1':(.37,.34,.25,.16,.05,0),'black-back-2':(.25,.36,.24,.12,.05,0),'castle-back-1':(.727,.42,.25,.5,.08,0),'castle-back-2':(.31,.38,.25,.16,.06,0),'castle-back-3':(.32,.38,.25,.3,.06,0),
'cathedral-back-1':(.36,.33,.21,9,.05,0),'cathedral-back-2':(.34,.38,.25,.26,.05,0),'cathedral-back-3':(.5,.34,.25,.13,.04,0),'crypt-back-1':(.5,.36,.25,9,.05,0),'crypt-back-2':(.5,.3,.25,.36,.06,0),'crypt-back-3':(.5,.4,.25,9,.05,0),
'depths-back-2':(.64,.4,.25,.36,.1,0),'depths-back-3':(.49,.33,.24,.5,.1,0),'foundry-back-1':(.27,.34,.25,.12,.04,0),'foundry-back-2':(.23,.34,.24,.16,.05,0),'foundry-back-3':(.32,.4,.25,.2,.05,0),
'keep-back-1':(.5,.38,.25,9,.05,0),'keep-back-2':(.3,.38,.25,.2,.06,0),'keep-back-3':(.53,.34,.25,.22,.06,0),'larder-back-1':(.71,.5,.26,.4,.08,0),'larder-back-2':(.27,.38,.25,.28,.08,0),'larder-back-3':(.36,.4,.25,.32,.06,0),
'lycoris-back-1':(.5,.36,.27,.17,.04,0),'lycoris-back-2':(.5,.29,.25,.12,.05,1),'lycoris-back-3':(.5,.3,.25,.12,.04,1),'town-back-1':(.29,.28,.25,.1,.04,0),'town-back-2':(.29,.3,.25,.12,.05,0),'town-back-3':(.44,.32,.25,.1,.05,0),
'weald-back-1':(.55,.33,.25,.1,.04,0),'weald-back-2':(.33,.36,.25,.14,.05,0),'weald-back-3':(.5,.3,.25,.3,.06,0)}
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
MW,MH=896,512;out=[]
for k,(x,y,r,th,w,row) in P.items():
  im=cv2.imread(B+k+'.webp');ih,iw=im.shape[:2];s=cv2.resize(im,(MW,MH),interpolation=cv2.INTER_AREA).astype('float32')/255
  d=cv2.resize(depth(im).astype('float32'),(MW,MH),interpolation=cv2.INTER_CUBIC)
  if row: d=d-cv2.blur(np.percentile(d,12,axis=1).astype('float32')[:,None],(1,25))
  L=s.mean(2)
  if th<9: m=1-ss(th-w,th+w,d); 
  else: m=np.ones_like(L)*.75
  if th<9: m=ss(.12,.88,guided(L,m.astype('float32')))
  # ink drawn on the sky stays in front: darker than the air around it
  air=cv2.dilate(cv2.GaussianBlur(L,(0,0),2),np.ones((23,23)));air=cv2.GaussianBlur(air,(0,0),9);ink=ss(.62,.93,L/np.maximum(air,.02)) if k[:8] not in('foundry-','lycoris-') or k in('foundry-back-2','foundry-back-3','lycoris-back-2') else 1
  m=m*(.2+.8*ink) if th<9 else m*(.05+.95*ink)
  w8=cv2.imencode('.webp',(m*255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,62])[1].tobytes(); out.append(f"  '{k}.webp': [{x}, {y}, {r}, 'data:image/webp;base64,{base64.b64encode(w8).decode()}'],")
  if not PV: continue
  # preview
  Y,X=np.mgrid[0:MH,0:MW];R=np.hypot(X/MW*iw/ih-x*iw/ih,Y/MH-y);disc=1-ss(r-.004,r+.004,R);halo=np.exp(-np.maximum(R-r,0)*5)*(1-disc)
  n=s*np.array([.22,.13,.5]);c=np.array([.12,.13,.95])
  e=n*(1-(m*disc)[...,None])+(m*disc)[...,None]*c*(.75+.25*(1-R/r))[...,None]+(m*halo*.5)[...,None]*np.array([.05,.04,.7]);cv2.imwrite(f'{PV}/p_{k}.jpg',(np.clip(e,0,1)*255).astype('uint8'))
os.makedirs(ROOT+'/art/sky',exist_ok=True)
open(ROOT+'/art/sky/mattes.js','w').write("// For each backdrop: where the moon hangs (x, y, radius, in parts of the picture) and which parts of it are open sky (white). Made by tools/skymattes.py, do not edit by hand.\nvar SKYMATTE = {\n"+'\n'.join(out)+'\n};\n')
