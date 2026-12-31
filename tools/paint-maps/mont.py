import sys
from PIL import Image
L=sys.argv[2:]; o=Image.new('RGB',(1280,400*((len(L)+1)//2)))
for i,f in enumerate(L):
    m=Image.open(f).convert('RGB'); m.thumbnail((640,400)); o.paste(m,(640*(i%2),400*(i//2)))
o.save(sys.argv[1])
