# zones.py outdir : one labelled sheet per area from the room pictures made by probe.js
import sys,json,os
from PIL import Image,ImageDraw,ImageFont
S=sys.argv[1]; N=json.load(open(S+'/rn.json',encoding='utf8')); Z=json.load(open(S+'/zn.json',encoding='utf8')); F=lambda s:ImageFont.truetype('C:/Windows/Fonts/georgia.ttf',s)
for i,(b,name,rooms) in enumerate(Z,1):
    w,h=960,540; r=rooms.split(); rows=(len(r)+1)//2; o=Image.new('RGB',(w*2+48,100+rows*(h+62)+10),'#120910'); d=ImageDraw.Draw(o); d.text((24,22),f"{i}. {name}",font=F(48),fill='#f4ecf2')
    for k,a in enumerate(r):
        x=16+k%2*(w+16); y=100+k//2*(h+62); o.paste(Image.open(f'{S}/out/p_{a}.jpg').convert('RGB').resize((w,h),Image.LANCZOS),(x,y)); d.text((x+4,y+h+8),N[a],font=F(28),fill='#d8c4d0')
    o.save(f'{S}/out/zone-{i:02d}-{b}.jpg',quality=87)
