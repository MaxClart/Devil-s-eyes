# backs.py : ink backdrops (ink-ZONE-1/2.png) coloured for their zone into art/bg-next/ZONE-back-N.webp. The red in the painting stays red.
import json,os,sys,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/'; G=H+'../../art/bg-next/'
R={ # zone: dark, middle, light, red, pictures -> numbers
'crypt':((70,70,98),(156,154,178),(238,236,246),(186,44,58),['crypt-2','crypt-4']),
'keep':((50,48,98),(138,140,192),(240,232,240),(150,44,70),['keep-1','keep-2']),
'larder':((14,5,18),(92,22,34),(224,108,74),(224,54,50),['larder-1','larder-2']),
'town':((66,38,68),(196,108,92),(255,228,178),(196,58,46),['town-1','town-2']),
'weald':((56,62,92),(146,156,186),(240,238,242),(184,40,52),['weald-1','weald-2']),
'cathedral':((22,46,92),(92,156,190),(224,244,238),(176,62,88),['cathedral-1','cathedral-2']),
'foundry':((30,12,22),(150,60,30),(255,158,74),(255,96,44),['foundry-1','foundry-2']),
'depths':((28,5,30),(120,28,50),(226,104,104),(236,52,70),['depths-1','depths-2']),
'castle':((116,92,130),(200,176,194),(255,246,240),(190,70,96),['castle-1','castle-2']),
'lycoris':((18,12,58),(98,46,138),(255,192,224),(222,30,72),['ui-ly-back1','ui-ly-back2'])}
TOP={'crypt':(96,94,128),'keep':(70,66,128),'larder':(22,4,22),'town':(150,70,92),'weald':(92,98,132),'cathedral':(38,84,136),'foundry':(58,18,26),'depths':(48,6,36),'castle':(170,146,186),'lycoris':(26,14,74)}   # colour of the upper air
GAM={'depths':1.7,'foundry':1.7,'lycoris':1.7,'larder':1.3}   # higher = darker
out={}
for z,(d,m,l,r,L) in R.items():
    if len(sys.argv)>1 and z not in sys.argv[1:]: continue
    for i,n in enumerate(L):
        a=np.asarray(Image.open(H+f'ink-{n}.png').convert('RGB').resize((1680,960),Image.LANCZOS)).astype('float32')/255; g=a@np.array([.3,.59,.11]); lo,hi=np.percentile(g,(1,97)); g=np.clip((g-lo)/(hi-lo),0,1)*.9+.1; g=g**GAM.get(z,1); red=np.clip((a[...,0]-np.maximum(a[...,1],a[...,2])-.12)*3.2,0,1)[...,None]
        c=np.stack([np.interp(g,(0,.5,1),(d[k],m[k],l[k])) for k in range(3)],-1); q=np.array(r)*(.45+.75*g[...,None]); c=c*(1-red)+q*red
        y=np.linspace(0,1,960)[:,None,None]; mid=np.array(m)*.5+np.array(l)*.5; c=c*(1-.16)+mid*.16; u=np.clip(1-y/.55,0,1)**1.4*(.5 if z!='castle' else .3); c=c*(1-u)+np.array(TOP[z])*(c/np.maximum(np.array(l),1))**.6*u*1.15; c=c*(1-.18*np.clip(y-.6,0,1)/.4)+np.array(d)*(.18*np.clip(y-.6,0,1)/.4)
        f=f'{z}-back-{i+2}.webp'; Image.fromarray(c.clip(0,255).astype('uint8')).save(G+f,quality=90); out.setdefault(z,[]).append(f)
print(out)
