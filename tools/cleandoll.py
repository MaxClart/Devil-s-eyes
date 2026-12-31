import numpy as np, shutil, os
from PIL import Image, ImageFilter
p='E:/ArtTools/devil-frames/out/part.body/idle-0.png'; k=p.replace('idle-0','uncleaned'); 
if not os.path.exists(k): shutil.copy(p,k)
m=Image.open(k).convert('RGBA'); a=np.asarray(m).astype(int).copy(); L=a[...,:3].mean(-1); y,x=np.mgrid[:a.shape[0],:a.shape[1]]
kill=(y>503)&(x>198)&(L<165); kill|=(y>517)&(x>104); kill|=(x>247)&(y>280)&(y<335)&(L<175)
K=Image.fromarray((kill*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)); a[...,3]=a[...,3]*(255-np.asarray(K).astype(int))//255
# pull the pale cut-out rim in by a pixel
A=Image.fromarray(a[...,3].astype('uint8')); a[...,3]=np.clip((np.asarray(A.filter(ImageFilter.MinFilter(3))).astype(int)+a[...,3]*2)//3*1.15-20,0,255); import cv2
n,lab,st,_=cv2.connectedComponentsWithStats((a[...,3]>30).astype('uint8'),connectivity=8); big=1+int(np.argmax(st[1:,4])); keep=cv2.dilate((lab==big).astype('uint8'),np.ones((3,3))); a[...,3]*=keep; Image.fromarray(a.astype('uint8')).save(p)
