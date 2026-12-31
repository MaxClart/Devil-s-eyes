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
log("third round started",os.getpid())
N0=ex.NEG; BODY="multiple views of a dead medieval villager, adult, peasant clothes, long sleeves, brown trousers, leather boots, belt, pale skin, long hair over face, closed eyes, dark stains, "
NB="child, kid, chibi, nude, bare legs, cleavage, smile, lowres, text, error, worst quality, low quality, jpeg artifacts, signature, watermark, blurry, frame, border"
X={'castle-c':(.4,"giant red eye with slit pupil, white marble eyelid, golden spikes, closed stitched eyelid, ornament"),'depths-c':(.4,"giant ivory tooth, fang, eye stalk plant, glowing lantern pod, pink theme"),'depths-d':(.38,"round stone rose window made of bone, bone column with an eye, pink theme"),'keep-d':(.42,"iron chain, metal chain links, iron hook, wooden beam with iron bands"),'black-d':(.42,"braided rope, hanging rope, pale zombie hand, leather shoes"),
 'keep-e':(.42,"wooden torture chair, ropes, candles, silver goblet, plate"),'town-c':(.42,"wooden notice board with paper notes, wagon wheel, candles"),'cathedral-c':(.45,"huge pipe organ, silver pipes, gold trim"),'larder-c':(.45,"dark red rubble, skull, bones, glowing lantern pod"),
 'keep-lie':(.5,BODY+"lying on the ground"),'keep-hang':(.5,BODY+"standing, arms at sides, head down"),'keep-flip':(.45,BODY+"upside-down"),'keep-slump':(.5,BODY+"sitting on the ground, kneeling, head down"),'keep-half':(.45,BODY+"lying, outstretched arms")}
for n,(dn,p) in X.items():
    ex.NEG=NB if BODY in p else N0; o=f"done-{n}-{round(dn*100)}-7.png"
    job(o,R(o,1216,832,26,dn,f"sh-{n}.png",("" if BODY in p else "no humans, ")+"simple background, game asset, detailed illustration, gothic, dark fantasy, "+p))
log("all done")
