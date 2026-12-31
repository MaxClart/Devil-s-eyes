# mp4.py out.mp4 folder[,folder…] : H.264 + silent sound, normal colour range, starts at once in browsers and on phones   (third word, such as 2500k: the highest rate, for a smaller file)   (fourth word: pictures per second, 30 if left out)
from fractions import Fraction
import sys,glob,av,numpy as np
FPS=int(sys.argv[4]) if len(sys.argv)>4 else 30
out=av.open(sys.argv[1],'w',options={'movflags':'+faststart'}); v=out.add_stream('libx264',rate=FPS); v.width,v.height,v.pix_fmt=1280,720,'yuv420p'; v.options={'crf':'23','preset':'medium' if len(sys.argv)>3 else 'veryfast','profile':'high','level':'4.0','maxrate':sys.argv[3] if len(sys.argv)>3 else '6M','bufsize':sys.argv[3] if len(sys.argv)>3 else '9M'}; v.codec_context.color_range=1; v.codec_context.colorspace=1; v.codec_context.color_primaries=1; v.codec_context.color_trc=1; v.codec_context.gop_size=60
a=out.add_stream('aac',rate=44100,layout='stereo'); n=0
for d in sys.argv[2].split(','):
    for f in sorted(glob.glob(d+'/*.jpg')):
        im=next(av.open(f).decode(video=0)).reformat(1280,720,'yuv420p',src_colorspace='ITU601',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG'); im.pts=n; im.time_base=Fraction(1,FPS); n+=1
        for p in v.encode(im): out.mux(p)
for p in v.encode(): out.mux(p)
t=0; N=int(n/FPS*44100)
while t<N:
    fr=av.AudioFrame.from_ndarray(np.zeros((2,1024),'float32'),format='fltp',layout='stereo'); fr.sample_rate=44100; fr.pts=t; fr.time_base=Fraction(1,44100); t+=1024
    for p in a.encode(fr): out.mux(p)
for p in a.encode(): out.mux(p)
out.close(); print(sys.argv[1][-30:],n)
