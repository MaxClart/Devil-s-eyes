# ink.py job[,job] : paints in the approved ink look (E:/ArtTools/devil-frames/lyc/tools/lyc.json, style "s" / "w"). Jobs are in ink.json: out name -> {p, ref, rw, w, h, seed, base, dn, s}
import sys,json,time,os,urllib.parse
sys.path.insert(0,'C:/ArtTools'); import gen
F='E:/ArtTools/devil-frames/'; H0=os.path.dirname(os.path.abspath(__file__))+'/'; L=json.load(open(F+'lyc/tools/lyc.json',encoding='utf8')); J=json.load(open(H0+'ink.json',encoding='utf8'))
OBJ="masterpiece, high score, great score, absurdres, safe, no humans, game asset, multiple objects, traditional media, ink drawing, thin black ink lineart, delicate hatching, pale grey wash, muted colors, mostly white and grey, sparse crimson red accents, intricate details, simple background, "
def grey(f,mean):   # the old painting without its colours, brought to a pale middle grey
    from PIL import Image,ImageEnhance
    import numpy as np,math
    a=np.asarray(ImageEnhance.Color(Image.open(f).convert('RGB')).enhance(.22)).astype('float32')/255; lo,hi=np.percentile(a,(1,99)); a=np.clip((a-lo)/max(hi-lo,.05),0,1); m=min(max(float(a.mean()),.05),.95); g=math.log(mean/255)/math.log(m); g=min(max(g,.35),2.2)
    o=H0+'grey-'+os.path.basename(f); Image.fromarray((a**g*255).astype('uint8')).save(o); return o
def one(n):
    out=H0+'ink-'+n+'.png'
    if os.path.exists(out): return True
    d=J[n]; s=d.get('style') or (L['style']['s'] if d.get('s','s')=='s' else OBJ); neg=L['neg']['s'] if d.get('s','s')=='s' else L['neg']['w'].replace(', scenery','')
    wf=gen.workflow(s+', '+d['p'],neg+', '+d.get('n','bad'),d.get('w',1344),d.get('h',768),d.get('st',26),5,d.get('seed',7),gen.upload(F+'ref/'+d.get('ref','ink-hood.png')),None,None,d.get('rw',.45))
    if '23' in wf: wf['23']['inputs']['weight_type']='style transfer'
    wf['5']['inputs'].update(sampler_name='dpmpp_2m',scheduler='karras')
    if d.get('base'):
        wf['60']={'class_type':'LoadImage','inputs':{'image':gen.upload(grey(H0+d['base'],d['grey']) if d.get('grey') else H0+d['base'])}}; wf['62']={'class_type':'ImageScale','inputs':{'image':['60',0],'upscale_method':'lanczos','width':d.get('w',1344),'height':d.get('h',768),'crop':'disabled'}}
        wf['61']={'class_type':'VAEEncodeTiled','inputs':{'pixels':['62',0],'vae':['1',2],'tile_size':512,'overlap':64,'temporal_size':64,'temporal_overlap':8}}; wf['5']['inputs'].update(latent_image=['61',0],denoise=d['dn'])
    p=gen.post('/prompt',{'prompt':wf,**({'number':float(os.environ['NUM'])} if os.environ.get('NUM') else {'front':True} if n.startswith('ui-') else {})})['prompt_id']; t=time.time()
    while True:
        h=json.loads(gen.get('/history/'+p))
        if p in h: break
        time.sleep(2)
    o=h[p]['outputs'].get('7')
    if not o: print(n,'failed',json.dumps(h[p].get('status'))[-600:],flush=True); return False
    o=o['images'][0]; open(out,'wb').write(gen.get('/view?'+urllib.parse.urlencode({k:o[k] for k in('filename','subfolder','type')}))); print(n,round(time.time()-t),'s',flush=True); return True
if __name__=='__main__':
    import urllib.request,subprocess
    down=0
    for n in sys.argv[1].split(','):
        for t in range(6):
            while True:   # shared generator: wait for it, and start it only when it stays down
                if os.path.exists(H0+'STOP'): sys.exit('stopped')
                try: urllib.request.urlopen('http://127.0.0.1:8188/queue',timeout=8).read(); down=0; break
                except Exception:
                    down+=1; time.sleep(15)
                    if down==10: print('starting the generator',flush=True); subprocess.run(['powershell','-NoProfile','-ExecutionPolicy','Bypass','-File',r'C:\\ArtTools\\start_comfy.ps1'])
                    if down>30: sys.exit('generator stays down')
            try:
                if one(n): break
            except Exception as e: print(n,'try',t+1,repr(e)[:120],flush=True); time.sleep(10)
