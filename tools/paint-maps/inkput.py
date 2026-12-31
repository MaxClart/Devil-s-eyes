# puts finished ink paintings of an area into the game: inkput.py area back1.png[,back2.png] sheet:word[+word] ...
import sys,os,subprocess,sheets,tiles
a=sys.argv[1]; G="E:/devil's eyes"; subprocess.run([sys.executable,sheets.S+'put.py',a+'='+sys.argv[2]],cwd=G,check=True,stdout=subprocess.DEVNULL)
if os.path.exists(f'ink-wall-{a}.png'): tiles.seamless(f'ink-wall-{a}.png',f'{G}/art/bg/{a}-wall-1.webp')
for q in sys.argv[3:]: n,w=q.split(':'); f=n.rstrip('2'); sheets.cut(f,sheets.S+'ink-sh-'+n+'.png',w.split('+'))
sheets.index()
