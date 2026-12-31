"""Contact sheet: contact.py out.jpg cols width pic pic ..."""
import sys
from PIL import Image
o,n,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[Image.open(p).convert('RGB') for p in sys.argv[4:]]; L=[i.resize((w,i.height*w//i.width),3) for i in L]; h=max(i.height for i in L); r=-(-len(L)//n); S=Image.new('RGB',(w*n,h*r))
for k,i in enumerate(L): S.paste(i,(k%n*w,k//n*h))
S.save(o,quality=88)
