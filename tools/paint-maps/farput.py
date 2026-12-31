# farput.py region.png world.png : the two far paintings of the last scene (js/worldzoom.js) into art/far. Region: soft edge, so it melts into the world.
import sys,os
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
H=os.path.dirname(os.path.abspath(__file__))+'/'; O=H+'../../art/far/'; os.makedirs(O,exist_ok=True)
def big(f): i=Image.open(H+f).convert('RGB'); return i.resize((i.width*2,i.height*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,70,2))
r=big(sys.argv[1]); w,h=r.size; y,x=np.mgrid[0:h,0:w]; d=np.maximum(np.abs(x/w*2-1),np.abs(y/h*2-1)); n=np.hypot(x/w*2-1,y/h*2-1); a=np.clip((1.0-np.maximum(d,n*.86))/.34,0,1); a=a*a*(3-2*a)
r.putalpha(Image.fromarray((a*255).astype('uint8'))); r.save(O+'region.webp',quality=86); big(sys.argv[2]).save(O+'world.webp',quality=86); print({f:os.path.getsize(O+f)//1024 for f in os.listdir(O)},'KB')
