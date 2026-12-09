import cv2, numpy as np, sys, json
from PIL import Image
def seg(rgb, tol=6, minfrac=0.01):
    a=cv2.GaussianBlur(rgb,(3,3),0); h,w=a.shape[:2]
    m=np.zeros((h+2,w+2),np.uint8); flags=8|cv2.FLOODFILL_MASK_ONLY|(255<<8)
    pts=[(x,0) for x in range(0,w,3)]+[(x,h-1) for x in range(0,w,3)]+[(0,y) for y in range(0,h,3)]+[(w-1,y) for y in range(0,h,3)]
    for (x,y) in pts:
        if m[y+1,x+1]: continue
        p=a[y,x].astype(int)
        if p.min()<170 or (p.max()-p.min())>40: continue   # chỉ bắt đầu từ điểm nền sáng, ít màu
        cv2.floodFill(a,m,(x,y),0,(tol,)*3,(tol,)*3,flags)
    fg=(m[1:-1,1:-1]==0).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(fg,8); tot=fg.sum(); keep=np.zeros_like(fg)
    for i in range(1,n):
        if st[i,4]>=minfrac*tot: keep[lab==i]=1
    # lấp lỗ nhỏ bên trong (giữ lỗ lớn = lòng cổng)
    inv=(1-keep).astype(np.uint8); n2,l2,s2,_=cv2.connectedComponentsWithStats(inv,4)
    for i in range(1,n2):
        x,y,ww,hh,ar=s2[i]
        touches= x==0 or y==0 or x+ww==w or y+hh==h
        if not touches and ar<0.002*h*w: keep[l2==i]=1
    return keep
if __name__=='__main__':
    src,box,out=sys.argv[1],json.loads(sys.argv[2]),sys.argv[3]; tol=float(sys.argv[4]) if len(sys.argv)>4 else 6
    im=np.asarray(Image.open(src).convert('RGB'))
    if box: im=im[box[1]:box[3],box[0]:box[2]]
    k=seg(im,tol)
    ov=im.copy(); ov[k==0]=(ov[k==0]*0.25+np.array([0,255,0])*0.75).astype(np.uint8)
    Image.fromarray(ov).save(out)
    np.save(out.replace('.jpg','.npy'),k); print(k.mean())
