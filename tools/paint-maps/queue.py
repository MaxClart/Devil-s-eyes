# Unattended painting of the maps, no Claude needed. Finite: stops by itself when all is painted. Create a file named STOP here to stop it earlier.
# Backdrops go into the game as they finish. Walls (wall-*.png) and objects (done-*.png) are only painted, and wait for a look.
import os,sys,time,subprocess,urllib.request
S=os.path.dirname(os.path.abspath(__file__)); os.chdir(S); sys.path.insert(0,S); import ex,areas,tiles,sheets
from PIL import Image
starts=0
def log(*a):
    with open("queue.log","a") as f: f.write(time.strftime("%H:%M ")+" ".join(map(str,a))+"\n")
def up():
    try: urllib.request.urlopen("http://127.0.0.1:8188/queue",timeout=8).read(); return True
    except Exception: return False
def server():
    global starts
    for _ in range(6):        # another job may be restarting it: wait two minutes first
        if up(): return True
        time.sleep(20)
    if starts>=6: return False
    starts+=1; log("starting the generator"); subprocess.run(["powershell","-NoProfile","-ExecutionPolicy","Bypass","-File",r"C:\ArtTools\start_comfy.ps1"])
    for _ in range(30):
        time.sleep(6)
        if up(): return True
    return False
def job(out,fn):
    for t in range(4):
        if os.path.exists("STOP"): log("stopped by STOP file"); sys.exit()
        if os.path.exists(out): return True
        if not server(): log("generator does not start, giving up"); sys.exit(1)
        try:
            if fn() and Image.open(out).convert("L").getextrema()[1]>20: log("painted",out); return True
        except Exception as e: log(out,"try",t+1,repr(e)[:160]); time.sleep(15)
        else: log(out,"try",t+1,"no picture"); time.sleep(15)
    return False
R=lambda o,w,h,st,dn,base,p: (lambda: ex.run(o,w,h,st,5.5,"euler","normal",7,dn,S+"/"+base,p))
log("queue started",os.getpid())
for b in "town crypt weald black cathedral castle lycoris foundry depths keep larder".split():
    o=f"{b}-e72-7.png"
    if job(o,R(o,1216,688,26,.72,f"base-{b}.png",areas.P[b])): r=subprocess.run([sys.executable,S+"/put.py",f"{b}={o}"],cwd=S+"/../..",capture_output=True,text=True); log("in game" if not r.returncode else r.stderr[-200:],b)
for b in tiles.P: o=f"wall-{b}.png"; job(o,R(o,1024,1024,22,.55,f"tile-{b}.png",tiles.Q+tiles.P[b]))
for n in "town-house weald-tree weald-trunk castle-prop cathedral-prop foundry-prop depths-prop lycoris-prop black-house black-tree keep-prop town-prop weald-prop town-edge weald-edge cathedral-edge castle-edge crypt-edge keep-edge black-edge larder-edge foundry-edge depths-edge lycoris-edge".split():
    o=f"done-{n}-55-7.png"; job(o,R(o,1216,832,24,.55,f"sh-{n}.png","no humans, simple background, game asset, detailed illustration, gothic, dark fantasy, "+sheets.C[n.split('-')[0]]))
log("all done")
