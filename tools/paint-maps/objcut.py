# objcut.py NAME w h x0 y0 x1 y1 ox oy : puts art/map-next/NAME-0.webp into art/obj as the painted model NAME, filling the box x0..y1 of a w x h model
import sys,os,re; from PIL import Image
n=sys.argv[1]; w,h,x0,y0,x1,y1,ox,oy=map(float,sys.argv[2:10]); W=os.path.dirname(os.path.abspath(__file__))+'/../../'; m=Image.open(W+f'art/map-next/{n}-0.webp').convert('RGBA')
k=min(m.width/(x1-x0),6); o=Image.new('RGBA',(round(w*k),round(h*k))); r=m.resize((round((x1-x0)*k),round((y1-y0)*k)),Image.LANCZOS); o.paste(r,(round(x0*k),round(y0*k)))
if o.width>1200: o=o.resize((1200,round(o.height*1200/o.width)),Image.LANCZOS)
f=f'{n}-0.webp'; o.save(W+'art/obj/'+f,quality=92,method=6); p=W+'art/obj/list.js'; s=open(p,encoding='utf8',newline='').read(); s=re.sub(r'\n  "'+re.escape(n)+r'": .*','',s)
s=s.replace('var PAINTED_MODELS = {','var PAINTED_MODELS = {\n  "%s": [["%s", %g, %g, %g, %g, 0, 0]],'%(n,f,w,h,ox,oy),1); open(p,'w',encoding='utf8',newline='').write(s); print(n,o.size)
