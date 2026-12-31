# wipe(cutout png, new name, polygons in tenths to remove, (other cutout, box) to patch from): saves a finished see-through cut-out the packer takes as it is
import numpy as np,cv2
from PIL import Image
S='C:/Users/rekvi/AppData/Local/Temp/claude/s/443711384077/scratchpad/'; L='E:/ArtTools/devil-frames/lyc/'
def wipe(src,out,polys=(),fill=None):
    a=np.asarray(Image.open(S+src).convert('RGBA')).astype('float32').copy(); h,w=a.shape[:2]
    for box in (fill[1:] if fill else ()): b=np.asarray(Image.open(S+fill[0]).convert('RGBA').resize((w,h))).astype('float32'); x0,y0,x1,y1=[v/10 for v in box]; k=(slice(int(y0*h),int(y1*h)),slice(int(x0*w),int(x1*w))); a[k]=b[k]
    for v in polys: m=np.zeros((h,w),'uint8'); cv2.fillPoly(m,[np.round(np.array(list(zip(v[::2],v[1::2])))/10*[w,h]).astype('int32')],1); a[...,3][m>0]=0
    n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype('uint8'),connectivity=8); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>.01*st[1:,4].max()]); a[...,3]*=cv2.dilate(keep.astype('uint8'),np.ones((5,5)))>0; Image.fromarray(a.clip(0,255).astype('uint8')).save(L+out+'.png')
