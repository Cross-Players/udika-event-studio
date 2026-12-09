#!/usr/bin/env python3
"""Đóng gói UDIKA Event Studio để triển khai: tách JavaScript ứng dụng khỏi index.html thành app.<hash>.js.

Lý do: index.html phải trả về với no-cache (để luôn thấy bản mới), còn app.<hash>.js có tên đổi theo nội dung
nên cho trình duyệt giữ cache dài hạn (immutable). Lần mở sau chỉ tải lại ~10 KB HTML thay vì ~300 KB.

Chạy:  python3 tools/build.py            → tạo thư mục dist/
Thứ tự tải giữ nguyên: three.min.js (đồng bộ, trong <head>) chạy trước, app.<hash>.js ở đúng vị trí script cũ.
"""
import hashlib, os, re, shutil, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read()
m=list(re.finditer(r'<script>(.*?)</script>',src,re.S))
# thẻ nhỏ là CDN dự phòng cho three.js (giữ nguyên trong HTML); thẻ lớn nhất là mã ứng dụng
m=[max(m,key=lambda x:len(x.group(1)))] if m else []
if not m or len(m[0].group(1))<100000: sys.exit('Không tìm thấy thẻ <script> chứa mã ứng dụng')
js=m[0].group(1); h=hashlib.sha256(js.encode()).hexdigest()[:10]; name=f'app.{h}.js'
out=os.path.join(ROOT,'dist'); shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
html=src[:m[0].start()]+f'<script src="{name}"></script>'+src[m[0].end():]
html=html.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
  f'<link rel="preload" href="{name}" as="script">\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',1)
# Tự lưu thư viện trên máy chủ mình (khuyên dùng khi bán): đặt three.min.js r128 vào vendor/three.min.js cạnh index.html.
# Khi đó trang tải bản trên máy chủ trước, CDN chỉ còn là dự phòng.
if os.path.exists(os.path.join(ROOT,'vendor','three.min.js')):
  shutil.copytree(os.path.join(ROOT,'vendor'),os.path.join(out,'vendor'))
  html=html.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
    '<script src="vendor/three.min.js"></script>\n<script>window.THREE||document.write(\'<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"><\\/script>\');</script>',1)
  print('Dùng vendor/three.min.js trên máy chủ, CDN làm dự phòng')
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(html)
open(os.path.join(out,name),'w',encoding='utf-8').write(js)
for f in ['udika-data.json']:
  if os.path.exists(os.path.join(ROOT,f)): shutil.copy(os.path.join(ROOT,f),out)
if os.path.isdir(os.path.join(ROOT,'thumbs')): shutil.copytree(os.path.join(ROOT,'thumbs'),os.path.join(out,'thumbs'))
open(os.path.join(out,'_headers'),'w').write(f"""# Netlify/Cloudflare Pages. Với nginx xem docs/07 mục 9.
/index.html
  Cache-Control: no-cache
/app.*.js
  Cache-Control: public, max-age=31536000, immutable
/vendor/*
  Cache-Control: public, max-age=2592000
/thumbs/*
  Cache-Control: public, max-age=604800
""")
print('dist/index.html', len(html.encode())//1024, 'KB ·', name, len(js.encode())//1024, 'KB')
