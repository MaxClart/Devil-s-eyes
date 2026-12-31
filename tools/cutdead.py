# cutdead.py dead.json BACKUPDIR : takes the replaced drawings that tools/deadcode.js found out of the scripts (copies each script first)
import json,sys,os,shutil,re
D=json.load(open(sys.argv[1],encoding='utf8')); B=sys.argv[2]; TO=sys.argv[3] if len(sys.argv)>3 else ''; os.makedirs(B,exist_ok=True); SKIP=re.compile(r'^(opening|cine|ending|endwing|mini|devil|aurenfinal|girl|live|lycsave|monk)'); F={}
for d in D:
    if SKIP.match(d['f']): continue
    if d['pt']=='Property' or (d['pt']=='AssignmentExpression' and d['st']=='ExpressionStatement') or (d['nt']=='FunctionDeclaration' and d['pt']=='Program'): F.setdefault(d['path'],[]).append(d)
tot=0
for p,L in F.items():
    s=open(p,encoding='utf8',newline='').read(); s16=s.encode('utf-16-le'); n=len(s16)//2
    sub=lambda a,b: s16[a*2:b*2].decode('utf-16-le'); out=[]; cuts=[]
    for d in L:
        a,z=d['a'],d['z']; new=''
        if d['pt']=='Property': k=str(d['kind']); new=(k if re.match(r'^[A-Za-z_$][\w$]*$',k) else json.dumps(k))+'() { }' # the name stays: flags are hung on it while loading, and the order of the names matters
        elif d['pt']=='AssignmentExpression': a,z=d['sa'],d['sz']; 
        else: new='var '+d['kind']+';'
        cuts.append((a,z,new))
    cuts.sort(); keep=[]; last=0; 
    for a,z,new in cuts:
        if a<last: continue
        keep.append(sub(last,a)+new); last=z; tot+=z-a
    keep.append(sub(last,n)); shutil.copy(p,B); open(os.path.join(TO,os.path.basename(p)) if TO else p,'w',encoding='utf8',newline='').write(''.join(keep)); print(os.path.basename(p),len(cuts))
print('bytes',tot)
