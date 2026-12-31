# unused.py : what in the game folder nothing loads: scripts not in index.html, pictures no list or script names
import re,os,glob
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.chdir(W); ix=open('index.html',encoding='utf8').read()
use=set(re.findall(r'(?:src|href)="([^"?]+)',ix)); js=[f.replace('\\','/') for f in glob.glob('js/*.js')]
print('scripts not loaded:',[(f,os.path.getsize(f)//1024) for f in js if f not in use])
txt=ix+''.join(open(f,encoding='utf8',errors='ignore').read() for f in use if f.endswith(('.js','.css')) and os.path.exists(f)); out={}
for d,_,F in os.walk('art'):
    for f in F:
        p=os.path.join(d,f).replace('\\','/')
        if p in use: continue
        if f in txt or os.path.splitext(f)[0] in txt: continue
        out.setdefault(d.replace('\\','/'),[]).append((f,os.path.getsize(p)))
for d,L in out.items(): print(d,len(L),sum(s for _,s in L)//1024,'KB',' '.join(f for f,_ in L[:40]))
print('root:',[(f,os.path.getsize(f)//1024) if os.path.isfile(f) else f+'/' for f in os.listdir('.')])
