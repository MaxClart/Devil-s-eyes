import sys,ex,os
G="scenery, no humans, gothic, dark fantasy, "
P={
'crypt':G+"indoors, catacombs, skull, bones, stone arch, pillar, white ribbon, white cloth, feathers, pale lavender, white theme, spot color, crimson ribbon, fog",
'black':G+"outdoors, giant black castle on a hill, many spires, solar eclipse, red sky, crimson clouds, bare tree, smoke, red theme, limited palette, silhouette, ruined village in the distance",
'keep':G+"indoors, castle, throne hall, pointed arch window, broken window, pillar, white theme, lavender grey, torn banner, light rays, cloudy sky, feathers",
'larder':G+"indoors, cave, giant ribs, bones, red flesh, red theme, black shadow, dripping, hanging rope, eerie glow, horror",
'town':G+"outdoors, town, european architecture, timber framed house, red roof, clock tower, lit window, red lantern, sunset, cream sky, cloud",
'weald':G+"outdoors, forest, tall tree trunks, bare tree, thorns, vines, red rose, petals, white fog, white theme, snow, limited palette, spot color",
'cathedral':G+"indoors, cathedral, church, rose window, stained glass, pillar, arch, light rays, pale teal theme, white cloth, water, reflection",
'foundry':G+"indoors, factory, forge, giant gears, chains, chimney, molten metal, fire, embers, smoke, orange glow, black iron",
'depths':G+"indoors, surreal, giant ribcage, white bones, arch, pink theme, red veins, glowing orb, mist, dreamlike",
'castle':G+"indoors, palace, white theme, gold trim, marble, arched window, red curtains, chandelier, pillar, bright, cloudy sky",
'lycoris':G+"outdoors, night, starry sky, giant full moon, purple sky, red spider lily, flower field, torii, purple clouds, reflection",
}
if __name__=="__main__":
    for b in sys.argv[1].split(','):
        for dn in sys.argv[2].split(','):
            for sd in sys.argv[3].split(','):
                o=f"{b}-e{int(float(dn)*100)}-{sd}.png"
                if not os.path.exists(o): ex.run(o,1216,688,int(sys.argv[4]) if len(sys.argv)>4 else 26,5.5,"euler","normal",int(sd),float(dn),f"base-{b}.png" if float(dn)<1 else None,P[b])
