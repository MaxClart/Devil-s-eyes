# writes the ink jobs of every zone into ink.json (existing jobs are kept). Bases are first turned to pale grey, so only the drawing carries over, not the old colours
import json,os
J=json.load(open('ink.json',encoding='utf8')); N="dutch angle, tilted, from below, distorted, messy, cluttered"; NO="abstract, distorted, messy, scenery"
Z={ # wash, backdrop 1, backdrop 2, wall
'black':("faint warm grey wash","ruined black castle with many spires on a hill, black sun, eclipse, dead trees, burnt village, crimson banner","ruined kingdom, broken towers, gallows on the horizon, dead trees, drifting smoke, crimson cloth","wall of rough dark stones, roots"),
'keep':("faint lavender grey wash","castle throne hall, tall pointed windows, broken glass, pillars, torn crimson banners, light rays","long castle gallery, knight statues, pillars, tall windows, torn crimson banner, feathers","castle stone block wall"),
'larder':("faint warm grey wash","cave under giant ribs, hanging hooks and ropes, bones, crimson cloth, mist","butcher hall of bone arches, hanging chains, sacks, crimson stains on the floor, mist","wall of bones and roots, rough rock"),
'town':("faint warm cream wash","old european town, timber framed houses, clock tower, crooked roofs, one crimson lantern, birds","empty town street, crooked timber houses, church tower, laundry lines, crimson lanterns, mist","brick and timber wall, old bricks"),
'weald':("faint cold grey wash","forest of tall bare trees, thorns, white mist, crimson roses, snow","ancient twisted trees, thorn arches, white mist, crimson petals falling","twisted roots and thorns, bark"),
'cathedral':("faint pale teal wash","drowned cathedral, huge rose window, pillars, still water, light rays, crimson petals","flooded church nave, angel statues, broken pillars, still water reflection, hanging white cloth","carved gothic stone wall, worn blocks"),
'foundry':("faint warm grey wash","giant forge hall, huge gears, chains, chimneys, smoke, glowing crimson furnace","old foundry, great wheels and pipes, hanging chains, smoke, crimson embers","riveted iron plates, pipes"),
'depths':("faint pale pink wash","surreal cavern, giant ribcage arches, white bones, thin crimson veins, mist","dreamlike abyss, giant bone arches, crimson threads, pale orb, mist","bone and coral wall, thin crimson veins"),
'castle':("faint pale gold wash","white palace hall, marble columns, tall arched windows, chandelier, crimson curtains","white palace gallery, grand staircase, marble statues, tall mirrors, crimson curtains","white marble panel wall, ornate relief"),
'lycoris':("faint pale violet wash","giant pale moon, torii gate, field of red spider lilies, white mist, still water","huge pale moon behind clouds, broken torii gates, red spider lilies, bare trees, white mist","dark rock wall, roots, petals")}
B2={'black':'black-e85-11.png'}
T={'black-b':'wooden cart, stakes, gallows, stone well, signpost, crow','black-c':'grave crosses, sacks, clay pots, rubble, wooden fence, wheel, bones','black-d':'rope, reaching withered branches','black-house':'small ruined thatched cottages','black-tree':'bare dead trees',
'keep-b':'iron gibbet cage, brazier, spears, chandelier, table, throne','keep-c':'armor, rubble, fallen bell, crimson banners, broken rail','keep-d':'iron chains, hook, iron railings','keep-e':'wooden chair, dish, candles',
'keep-lie':'fallen knights and villagers lying down, fully clothed, tattered cloaks','keep-hang':'hanging figures, fully clothed, long tattered cloaks, ropes','keep-flip':'hanging figures upside down, fully clothed, tattered cloaks, ropes','keep-slump':'slumped and kneeling fallen knights, fully clothed, cloaks','keep-half':'fallen knights, fully clothed, tattered cloaks, spears',
'larder-b':'bone rib, clay pot, cauldron, candles, chopping block, skulls','larder-c':'bones, rubble, lantern','town-c':'notice board, wheel, candles','town-house':'tall crooked timber framed houses','town-prop':'wooden barricade, lamp post, clay pots',
'weald-b':'table, candles','weald-tree':'bare twisted trees, thorns','weald-trunk':'tall tree trunks, bark','weald-prop':'thorn briar, veiled statue, crimson roses, carved stone','cathedral-b':'candles, skulls, rubble, lantern, fallen stone','cathedral-c':'pipe organs','cathedral-prop':'pipe organ, singing stone statues, spine',
'foundry-b':'iron column pieces, rubble, armor, sack','foundry-prop':'gear, crucible, iron moulds, iron column','depths-c':'fang, coral polyps, lantern pod','depths-d':'smooth bone columns, round bone gate','depths-prop':'bone gate, fangs, bone columns, coral',
'castle-b':'chandelier, marble column pieces, vase, candles','castle-c':'ornate round mirrors, eye ornament','castle-prop':'mirror, marble courtier statues, king statue, crimson curtains, marble column','lycoris-b':'carved stone steles','lycoris-prop':'torii gate, crystal shards, red spider lilies'}
def put(k,v):
    if k not in J: J[k]=v
for z,(wash,a,b,w) in Z.items():
    for i,(p,base) in enumerate(((a,z+'-e72-7.png'),(b,B2.get(z,z+'-e85-22.png')))): put(f'{z}-{i+1}',{"base":base,"grey":175,"dn":.7,"rw":.45,"n":N,"p":f"side view, straight-on, {p}, {wash}, clean composition, dark fantasy"})
    put('wall-'+z,{"s":"o","w":1024,"h":1024,"base":f"tile-{z}.png","grey":120,"dn":.65,"rw":.4,"n":"object, white background, frame","p":f"seamless texture, full frame, {w}, {wash}, dark gaps"})
    put(f'sh-{z}-edge',{"s":"o","w":1216,"h":832,"base":f"sh-{z}-edge.png","grey":190,"dn":.58,"rw":.4,"n":NO,"p":f"ledges and stone blocks made of {w}, {wash}, white background"})
for k,p in T.items(): z=k.split('-')[0]; put('sh-'+k,{"s":"o","w":1216,"h":832,"base":f"done-{k}-{'50' if 0 else ''}","dn":.55,"grey":190,"rw":.45,"n":NO+", nude, gore, face closeup, portrait","p":f"{p}, {Z[z][0]}, white background"})
import glob
for k,v in J.items():
    if v.get('base','').startswith('done-') and not v['base'].endswith('.png'): v['base']=(glob.glob(v['base']+'*.png') or [k+'.png'])[0]
json.dump(J,open('ink.json','w',encoding='utf8'),indent=0); print(len(J),[k for k,v in J.items() if v.get('base') and not os.path.exists(v['base'])])
