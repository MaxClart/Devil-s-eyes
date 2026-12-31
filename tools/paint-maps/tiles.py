import sys,ex,os
from PIL import Image,ImageFilter,ImageChops
Q="texture, seamless wall background, full frame, no humans, simple flat lighting, gothic, detailed, "
P={'crypt':"stacked skulls and bones wall, catacomb, pale lavender grey stone, dark shadows",'black':"dark crimson and black rock, cracked earth, roots, red theme",'keep':"grey castle stone bricks, lavender shadows, worn masonry",'larder':"dark red flesh and bone wall, red theme, black shadows",'town':"old brown stone brick wall, mauve shadows",'weald':"tangled black tree roots, dark violet, thorns",'cathedral':"dark teal scale shaped stone tiles",'foundry':"dark brown riveted iron plates, rust",'depths':"dark red twisted roots and veins, crimson theme",'castle':"pale grey violet marble blocks, gold inlay",'lycoris':"dark violet crystal rock facets"}
def seamless(p,o):
    m=Image.open(p).convert("RGB").resize((1024,1024),Image.LANCZOS); W=1024; B=160
    for ax in (0,1):   # cross-fade the picture with itself, half a tile along, over the joint
        s=ImageChops.offset(m,W//2,0) if ax==0 else ImageChops.offset(m,0,W//2)
        k=Image.new("L",(W,W),0); px=Image.linear_gradient("L").resize((W,B)); up=px; dn=px.transpose(Image.FLIP_TOP_BOTTOM)
        k.paste(255,(0,0,W,W)); k.paste(0,(0,0,W,24)); k.paste(up,(0,24)); k.paste(dn,(0,W-24-B)); k.paste(0,(0,W-24,W,W))
        if ax==0: k=k.transpose(Image.ROTATE_90)
        # s has its joint in the middle; m has it at the edges: keep m inside, s near the edges
        m=Image.composite(m,s,k)
    m.save(o,quality=88)
if __name__=="__main__":
    for b in sys.argv[1].split(','):
        o=f"wall-{b}.png"
        if not os.path.exists(o): ex.run(o,1024,1024,22,5.5,"euler","normal",7,float(sys.argv[2]),f"tile-{b}.png",Q+P[b])
        seamless(o,f"E:/devil's eyes/art/bg/{b}-wall-1.webp")
