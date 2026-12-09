import cv2, numpy as np, json, base64, io, os, sys
from PIL import Image
from scipy import ndimage as ndi
from seg import seg
U='/mnt/user-data/uploads/'
CFG={
 'castle':dict(src=U+'462de56a-image.png',box=[53,13,820,500],tol=2,W=8.05,Hd=5.06,cap=.9,amp=.07,back=dict(src=U+'462de56a-image.png',box=[1193,273,1513,487],tol=2),dims='drawing',ref='cong_lau_dai_anh'),
 'candy':dict(src=U+'462de56a-image.png',box=[33,540,820,990],tol=3,W=8.07,Hd=4.53,cap=.6,amp=.07,back=dict(src=U+'462de56a-image.png',box=[1200,780,1507,971],tol=3),dims='drawing',ref='cong_keo_anh_2'),
 'space':dict(src=U+'f4ee6b0b-image.png',box=None,tol=3,W=8.0,Hd=None,cap=.6,amp=.07,dims='estimated',ref='cong_vu_tru'),
 'space440':dict(src='src/s440_r1c2.png',box=None,tol=3,W=8.0,Hd=4.8,cap=.6,amp=.06,dims='estimated',ref='s440_r1c2'),
 'family':dict(src='src/s440_r0c2.png',box=None,tol=3,W=8.0,Hd=5.4,cap=.65,amp=.07,dims='estimated',ref='s440_r0c2'),
 'forest':dict(src=U+'cdf57499-image.png',box=None,tol=3,W=8.0,Hd=5.6,cap=.65,amp=.07,dims='estimated',ref='cong_rung'),
 'welcome':dict(src='src/s440_r1c1.png',box=None,tol=3,W=9.0,Hd=5.5,cap=.55,amp=.05,dims='estimated',ref='s440_r1c1'),
 'v':dict(src=U+'58b7669c-image.png',box=[70,30,1120,730],tol=3,W=8.04,Hd=4.28,cap=.48,amp=.04,dims='drawing',ref='cong_hinh_hoc'),
 'pin_o':dict(gw=128,air='valve',src='src/pin_f0.png',box=None,tol=3,Hs=1.2,W=0,Hd=None,cap=1.0,amp=.004,back=dict(src='src/pin_b0.png',box=None,tol=3),dims='estimated',ref='ki_bowling_hoi'),
 'pin_y':dict(gw=128,air='valve',src='src/pin_f1.png',box=None,tol=3,Hs=1.2,W=0,Hd=None,cap=1.0,amp=.004,back=dict(src='src/pin_b1.png',box=None,tol=3),dims='estimated',ref='ki_bowling_hoi'),
 'pin_r':dict(gw=128,air='valve',src='src/pin_f2.png',box=None,tol=3,Hs=1.2,W=0,Hd=None,cap=1.0,amp=.004,back=dict(src='src/pin_b2.png',box=None,tol=3),dims='estimated',ref='ki_bowling_hoi'),
 'pin_p':dict(gw=128,air='valve',src='src/pin_f3.png',box=None,tol=3,Hs=1.2,W=0,Hd=None,cap=1.0,amp=.004,back=dict(src='src/pin_b3.png',box=None,tol=3),dims='estimated',ref='ki_bowling_hoi'),
 'twist':dict(src='src/s440_r2c1.png',box=None,tol=3,W=10.0,Hd=5.5,cap=.6,amp=.04,dims='drawing',ref='s440_r2c1'),
}
GW=320
def load(c):
    im=np.asarray(Image.open(c['src']).convert('RGB'))
    if c.get('box'): b=c['box']; im=im[b[1]:b[3],b[0]:b[2]]
    m=seg(im,c['tol']); ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    return im[y0:y1,x0:x1].copy(), m[y0:y1,x0:x1].copy()
def bleed(im,m,r=10,er=3):
    out=im.copy(); me=cv2.erode(m,np.ones((2*er+1,2*er+1),np.uint8)); band=(cv2.dilate(m,np.ones((2*r+1,2*r+1),np.uint8))>0)&(me==0)
    return cv2.inpaint(out,band.astype(np.uint8)*255,3,cv2.INPAINT_TELEA) if band.any() else out
def depth(im,m,c):
    h,w=m.shape; s=c['W']/w   # m / px
    M=m.copy().astype(np.uint8); pad=int(.15*h); P=np.zeros((h+pad,w),np.uint8); P[:h]=M
    low=h-1-np.argmax(M[::-1],axis=0); has=M.any(0)
    for x in np.where(has&(low>=h-1-int(.04*h)))[0]: P[low[x]:,x]=1   # chân chạm đất: kéo dài xuống để không bị vát nhọn
    dt=cv2.distanceTransform(P,cv2.DIST_L2,5)[:h]
    capR=c['cap']/s; R=np.minimum(ndi.maximum_filter(dt,size=int(min(capR*2,151))|1),capR); d=np.minimum(dt,R)
    z=np.sqrt(np.maximum(0,2*R*d-d*d))
    g=cv2.cvtColor(cv2.GaussianBlur(im,(5,5),0),cv2.COLOR_RGB2GRAY); e=cv2.Canny(g,35,90); e=cv2.dilate(e,np.ones((2,2),np.uint8))
    inner=((M>0)&(e==0)).astype(np.uint8); dt2=cv2.distanceTransform(inner,cv2.DIST_L2,3); rb=.18/s
    z=z+ (c['amp']/s)*np.sqrt(np.minimum(dt2,rb)/rb)
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.2); z[M==0]=0
    return z*s, s
def rle(q):
    out=bytearray(); i=0; n=len(q)
    while i<n:
        if q[i]==0:
            j=i
            while j<n and q[j]==0 and j-i<255: j+=1
            out+=bytes([0,j-i]); i=j
        else: out.append(int(q[i])); i+=1
    return base64.b64encode(bytes(out)).decode()
def jpg(arr,w,q):
    im=Image.fromarray(arr); im=im.resize((w,max(1,round(arr.shape[0]*w/arr.shape[1]))),Image.LANCZOS); b=io.BytesIO(); im.save(b,'JPEG',quality=q,optimize=True); return b.getvalue()
def build(key,c,outdir):
    im,m=load(c); h,w=m.shape
    if c.get('Hs'): c=dict(c); c['W']=round(c['Hs']*w/h,3)
    z,s=depth(im,m,c)
    cell=max(c['W'],h*s)/c.get('gw',GW); gw=int(round(c['W']/cell)); gh=int(round(h*s/cell))
    Z=cv2.resize(z,(gw+1,gh+1),interpolation=cv2.INTER_AREA); Mk=cv2.resize(m.astype(np.float32),(gw+1,gh+1),interpolation=cv2.INTER_AREA)>.5
    zmax=float(Z[Mk].max()); q=np.zeros_like(Z,np.uint8); q[Mk]=np.clip(np.round(Z[Mk]/zmax*254)+1,1,255)
    q=np.pad(q,1)   # viền 0 quanh lưới để mặt trước/sau khép kín
    tex=bleed(im,m.astype(np.uint8)); hi=jpg(tex,min(1280,w),86); lo=jpg(tex,256 if w>=h else max(64,int(256*w/h)),72)
    os.makedirs(outdir,exist_ok=True); open(f'{outdir}/{key}_f.jpg','wb').write(hi)
    sy=(c['Hd']/(gh*cell)) if (c['dims']=='drawing' and c.get('Hd')) else 1.0
    spec=dict(nw=gw+3,nh=gh+3,sy=round(sy,4),gw=gw,gh=gh,cell=round(cell,5),zmax=round(zmax,4),d=rle(q.ravel()),lo='data:image/jpeg;base64,'+base64.b64encode(lo).decode(),hi=f'assets/relief/{key}_f.jpg',W=c['W'],H=round(gh*cell*sy,3),D=round(2*zmax,3))
    if c.get('back'):
        bi,bm=load(c['back']); bi=bi[:,::-1].copy(); bm=bm[:,::-1].copy()
        bi=cv2.resize(bi,(w,h)); bm=(cv2.resize(bm.astype(np.float32),(w,h))>.5).astype(np.uint8)
        bm2=cv2.erode(bm,np.ones((5,5),np.uint8)); ft=bleed(im,m.astype(np.uint8))
        comp=np.where(bm2[...,None]>0,bi,(ft*0.9).astype(np.uint8)).astype(np.uint8)   # chỗ ảnh sau không thấy (vd. mặt sau nhân vật đứng trước) lấy màu mặt trước
        bt=bleed(comp,m.astype(np.uint8)); open(f'{outdir}/{key}_b.jpg','wb').write(jpg(bt,min(1280,w),84))
        spec['loB']='data:image/jpeg;base64,'+base64.b64encode(jpg(bt,256 if w>=h else max(64,int(256*w/h)),70)).decode(); spec['hiB']=f'assets/relief/{key}_b.jpg'
        inter=(bm>0)&(m>0); spec['iouBack']=round(float(inter.sum()/((bm>0)|(m>0)).sum()),3)
    if not c.get('back'):
        # KHÔNG có ảnh mặt sau: suy luận mặt sau = cùng mảng màu của mặt trước nhưng trơn (bỏ chữ, mắt, hoạ tiết in) –
        # không dùng ảnh trước lật ngược (chữ bị ngược, nhân vật sai phía).
        k=max(21,(w//18)|1); ft=bleed(im,m.astype(np.uint8)); bt=cv2.medianBlur(ft,k); bt=cv2.GaussianBlur(bt,(0,0),2)
        bt=(bt.astype(np.float32)*.93).astype(np.uint8); open(f'{outdir}/{key}_b.jpg','wb').write(jpg(bt,min(1024,w),80))
        spec['loB']='data:image/jpeg;base64,'+base64.b64encode(jpg(bt,256,70)).decode(); spec['hiB']=f'assets/relief/{key}_b.jpg'; spec['backInferred']=1
    # số liệu kiểm: IoU giữa bóng lưới (lấy lại theo lưới) và mặt nạ ảnh gốc
    back=cv2.resize(Mk.astype(np.uint8),(w,h),interpolation=cv2.INTER_NEAREST); spec['iou']=round(float(((back>0)&(m>0)).sum()/((back>0)|(m>0)).sum()),4)
    spec['Hd']=c.get('Hd'); spec['dims']=c['dims']
    if c.get('air'): spec['air']=c['air']
    np.save(f'{outdir}/{key}_mask.npy',m); Image.fromarray(im).save(f'{outdir}/{key}_crop.png')
    return spec
if __name__=='__main__':
    keys=sys.argv[1:] or list(CFG); specs={}
    for k in keys:
        sp=build(k,CFG[k],'out'); specs[k]=sp
        print(k,'grid',sp['gw'],sp['gh'],'W×H×D',sp['W'],sp['H'],sp['D'],'Hd',sp['Hd'],'iou',sp['iou'],sp.get('iouBack'),'bytes d',len(sp['d']),'lo',len(sp['lo']))
    old=json.load(open('out/specs.json')) if os.path.exists('out/specs.json') else {}
    old.update(specs); json.dump(old,open('out/specs.json','w'))
