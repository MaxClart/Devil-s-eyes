import numpy as np, cv2
def key(a,tol=13,small=260):  # 1 where the grey backdrop shows
    a=a.astype('float32'); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype('float32'); u,v=xx/W-.5,yy/H-.5; X=np.stack([np.ones_like(u),u,v,u*u,v*v,u*v],-1); g=a.mean(-1); s=(a.max(-1)-a.min(-1)<14)&(g>95)&(g<185)&(cv2.GaussianBlur(np.abs(cv2.Laplacian(g,cv2.CV_32F)),(0,0),2)<3)
    for _ in range(5): k=np.linalg.lstsq(X[s][::7],g[s][::7],rcond=None)[0]; f=X@k; s=s&(np.abs(g-f)<14)
    m=((np.abs(g-f)<tol)&(a.max(-1)-a.min(-1)<16)).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4); keep=np.zeros(n,bool); keep[1:]=st[1:,4]>small; return keep[lab].astype('uint8'),f
