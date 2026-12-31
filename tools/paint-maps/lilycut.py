# lilycut.py : flowers painted on black (ink-ui-lily1/2.png) become art/ui/lily0/1.webp, brightness turned into alpha
import os,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/'
for i in (1,2):
    f=H+f'ink-ui-lily{i}.png'
    if not os.path.exists(f): continue
    a=np.asarray(Image.open(f).convert('RGB')).astype('float32')/255; bg=np.median(np.concatenate([a[:20].reshape(-1,3),a[-20:].reshape(-1,3)]),axis=0); b=np.clip(a-bg-.02,0,1); m=b.max(-1); al=np.clip(m*2.6,0,1)
    h,w=al.shape; y,x=np.mgrid[0:h,0:w]; d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/h; al*=np.clip(d/.06,0,1)
    c=np.where(al[...,None]>.02,np.clip(a/np.maximum(al[...,None],.35),0,1),a); o=(np.dstack([c,al])*255).astype('uint8'); Image.fromarray(o).save(H+f'../../art/ui/lily{i-1}.webp',quality=92); print(i,bg,al.mean())
