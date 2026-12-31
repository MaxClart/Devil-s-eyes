# put.py area=file[,file] ...: scale to 1080p high, light sharpen, webp into art/bg, and write list.js
import sys,re,os,glob
from PIL import Image,ImageFilter
S=os.path.dirname(os.path.abspath(__file__)); D="art/bg/"
for a in sys.argv[1:]:
    b,fs=a.split('=')
    for f in glob.glob(D+b+"-back-*.webp"): os.remove(f)
    for i,f in enumerate(fs.split(',')):
        m=Image.open(f"{S}/{f}").convert("RGB"); m=m.resize((round(m.width*1280/m.height),1280),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,60,2))
        if f.startswith("ink-"): m=Image.blend(m,Image.new("RGB",m.size,(206,200,204) if b=='black' else (244,241,239)),.3)   # paper haze: the backdrop stays behind what is played on
        m.save(f"{D}{b}-back-{i+1}.webp",quality=88)
L=open(D+"list.js",encoding="utf8").read().split("var PAINTED")[0]; o={}
for f in sorted(os.listdir(D)):
    m=re.match(r"(\w+)-(back|mid|near|wall)-\d+\.webp",f)
    if m: o.setdefault(m[1],{}).setdefault(m[2],[]).append(f)
open(D+"list.js","w",encoding="utf8").write(L+"var PAINTED = {\n"+"".join(f"  {b}: {{ "+", ".join(f"{k}: {v}" for k,v in x.items())+" },\n" for b,x in o.items())+"};\n"); print(o)
