import numpy as np, cv2
from PIL import Image
from seg import seg
im=np.asarray(Image.open('/mnt/user-data/uploads/6dfc6a59-image.png').convert('RGB'))
def split(box,flip=False,name='f'):
    a=im[box[1]:box[3],box[0]:box[2]].copy(); m=seg(a,3)
    h,w=m.shape; ys,xs=np.where(m); y0=ys.min(); H=ys.max()-y0
    neck=m[int(y0+.12*H):int(y0+.2*H)]; n,lab,st,cen=cv2.connectedComponentsWithStats(neck.astype(np.uint8))
    cs=sorted([cen[i][0] for i in range(1,n) if st[i,4]>50]); assert len(cs)==4,cs
    cuts=[0]+[int((cs[i]+cs[i+1])/2) for i in range(3)]+[w]
    out=[]
    for i in range(4):
        b=a.copy(); mm=np.zeros_like(m); mm[:,cuts[i]:cuts[i+1]]=m[:,cuts[i]:cuts[i+1]]
        b[mm==0]=255; out.append(b)
    for i,b in enumerate(out): Image.fromarray(b).save(f'src/pin_{name}{i}.png')
    return cs
print(split([84,35,698,461],name='f')); print(split([858,551,1445,942],name='b'))
