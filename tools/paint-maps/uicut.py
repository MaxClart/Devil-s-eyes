# uicut.py page.png brush.png : makes art/ui/page.png and brush0..3.png for js/inkui.js from the two paintings
import sys,os
import numpy as np
from PIL import Image
from scipy import ndimage as N
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/ui/'); os.makedirs(O,exist_ok=True)
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype('float32'); H,W=a.shape[:2]
mid=np.median(a[H//3:2*H//3,W//3:2*W//3].reshape(-1,3),axis=0); a=np.clip(a*(np.array([243,238,232])/mid),0,255)
# the middle must be quiet paper: whatever was drawn there fades out
y,x=np.mgrid[0:H,0:W]; d=np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y))/H; k=np.clip((d-.17)/.07,0,1)[...,None]; soft=np.stack([N.gaussian_filter(a[...,i],40) for i in range(3)],-1); paper=np.clip(soft*.25+np.array([243,238,232])*.75+np.random.default_rng(3).normal(0,1.6,(H,W,1)),0,255)
Image.fromarray((a*(1-k)+paper*k).astype('uint8')).save(O+'page.png')
b=np.asarray(Image.open(sys.argv[2]).convert('L')).astype('float32'); h=b.shape[0]; al=np.clip((225-b)/150,0,1); rows=al.sum(1); lab,n=N.label(N.gaussian_filter1d(rows,6)>rows.max()*.12); L=sorted(N.find_objects(lab),key=lambda s:-(s[0].stop-s[0].start))[:4]
for i,(s,) in enumerate(sorted(L,key=lambda s:s[0].start)):
    m=al[s]; c=np.where(m.sum(0)>1.5)[0]; m=m[:,c[0]:c[-1]+1]; o=np.zeros(m.shape+(4,),'uint8'); o[...,:3]=(14,10,14); o[...,3]=m*255; Image.fromarray(o).save(O+f'brush{i}.png'); print(i,m.shape)
