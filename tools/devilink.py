"""The Devil in the B look (paper white, ink): his pieces are painted again as ink drawings over their own shapes, then re-inked and cut by their old outlines.
devilink.py guide | paint name:denoise:seed[:line] .. | see        (packing: tools/devilpack.py)      works in E:/ArtTools/devil-frames/devilB/"""
import sys, os, json, time, urllib.parse, numpy as np, cv2
from PIL import Image
sys.path.insert(0,'C:/ArtTools'); R='E:/ArtTools/devil-frames/devilB/'; S='E:/ArtTools/devil-frames/devil/'
PLACE={'horn':(700,30,470),'palm':(60,60,400),'fore':(60,520,620),'phal':(740,540,400),'nail':(740,680,420)}      # the bones sheet, 1216 x 832: x, y, width
def grey(n):
    a=Image.open(S+n+'.png').convert('RGBA'); v=np.asarray(a).astype('float32'); y=v[...,:3].mean(-1)/255; m=v[...,3]>128; lo,hi=np.percentile(y[m],[4,88]); y=np.clip((y-lo)/(hi-lo),0,1)**.62; g=(28+y*224); return Image.fromarray(np.dstack([g,g*.985,g*1.01,v[...,3]]).clip(0,255).astype('uint8'))
def guide():
    f=grey('face'); o=Image.new('RGB',(832,1216),(255,255,255)); h=1120; f=f.resize((round(f.width*h/f.height),h),3); o.paste(f,((832-f.width)//2,48),f); o.save(R+'face-in.png'); o=Image.new('RGB',(1216,832),(255,255,255))
    for n,(x,y,w) in PLACE.items(): g=grey(n); g=g.resize((w,round(g.height*w/g.width)),3); o.paste(g,(x,y),g)
    o.save(R+'bones-in.png')
ST='masterpiece, high score, great score, absurdres, safe, no humans, traditional media, ink drawing, black ink lineart, delicate hatching, pale grey wash, white paper, monochrome, mostly white and grey, sparse crimson red accents, intricate details, simple background, white background, '
NG='nsfw, 1girl, cute, lowres, text, error, worst quality, low quality, jpeg artifacts, signature, watermark, username, blurry, 3d, flat vector, multiple views, scenery, pink, purple, colorful, '
PR={'face':('monster, demon, portrait, front view, long gaunt demon skull face, white cracked bone skin stretched tight, huge torn black hole in the forehead with cracks radiating from it, empty black eye sockets, hollow cheeks, narrow pointed chin','hair, body, cute, eyes'),'bones':('concept art sheet, demon anatomy parts, ribbed curved horn, back of a skeletal hand with long tendons, sinewy forearm, single finger bones, long black claw','full body, face, person'),
 'manga':('manga, bold ink, high contrast, heavy spot blacks, sharp angular lines, monster, demon lord, portrait, front view, long gaunt demon skull, furious slanted brow ridges, sharp angry eye sockets, jagged cheekbones, long sharp fangs, narrow pointed chin, huge black hole in the forehead, cracks, dynamic brush strokes','round eyes, cute, hair, body, soft, smiling'),
 'head':('monster, demon, portrait, front view, symmetrical, long gaunt demon skull face, white cracked bone skin stretched tight, huge black hole in the middle of the forehead with cracks radiating from it, black eye sockets, hollow cheeks, wide thin mouth, long narrow pointed chin, two curved ribbed horns','cute, hair ornament, weapon')}
def paint(js):
    import gen; q={}
    for j in js:
        n,dn,seed,*l=j.split(':'); p,ng=PR[n]; src=R+n+'-in.png'; line=float(l[0]) if l else .3; free=float(dn)>=1; w,h=(1216,832) if n=='bones' else (832,1216); u=None if free else gen.upload(src); wf=gen.workflow(ST+p,NG+ng,w,h,26,5,int(seed),gen.upload('E:/ArtTools/devil-frames/ref/ink-hood.png'),None,None if free or not line else u,.45,line); wf['23']['inputs']['weight_type']='style transfer'; wf['5']['inputs'].update(sampler_name='dpmpp_2m',scheduler='karras')
        if not free: wf['60']={'class_type':'LoadImage','inputs':{'image':u}}; wf['61']={'class_type':'VAEEncode','inputs':{'pixels':['60',0],'vae':['1',2]}}; wf['5']['inputs'].update({'latent_image':['61',0],'denoise':float(dn)})
        for k in wf.values():
            if k['class_type']=='ControlNetApplyAdvanced': k['inputs']['end_percent']=.6
        q[gen.post('/prompt',{'prompt':wf,'front':True})['prompt_id']]=j      # a few pictures go before the long unattended queue
    t=time.time()
    while q:
        for p in list(q):
            H=json.loads(gen.get('/history/'+p))
            if p in H:
                j=q.pop(p); o=H[p]['outputs'].get('7')
                if not o: print(j,'failed',json.dumps(H[p].get('status'))[:300],flush=True); continue
                o=o['images'][0]; open(R+j.replace(':','-')+'.png','wb').write(gen.get('/view?'+urllib.parse.urlencode({x:o[x] for x in('filename','subfolder','type')}))); print(j,round(time.time()-t),flush=True)
        time.sleep(2)
if __name__=='__main__':
    if sys.argv[1]=='guide': guide()
    else: paint(sys.argv[2:])
