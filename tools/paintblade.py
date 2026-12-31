"""Paints over the drawn blade (tools/finalblade.py) with the local painter, so it gets real ink lines and washes.
python tools/paintblade.py denoise:seed ...   -> E:/ArtTools/devil-frames/final/kat-<denoise>-<seed>.png (1536 x 576, 6.98 dots per game px)"""
import sys, json, time, os, urllib.parse
sys.path.insert(0,'C:/ArtTools'); import gen
from PIL import Image
R='E:/ArtTools/devil-frames/final/'; b=Image.open(R+'blade-big.png'); bg=Image.new('RGBA',(1536,576),(255,255,255,255)); b=b.resize((1536,573),Image.LANCZOS); bg.alpha_composite(b,(0,1)); bg.convert('RGB').save(R+'blade-in.png'); u=gen.upload(R+'blade-in.png'); q={}
for a in sys.argv[1:]:
    dn,seed=a.split(':'); wf=gen.workflow('masterpiece, high score, great score, absurdres, safe, no humans, still life, traditional media, ink drawing, firm black ink lineart, delicate hatching, clean watercolor wash, white paper, intricate details, simple background, white background, a single very long japanese katana lying horizontally, slender curved blade, white cutting edge, wavy hamon temper line, deep purple and black steel, two small white angel wings with layered feathers on the crossguard, round violet gem, black hilt with purple diamond wrapping','nsfw, 1girl, person, hand, face, scythe, multiple swords, sheath, red, gold, text, signature, watermark, blurry, 3d, flat vector, lowres, error, cropped, worst quality, low quality, jpeg artifacts, scenery',1536,576,28,5,int(seed))
    wf['60']={'class_type':'LoadImage','inputs':{'image':u}}; wf['61']={'class_type':'VAEEncode','inputs':{'pixels':['60',0],'vae':['1',2]}}; wf['5']['inputs'].update({'latent_image':['61',0],'denoise':float(dn),'sampler_name':'dpmpp_2m','scheduler':'karras'})
    q[gen.post('/prompt',{'prompt':wf,'front':True})['prompt_id']]=a.replace(':','-')
while q:
    for p in list(q):
        h=json.loads(gen.get('/history/'+p))
        if p in h: n=q.pop(p); o=h[p]['outputs']['7']['images'][0]; open(R+'kat-'+n+'.png','wb').write(gen.get('/view?'+urllib.parse.urlencode({k:o[k] for k in('filename','subfolder','type')}))); print(n,flush=True)
    time.sleep(2)
