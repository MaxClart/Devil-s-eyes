# ex.py: general runner. args: out w h steps cfg sampler scheduler seed denoise base|- prompt
import sys,json,time,urllib.parse,os
sys.path.insert(0,r"C:\ArtTools"); import gen
S=os.path.dirname(os.path.abspath(__file__))
NEG="lowres, text, error, worst quality, low quality, jpeg artifacts, signature, watermark, username, blurry, 1girl, 1boy, person, character, frame, border, comic, vertical lines, rain, scanlines"
QT=", masterpiece, high score, great score, absurdres"
def run(out,w,h,steps,cfg,sam,sch,seed,dn,base,prompt,tiled=True,extra=None):
    f=gen._base(prompt+QT,NEG,w,h,steps,cfg,seed); f["5"]["inputs"].update(sampler_name=sam,scheduler=sch,denoise=dn)
    T=dict(tile_size=512,overlap=64,temporal_size=64,temporal_overlap=8)
    if base:
        f["8"]={"class_type":"LoadImage","inputs":{"image":gen.upload(base)}}; f["9"]={"class_type":"ImageScale","inputs":{"image":["8",0],"upscale_method":"lanczos","width":w,"height":h,"crop":"disabled"}}
        f["4"]={"class_type":"VAEEncodeTiled","inputs":{"pixels":["9",0],"vae":["1",2],**T}}
    if tiled: f["6"]={"class_type":"VAEDecodeTiled","inputs":{"samples":["5",0],"vae":["1",2],**T}}
    if extra: extra(f)
    t=time.time(); r=gen.post("/prompt",{"prompt":f})["prompt_id"]
    while True:
        H=json.loads(gen.get("/history/"+r))
        if r in H: break
        time.sleep(1.5)
    o=H[r]["outputs"].get("7")
    if not o: print(out,"FAILED",json.dumps(H[r]["status"])[-400:],flush=True); return False
    o=o["images"][0]; open(S+"/"+out,"wb").write(gen.get("/view?"+urllib.parse.urlencode({k:o[k] for k in("filename","subfolder","type")}))); print(out,round(time.time()-t),"s",flush=True); return True
if __name__=="__main__":
    a=sys.argv; run(a[1],int(a[2]),int(a[3]),int(a[4]),float(a[5]),a[6],a[7],int(a[8]),float(a[9]),None if a[10]=='-' else a[10],a[11])
