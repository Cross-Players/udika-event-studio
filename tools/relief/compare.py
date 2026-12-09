import json, numpy as np, cv2, sys
from PIL import Image, ImageDraw
from render import render, S
def front_metrics(key):
    crop=np.asarray(Image.open(f'out/{key}_crop.png').convert('RGB')); m=np.load(f'out/{key}_mask.npy')
    h,w=m.shape; sy=S[key].get('sy',1)
    im,_=render(key,'truoc',(w+int(w*.12),int(h*sy)+int(h*.12)),bg=(255,0,255))
    fg=~((im[...,0]>240)&(im[...,1]<15)&(im[...,2]>240))
    ys,xs=np.where(fg); R=im[ys.min():ys.max()+1,xs.min():xs.max()+1]; F=fg[ys.min():ys.max()+1,xs.min():xs.max()+1]
    R=cv2.resize(R,(w,h)); F=cv2.resize(F.astype(np.uint8),(w,h),interpolation=cv2.INTER_NEAREST)>0
    iou=(F&(m>0)).sum()/(F|(m>0)).sum()
    L1=cv2.cvtColor(R,cv2.COLOR_RGB2LAB).astype(float); L2=cv2.cvtColor(crop,cv2.COLOR_RGB2LAB).astype(float)
    both=F&(m>0); er=cv2.erode(both.astype(np.uint8),np.ones((7,7),np.uint8))>0
    dE=np.sqrt(((L1-L2)**2).sum(2))[er]
    return dict(iou=round(float(iou),4),dE_median=round(float(np.median(dE)),2),dE_p90=round(float(np.percentile(dE,90)),2)), R, crop
def sheet(key,title):
    met,R,crop=front_metrics(key)
    six=Image.open(f'out/{key}_6goc.jpg')
    H=360; a=Image.fromarray(crop); a.thumbnail((880,H)); b=Image.fromarray(R); b.thumbnail((880,H))
    out=Image.new('RGB',(1800,H+60+800),'white'); d=ImageDraw.Draw(out)
    d.text((10,8),f'{title}  |  TRÁI: ảnh gốc (chính diện)  PHẢI: render 3D cùng góc  |  IoU bóng={met["iou"]}  ΔE trung vị={met["dE_median"]}  ΔE p90={met["dE_p90"]}',fill='black')
    out.paste(a,(10,40)); out.paste(b,(910,40)); out.paste(six,(0,H+60)); out.save(f'out/{key}_sosanh.jpg',quality=85)
    return met
if __name__=='__main__':
    res={}
    for k in sys.argv[1:]:
        import subprocess; subprocess.run(['python3','render.py',k],check=True,capture_output=True)
        res[k]=sheet(k,k); print(k,res[k])
    old=json.load(open('out/metrics.json')) if __import__('os').path.exists('out/metrics.json') else {}
    old.update(res); json.dump(old,open('out/metrics.json','w'),indent=1)
