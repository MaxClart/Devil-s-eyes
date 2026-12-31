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
    if starts>=12: return False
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
log("second round started",os.getpid())
X={'larder-b':"giant rib bones, iron cauldron, blood, pottery jar, skulls, candles",'keep-b':"iron throne with swords, hanging cage, spear rack, brazier, wooden table, chandelier",'keep-c':"torn red banner with eye emblem, bronze bell, broken stone column, shield and helmet, rubble",'black-b':"wooden cart, gallows, wooden stake, crow, old well, wooden sign",'black-c':"wooden grave cross, broken wooden fence, wagon wheel, clay jar, rubble, burlap sack",'crypt-b':"wooden coffin, skulls, bones, stone rubble, burlap sack",'castle-b':"white marble column capital, gold spikes, candles, chandelier, porcelain vase",'foundry-b':"rusty iron column capital, shield and helmet, rubble, broken column",'cathedral-b':"broken teal stone column, rubble, skulls, candles, glass lantern",'lycoris-b':"purple crystal gravestone with a red eye",'weald-b':"wooden table, wooden chair, candles"}
import re
for n in X:
    o=f"done-{n}-50-7.png"
    if os.path.exists(f"sh-{n}.png"): job(o,R(o,1216,832,24,.5,f"sh-{n}.png","no humans, simple background, game asset, detailed illustration, gothic, dark fantasy, "+X[n]))
for b in "town crypt weald cathedral castle lycoris foundry depths keep larder black".split():
    o=f"{b}-e85-22.png"; job(o,lambda o=o,b=b: ex.run(o,1216,688,26,5.5,"euler","normal",22,.85,S+f"/base-{b}.png",areas.P[b]))
log("all done")
