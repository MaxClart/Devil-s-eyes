# inkall.py : Max's style B (tools/reink.py) on every backdrop, wall and prop in art/bg and art/obj. Originals are kept in SRC; a picture that is new or changed since the last run counts as an original, so nothing is inked twice. Run it after put.py / inkput.py / sheets.py.
#   inkall.py            all new pictures            inkall.py redo [word]    again from the originals (after changing the strength)
import sys,os,json,hashlib,re,shutil
sys.path[:]=[q for q in sys.path if os.path.normcase(os.path.abspath(q or '.'))!=os.path.normcase(os.path.dirname(os.path.abspath(__file__)))]   # a queue.py lives in this folder
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
G=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')); SRC='E:/ArtTools/devil-frames/map-src/'; DB=SRC+'done.json'
md=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()
def clean(im):   # light paper left in the soft rim of a cut-out: take the colour from just inside instead, and draw the rim in a little
    import numpy as np; from scipy import ndimage as N; from PIL import Image
    a=np.asarray(im.convert('RGBA')).astype('float32').copy(); al=a[...,3]/255; core=N.binary_erosion(al>.97,iterations=2)
    if core.sum()<60: return im
    rim=~core; i=N.distance_transform_edt(rim,return_distances=False,return_indices=True); near=np.dstack([N.gaussian_filter(a[i[0],i[1],k],1.6) for k in range(3)]); d=N.distance_transform_edt(rim); w=np.clip(1-(d-3)/3,0,1)[...,None]*rim[...,None]*(near.mean(-1,keepdims=True)<a[...,:3].mean(-1,keepdims=True)); a[...,:3]=a[...,:3]*(1-w)+near*w
    a[...,3]=np.clip((N.gaussian_filter(al,1.)-.3)/.62,0,1)*np.clip(al*3,0,1)*255; return Image.fromarray(a.astype('uint8'))
def one(q):
    kind,f,px,line=q
    from PIL import Image; from reink import reink
    im=clean(Image.open(SRC+kind+'/'+f)) if kind=='obj' else Image.open(SRC+kind+'/'+f); al=im.mode in('RGBA','LA','P'); o=reink(im,px=px,line=line,calm=.8,solid=1. if kind=='obj' else .7); o=o if al else o.convert('RGB'); t=f'{G}/art/{kind}/{f}'; o.save(t+'.tmp','WEBP' if f.endswith('webp') else 'PNG',**({'quality':91,'method':5} if f.endswith('webp') else {})); os.replace(t+'.tmp',t); return kind+'/'+f,md(t)
if __name__=='__main__':
    from multiprocessing import Pool; from PIL import Image
    for k in('bg','obj'): os.makedirs(SRC+k,exist_ok=True)
    D=json.load(open(DB)) if os.path.exists(DB) else {}; redo=len(sys.argv)>1; w=sys.argv[2] if len(sys.argv)>2 else ''
    size={m[0].split('/')[-1]:float(m[1]) for m in re.findall(r'\[\s*"([^"]+)"\s*,\s*([\d.]+)',open(G+'/art/obj/list.js',encoding='utf8').read())}; J=[]
    for kind in('bg','obj'):
        for f in sorted(os.listdir(f'{G}/art/{kind}')):
            if not f.endswith(('.webp','.png')): continue
            p=f'{G}/art/{kind}/{f}'; k=kind+'/'+f; new=D.get(k)!=md(p)
            if new: shutil.copy2(p,SRC+k)
            elif not(redo and w in f): continue
            W=Image.open(p).size[0]; J.append((kind,f,min(6,max(1.6,W/size.get(f,W/2.5))) if kind=='obj' else 2.4 if 'wall' in f else 2.,.68 if kind=='obj' else .6 if 'wall' in f else .45))
    print(len(J),'pictures',flush=True)
    with Pool(5) as P:
        for i,(k,h) in enumerate(P.imap_unordered(one,J)):
            D[k]=h
            if i%100==0: json.dump(D,open(DB,'w'))
    json.dump(D,open(DB,'w')); print('done')
