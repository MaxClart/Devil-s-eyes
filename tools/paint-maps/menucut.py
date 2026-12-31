# menucut.py : pictures painted on black (ink-ui-m-ZONE0/1.png) become art/ui/m-ZONE0/1.webp, the dark ground around them turned into alpha
import os,glob,re,numpy as np
from PIL import Image
from scipy import ndimage as N
H=os.path.dirname(os.path.abspath(__file__))+'/'
for f in sorted(glob.glob(H+'ink-ui-m-*.png')):
    n=re.search(r'ui-m-(\w+)\.png',f).group(1); a=np.asarray(Image.open(f).convert('RGB')).astype('float32')/255; bg=np.median(np.concatenate([a[:20].reshape(-1,3),a[-20:].reshape(-1,3)]),axis=0); m=np.clip(a-bg-.03,0,1).max(-1)
    al=np.clip(m*3,0,1); body=N.binary_closing(m>.05,iterations=3)|(N.binary_closing(m>.05,iterations=12)&(N.uniform_filter((m>.05).astype('float32'),41)>.42)); body=N.binary_opening(body,iterations=2); al=np.maximum(al,N.gaussian_filter(body.astype('float32'),2)*.93)
    h,w=al.shape; y,x=np.mgrid[0:h,0:w]; al*=np.clip(np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/h/.07,0,1)
    c=np.where((al>.02)[...,None],a/np.maximum(np.where(body,1,al)[...,None],.4),a).clip(0,1); Image.fromarray((np.dstack([c,al])*255).astype('uint8')).resize((768,768*h//w),Image.LANCZOS).save(H+f'../../art/ui/m-{n}.webp',quality=92); print(n,bg.round(2),round(float(al.mean()),2))
