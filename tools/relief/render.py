import json, numpy as np, cv2, sys, os
from PIL import Image, ImageDraw, ImageFont
G=json.load(open('out/geo.json')); S=json.load(open('out/specs.json'))
def tex(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
def sample(T,uv):
    h,w,_=T.shape; x=np.clip(uv[:,0]*(w-1),0,w-1); y=np.clip((1-uv[:,1])*(h-1),0,h-1)
    return T[y.astype(int),x.astype(int)]
def render(key,view,size=(900,600),bg=(245,245,245)):
    g=G[key]; P=np.array(g['pos'],np.float32).reshape(-1,3); UV=np.array(g['uv'],np.float32).reshape(-1,2); I=np.array(g['idx'],np.int32).reshape(-1,3)
    nf=g['groups'][0][1]//3
    TF=tex(f'out/{key}_f.jpg'); TB=tex(f'out/{key}_b.jpg') if os.path.exists(f'out/{key}_b.jpg') else TF*0.91
    a,b,c=P[I[:,0]],P[I[:,1]],P[I[:,2]]; n=np.cross(b-a,c-a); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    cuv=(UV[I[:,0]]+UV[I[:,1]]+UV[I[:,2]])/3; col=np.where(np.arange(len(I))[:,None]<nf,sample(TF,cuv),sample(TB,cuv))
    yaw,pitch,persp={'truoc':(0,0,0),'sau':(180,0,0),'trai':(-90,0,0),'phai':(90,0,0),'cheo34':(-35,-18,1),'tren':(0,-89.9,0)}[view]
    cy,sy_=np.cos(np.radians(yaw)),np.sin(np.radians(yaw)); cp,sp=np.cos(np.radians(pitch)),np.sin(np.radians(pitch))
    ctr=(P.min(0)+P.max(0))/2
    def cam(X):
        X=X-ctr; x=X[:,0]*cy - X[:,2]*sy_; z=X[:,0]*sy_ + X[:,2]*cy; y=X[:,1]
        y2=y*cp - z*sp; z2=y*sp + z*cp; return np.stack([x,y2,z2],1)
    A,B,C=cam(a),cam(b),cam(c); N=cam(n+ctr)-cam(ctr[None]*0+ctr)  # quay pháp tuyến
    N=np.stack([n[:,0]*cy - n[:,2]*sy_, n[:,1], n[:,0]*sy_ + n[:,2]*cy],1); N=np.stack([N[:,0],N[:,1]*cp-N[:,2]*sp,N[:,1]*sp+N[:,2]*cp],1)
    vis=N[:,2]>0   # quay mặt về phía máy ảnh (+z)
    L=np.array([-.35,.55,.75]); L/=np.linalg.norm(L); sh=.72+.38*np.clip((N*L).sum(1),0,1)
    allp=np.concatenate([A,B,C]); W,H=size
    if persp:
        dist=max(P.max(0)-P.min(0))*1.6
        def proj(Q): f=dist/(dist-Q[:,2]); return np.stack([Q[:,0]*f,Q[:,1]*f],1)
        pa,pb,pc=proj(A),proj(B),proj(C); allx=np.concatenate([pa,pb,pc])
    else:
        pa,pb,pc=A[:,:2],B[:,:2],C[:,:2]; allx=np.concatenate([pa,pb,pc])
    mn,mx=allx.min(0),allx.max(0); s=min((W*.9)/(mx[0]-mn[0]+1e-6),(H*.9)/(mx[1]-mn[1]+1e-6)); off=np.array([W/2,H/2])-(mn+mx)/2*s*np.array([1,-1])
    def px(p): return np.stack([p[:,0]*s+off[0], -p[:,1]*s+off[1]],1)
    pa,pb,pc=px(pa),px(pb),px(pc)
    img=np.full((H*2,W*2,3),bg,np.uint8)   # vẽ gấp đôi rồi thu nhỏ để mịn
    depth=(A[:,2]+B[:,2]+C[:,2])/3; order=np.argsort(depth)
    colv=np.clip(col*sh[:,None],0,255).astype(np.uint8)
    for t in order:
        if not vis[t]: continue
        pts=np.round(np.array([pa[t],pb[t],pc[t]])*2).astype(np.int32)
        cv2.fillConvexPoly(img,pts,tuple(int(v) for v in colv[t]),lineType=cv2.LINE_8)
    img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
    return img,s
if __name__=='__main__':
    key=sys.argv[1]; views=['truoc','sau','trai','phai','cheo34','tren']; lab={'truoc':'Trước','sau':'Sau','trai':'Trái','phai':'Phải','cheo34':'Chéo 3/4','tren':'Trên xuống'}
    tiles=[]
    for v in views:
        im,_=render(key,v,(600,400)); I=Image.fromarray(im); d=ImageDraw.Draw(I); d.rectangle([0,0,600,22],fill=(30,30,30)); d.text((6,5),lab[v],fill='white'); tiles.append(I)
    sheet=Image.new('RGB',(1800,800),'white')
    for i,t in enumerate(tiles): sheet.paste(t,((i%3)*600,(i//3)*400))
    sheet.save(f'out/{key}_6goc.jpg',quality=86); print('ok',key)
