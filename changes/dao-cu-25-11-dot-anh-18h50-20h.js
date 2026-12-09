/* ===== ĐỢT ẢNH 25/11 18:50 (12 ảnh): đối chiếu trước khi dựng – tất cả là mẫu mới / bản sửa CHỜ DUYỆT =====
   Kích thước suy từ người trong ảnh (cao ~1,65 m) khi ảnh không ghi số đo – ghi rõ trong tên là "ước tính". */
function udxFacing(x,z){ return Math.atan2(-x,-z); }   /* góc quay để người ở (x,z) nhìn vào tâm */

/* --- Ảnh 1: đưa bóng bằng dây đai thắt lưng (khác kt_balanceball = vòng dù): vòng Ø~0,75 m, 16 dây đai đen tới đai lưng từng người, bóng tập đỏ Ø~0,75 m --- */
function udxBeltBall(g,withPeople){ const n=16, R=withPeople?2.35:2.6, hy=withPeople?.72:.03, K=VINYL('#151515'), C={}, V=c=>C[c]||(C[c]=VINYL(c));
  const hoop=new THREE.Mesh(new THREE.TorusGeometry(.38,.025,8,40),V('#7cc243')); hoop.rotation.x=PI/2; hoop.position.y=hy; g.add(hoop);
  const hoop2=new THREE.Mesh(new THREE.TorusGeometry(.38,.026,8,40,PI*.7),V('#f2d21b')); hoop2.rotation.x=PI/2; hoop2.position.y=hy; g.add(hoop2);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.37,28,20),new THREE.MeshStandardMaterial({color:LIN('#e8352a'),roughness:.35})); ball.position.y=hy+.37-.03; g.add(ball);
  for(let i=0;i<n;i++){ const a=i/n*PI*2+.1, ca=Math.cos(a), sa=Math.sin(a), wy=withPeople?.98:.012;
    const A=new THREE.Vector3(ca*.38,hy,sa*.38), B=new THREE.Vector3(ca*(R-.22),wy,sa*(R-.22)), L=A.distanceTo(B);
    const st=new THREE.Mesh(new THREE.BoxGeometry(.04,.004,L),K); st.position.copy(A).add(B).multiplyScalar(.5); st.lookAt(B); g.add(st);
    const belt=new THREE.Mesh(new THREE.TorusGeometry(.2,.018,4,20),K); belt.rotation.x=PI/2; belt.scale.set(1,.72,1); belt.position.set(ca*R,withPeople?.98:.02,sa*R); belt.rotation.z=-a; g.add(belt);
    if(withPeople) udxPerson(g,ca*R,sa*R,{ry:udxFacing(ca*R,sa*R),shirt:'#f4f4f4',vest:'#1e5bd8',pants:'#ff7a3d',cap:'#ffffff',arms:'hands'}); } }
defNew('ud_beltball','Đưa bóng bằng dây đai thắt lưng (vòng Ø0,75 m, 16 dây, bóng Ø0,75 m – kích thước ước tính)',['dua bong day dai','bong do vong day','day dai that lung','giu bong tap the','vong day bong do'],(g,h)=>{ udxBeltBall(g,false); udxCompact(g); });
defNew('ud_beltball_nguoi','Đưa bóng bằng dây đai thắt lưng – 16 người (minh họa)',['dua bong day dai co nguoi','giu bong tap the nguoi'],(g,h)=>{ udxBeltBall(g,true); udxCompact(g); });

/* --- Ảnh 2: băng chuyền vải tập thể (xe tăng) loại dài cho ~10 người: vòng vải in sọc chữ V xanh–cam trên nền trắng, cao ~2,1 m, rộng ~0,9 m --- */
function udxTankLoop(g,people){ const n=people||10, sp=.55, Ls=n*sp, R=1.05, W=.95;
  const tex=cvTex(1024,128,(c,w,hh)=>{ c.fillStyle='#f5f6fa'; c.fillRect(0,0,w,hh); for(let i=0;i<6;i++){ const x0=i*w/6; c.fillStyle='#3d8fe0'; c.beginPath(); c.moveTo(x0+10,0); c.lineTo(x0+60,hh/2); c.lineTo(x0+10,hh); c.lineTo(x0+40,hh); c.lineTo(x0+90,hh/2); c.lineTo(x0+40,0); c.closePath(); c.fill();
      c.fillStyle='#f0a050'; c.beginPath(); c.moveTo(x0+70,0); c.lineTo(x0+110,hh/2); c.lineTo(x0+70,hh); c.lineTo(x0+82,hh); c.lineTo(x0+122,hh/2); c.lineTo(x0+82,0); c.closePath(); c.fill(); } },[3,1]);
  const pts=[]; const N=80; const per=2*Ls+2*PI*R;
  for(let i=0;i<=N;i++){ let d=i/N*per, x,y; if(d<Ls){ x=-Ls/2+d; y=0; } else if((d-=Ls)<PI*R){ const a=-PI/2+d/R; x=Ls/2+Math.cos(a)*R; y=R+Math.sin(a)*R; } else if((d-=PI*R)<Ls){ x=Ls/2-d; y=2*R; } else { d-=Ls; const a=PI/2+d/R; x=-Ls/2+Math.cos(a)*R; y=R+Math.sin(a)*R; }
    pts.push([x,y+.01]); }
  const pos=[],uv=[],idx=[]; pts.forEach(([x,y],i)=>{ pos.push(x,y,-W/2, x,y,W/2); uv.push(i/N,0, i/N,1); if(i<N){ const k=i*2; idx.push(k,k+1,k+2, k+1,k+3,k+2); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,roughness:.75,side:THREE.DoubleSide})); g.add(m); return {Ls,R}; }
defNew('ud_tankloop','Băng chuyền vải tập thể "xe tăng" loại dài ~10 người (~7,6 × 0,95 × 2,1 m – ước tính)',['bang chuyen vai','xe tang vai','bat banh xe dai','banh xich vai','di tap the trong vai'],(g,h)=>{ udxTankLoop(g,10); });
defNew('ud_tankloop_nguoi','Băng chuyền vải tập thể – 10 người đi bên trong (minh họa)',['bang chuyen vai co nguoi','xe tang vai nguoi'],(g,h)=>{ const {Ls}=udxTankLoop(g,10);
  for(let i=0;i<10;i++){ const x=-Ls/2+.3+i*.55; udxPerson(g,x,0,{ry:PI/2,shirt:'#1d1d1d',vest:['#ff7a1a','#e8262b','#f2c21a'][i%3],pants:'#222',cap:'#ff7a1a',arms:'up',h:1.62}); } udxCompact(g); });

/* --- Ảnh 3: xếp tháp khối bằng dây (khác ud_stringcrane = bảng gỗ chữ): vòng tâm đỏ, ~12 dây trắng, kẹp giữ khối; khối xốp màu có rãnh xếp chồng --- */
function udxStringTower(g,withPeople){ const n=12, cols=['#3cbf3a','#e5352b','#3cbf3a','#f2d74a','#e5352b','#3a62d0','#ee77c4','#f2d74a','#3a62d0','#ee77c4'], bs=.17, M={}, V=c=>M[c]||(M[c]=PLASTIC(c));
  const pad=new THREE.Mesh(new THREE.BoxGeometry(.42,.008,.42),V('#f4d21b')); pad.position.y=.004; g.add(pad);
  for(let i=0;i<cols.length;i++){ const b=new THREE.Mesh(new THREE.BoxGeometry(bs,bs*1.25,bs),V(cols[i])); b.position.set((i%2?.006:-.004),bs*1.25*(i+.5),0); g.add(b);
    const sl=new THREE.Mesh(new THREE.BoxGeometry(.03,bs*.8,bs*1.02),V('#202020')); sl.position.set(b.position.x+bs*.36,b.position.y,0); g.add(sl); }
  const topY=bs*1.25*cols.length, R=withPeople?1.9:1.1, hx=withPeople?0:.75, hubY=withPeople?topY+.5:.02;   /* không người: vòng + kẹp đặt dưới đất, dây trải tròn (không treo lơ lửng) */
  const hub=new THREE.Mesh(new THREE.TorusGeometry(.05,.015,8,18),V('#e5352b')); hub.rotation.x=PI/2; hub.position.set(hx,hubY,0); g.add(hub);
  const cl=new THREE.Mesh(new THREE.BoxGeometry(.07,.16,.05),V('#9aa0a6')); if(withPeople){ cl.position.y=topY+.12; udxRod(g,[0,topY+.2,0],[0,hubY,0],.004,V('#ffffff'),5); } else { cl.rotation.z=PI/2; cl.position.set(hx-.15,.036,0); } g.add(cl);
  for(let i=0;i<n;i++){ const a=i/n*PI*2; const end=withPeople?[Math.cos(a)*(R-.06),1.93,Math.sin(a)*(R-.06)]:[hx+Math.cos(a)*R*.9,.006,Math.sin(a)*R*.9];
    udxRod(g,[hx+Math.cos(a)*.05,withPeople?hubY:.006,Math.sin(a)*.05],end,.005,V('#ffffff'),4);
    if(withPeople) udxPerson(g,Math.cos(a)*R,Math.sin(a)*R,{ry:udxFacing(Math.cos(a)*R,Math.sin(a)*R),shirt:'#f0f0f0',vest:'#e8452a',pants:'#2b2b2b',arms:'up'}); } }
defNew('ud_stringtower','Xếp tháp khối xốp bằng dây kéo (12 dây, 10 khối ~17 cm – kích thước ước tính)',['xep thap bang day','keo day xep khoi','thap khoi mau','can cau day','xep thap tap the'],(g,h)=>{ udxStringTower(g,false); udxCompact(g); });
defNew('ud_stringtower_nguoi','Xếp tháp khối bằng dây kéo – 12 người (minh họa)',['xep thap bang day co nguoi'],(g,h)=>{ udxStringTower(g,true); udxCompact(g); });

/* --- Ảnh 4–5: phao hơi nhiều lỗ (đĩa hơi có lỗ chui, tay cầm xanh, đáy viền đen) – Ø và độ dày ước tính theo người trong ảnh --- */
function udxHoleRaft(g,holes,top,inner,D){ const R=D/2, th=.36, K=VINYL('#1b1b1b'), T=VINYL(top), I=VINYL(inner), Hd=VINYL('#1f57c8');
  const sh=new THREE.Shape(); sh.absarc(0,0,R-.05,0,PI*2,false); const pos=holes===7?[[0,0],...[0,1,2,3,4,5].map(i=>[Math.cos(i*PI/3)*R*.58,Math.sin(i*PI/3)*R*.58])]:[0,1,2,3].map(i=>[Math.cos(i*PI/2+PI/4)*R*.46,Math.sin(i*PI/2+PI/4)*R*.46]);
  const hr=holes===7?R*.22:R*.25; pos.forEach(([x,y])=>{ const p=new THREE.Path(); p.absarc(x,y,hr+.05,0,PI*2,true); sh.holes.push(p);   /* +0,05 bù phần mép bo */ });
  const geo=new THREE.ExtrudeGeometry(sh,{depth:th*.47,bevelEnabled:true,bevelThickness:.15,bevelSize:.05,bevelSegments:5,curveSegments:28}); geo.rotateX(-PI/2);   /* mép bo tròn như phao bơm căng */
  const m=new THREE.Mesh(geo,T); m.position.y=.16; g.add(m);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(R-.1,.13,10,48),K); ring.rotation.x=PI/2; ring.position.y=.13; g.add(ring);
  pos.forEach(([x,y])=>{ const t=new THREE.Mesh(new THREE.CylinderGeometry(hr+.005,hr+.005,.3,24,1,true),I); t.material.side=THREE.DoubleSide; t.position.set(x,.17,-y); g.add(t);
    for(let k=0;k<2;k++){ const a=Math.atan2(-y,x)+(k?.5:-.5)+(x===0&&y===0?PI/2:0); const hd=new THREE.Mesh(new THREE.TorusGeometry(.06,.018,5,10,PI),Hd); hd.scale.set(1,.55,1); hd.position.set(x+Math.cos(a)*(hr+.09),.47,-y+Math.sin(a)*(hr+.09)); hd.rotation.set(0,-a,0); g.add(hd); } }); }
defPending('ringfloat','Phao hơi 7 lỗ chui (Ø~2,2 m, dày ~0,5 m – ước tính) cam / vàng',['phao hoi nhieu lo','phao 7 lo','phao lo chui','dia hoi nhieu lo','phao hoi team building'],(g,h)=>{ udxHoleRaft(g,7,'#f2722c','#1b1b1b',2.2); udxCompact(g); });
defNew('ud_holeraft4','Phao hơi 4 lỗ chui (Ø~1,8 m, dày ~0,5 m – ước tính) đỏ',['phao hoi 4 lo','phao lo chui 4','dia hoi 4 lo'],(g,h)=>{ udxHoleRaft(g,4,'#e5352b','#f1efe8',1.8); udxCompact(g); });

/* --- Ảnh 6 + 12: đường chạy né bóng treo (vòm cam, xà đen dọc, bóng treo dây, đế đen viền vàng, 2 làn) – kích thước ước tính --- */
defNew('ud_ballswing','Đường chạy né bóng treo hơi 2 làn (~10 × 5 × 3,2 m – ước tính)',['ne bong treo','duong chay ne bong','bong treo hoi','vom cam bong treo','nha hoi bong lac'],(g,h)=>{
  const C={}, V=c=>C[c]||(C[c]=VINYL(c)); const L=10, W=5, O='#f5821f', K='#151515', Yl='#d9cf2a';
  slabAB2(g,[-L/2,.22,0],[L/2,.22,0],W,.44,V(K),.12); h.box(L-.3,.08,W-.3,V(Yl),0,.48,0); slabAB2(g,[-L/2+.6,.62,0],[L/2-.6,.62,0],.5,.28,V(Yl),.12);
  [[-L/2+.6,-W/2+.7,L/2-.6,-W/2+.7],[-L/2+.6,W/2-.7,L/2-.6,W/2-.7]].forEach(([a,b,c,d])=>slabAB2(g,[a,.6,b],[c,.6,d],.22,.22,V(Yl),.1));
  const xs=[-L/2+.35,-L/2+.35+3.1,-L/2+.35+6.2,L/2-.35], ph=2.3, R=W/2-.35;
  xs.forEach(x=>{ [-1,1].forEach(s=>tubeAB(g,[x,.5,s*R],[x,ph,s*R],.24,V(O))); const a=new THREE.Mesh(new THREE.TorusGeometry(R,.24,12,36,PI),V(O)); a.rotation.y=PI/2; a.scale.set(1,.42,1); a.position.set(x,ph,0); g.add(a); });
  [-1,1].forEach(s=>[R*.95,R*.35].forEach((zz,k)=>{ const y=ph+(k?Math.sqrt(1-(zz/R)**2)*R*.42:.05); tubeAB(g,[xs[0],y,s*zz],[xs[3],y,s*zz],.17,V(K)); }));
  const bc=['#c81e1e','#d6d021','#e0721b','#22b83a','#a51fb4','#a51fb4'];
  for(let b=0;b<3;b++) [-1,1].forEach((s,si)=>[0,1].forEach(k=>{ const x=xs[b]+1.1+k*.85, z=s*R*(k?.35:.95), top=ph+(k?.85:.05); const by=.95; udxRod(g,[x,top,z],[x,by+.27,z],.006,V('#d33'),4);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(.27,18,14),V(bc[(b*2+si+k)%6])); ball.position.set(x,by,z); g.add(ball); }));
  [-1,1].forEach(s=>{ const ring=new THREE.Mesh(new THREE.TorusGeometry(.32,.08,8,24),V(K)); ring.position.set(xs[3]-.9,ph+.75,s*R*.35); g.add(ring); });
  blower(g,L/2+.8,-W/2+.6,PI); udxCompact(g); });

/* --- Ảnh 7: mê cung hơi khung ống đỏ – mỗi đoạn vách là khung ống (ống trên, ống dưới, cột 2 đầu) căng tấm đen; thanh vàng = đoạn chắn thấp; 2 ống nối xanh dương ở 2 bên.
   Bố cục 7 × 7 ô chép từ ảnh render (lưới đọc theo phối cảnh, sai số ±1/2 ô); kích thước ô 1 m và cao 1,6 m là ƯỚC TÍNH – ảnh không có số đo; ảnh render không thấy cửa vào. --- */
defNew('ud_airmaze_red','Mê cung hơi khung ống đỏ, vách tấm đen (7 × 7 ô – kích thước ước tính ~7 × 7 × 1,6 m)',['me cung hoi do','me cung khung ong','maze luoi','me cung hoi luoi'],(g,h)=>{
  const C={}, V=c=>C[c]||(C[c]=VINYL(c)); const N=7, cs=1, Hh=1.6, r=.13, Rd='#e01a1a';
  const net=new THREE.MeshStandardMaterial({color:LIN('#0d0d0d'),roughness:.9,side:THREE.DoubleSide});
  const o=N*cs/2, P=c=>c*cs-o, posts=new Set();
  const post=(x,z)=>{ const k=x.toFixed(2)+','+z.toFixed(2); if(posts.has(k)) return; posts.add(k); udxRod(g,[x,0,z],[x,Hh,z],r,V(Rd),12); const s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),V(Rd)); s.position.set(x,Hh,z); g.add(s); };
  const wall=(x1,z1,x2,z2)=>{ udxRod(g,[x1,Hh,z1],[x2,Hh,z2],r,V(Rd),12); udxRod(g,[x1,r*.8,z1],[x2,r*.8,z2],r*.8,V(Rd),12); post(x1,z1); post(x2,z2);
    const L=Math.hypot(x2-x1,z2-z1), p=new THREE.Mesh(new THREE.PlaneGeometry(L,Hh-2*r),net); p.position.set((x1+x2)/2,Hh/2,(z1+z2)/2); p.rotation.y=-Math.atan2(z2-z1,x2-x1); g.add(p); };
  const bar=(x1,z1,x2,z2)=>{ udxRod(g,[x1,Hh*.62,z1],[x2,Hh*.62,z2],.09,V('#f2d21b'),10); post(x1,z1); post(x2,z2); };
  const Hw=(r0,a,b)=>wall(P(a),P(r0),P(b),P(r0)), Vw=(c0,a,b)=>wall(P(c0),P(a),P(c0),P(b));
  Hw(0,0,7); Hw(7,0,7); Vw(0,0,7); Vw(7,0,7);
  [[1,3,4],[1,5,6],[2,0,3],[2,4,5],[2,6,7],[3,3,4],[3,5,6],[4,0,1],[4,2,3],[4,4,6],[5,0,2],[5,3,7],[6,.8,3]].forEach(a=>Hw(...a));
  [[1,0,1],[1,2,4],[2,1,2],[2,3,6],[2,6,7],[3,1,4],[4,0,1],[4,1,5],[4,5,6],[5,1,2],[6,1,2],[6,2,4],[5.35,6.35,7],[6.4,6.35,7],[.8,6,6.7]].forEach(a=>Vw(...a));
  [[1,6,7],[3,6,7],[4,3,4],[4,6,7]].forEach(([r0,a,b])=>bar(P(a),P(r0),P(b),P(r0))); [[2,0,1],[4,6,7]].forEach(([c0,a,b])=>bar(P(c0),P(a),P(c0),P(b)));
  [[-1,1.5],[1,1.4]].forEach(([s,rw])=>udxRod(g,[s*o,Hh*.55,P(rw)],[s*(o+.5),Hh*.55,P(rw)],.07,V('#1f4fd6'),10));
  udxCompact(g); });

/* --- Ảnh 8: liên hoàn đế xanh dương có cầu trượt cuối, 2 hầm bán nguyệt, khung xà ngang, cổng vào xanh lá rời – ~13 × 3,2 m (ước tính) --- */
defNew('ud_obstacle_slide','Nhà hơi liên hoàn đế xanh có cầu trượt (hầm chui, khung xà, ~13 × 3,2 × 3,6 m – ước tính)',['lien hoan cau truot','nha hoi lien hoan xanh','lien hoan ham chui','vuot chuong ngai co cau truot'],(g,h)=>{
  const C={}, V=c=>C[c]||(C[c]=VINYL(c)); const B='#2f84e0', Bd='#1d5fc4', Y='#f2d02a', G='#43b83a', R='#e5352b', L=13, W=3.2;
  slabAB2(g,[-L/2,.25,0],[L/2-1.2,.25,0],W,.5,V(B),.2);
  for(let i=0;i<6;i++){ const x=1.2+i*.62; h.box(.31,.02,W-.6,V(i%2?B:R),x,.51,0); }
  [-1,1].forEach(s=>slabAB2(g,[-.6,.72,s*(W/2-.12)],[L/2-1.5,.72,s*(W/2-.12)],.24,.45,V(B),.1));   /* thành bên thấp như ảnh */
  /* cầu trượt cuối: mặt leo + máng trượt + thành vàng–xanh lá + vòm đỏ trên đỉnh */
  const top=3.4, xt=-4.3; const slope=(ax,ay,bx,by,col,w)=>{ const L2=Math.hypot(bx-ax,by-ay), p=new THREE.Group(); p.position.set((ax+bx)/2,(ay+by)/2,0); p.rotation.z=Math.atan2(by-ay,bx-ax); g.add(p); const m=new THREE.Mesh(pillowGeo(w,.3,L2,.12),V(col)); m.rotation.y=PI/2; p.add(m); };
  slope(xt+1.6,.55,xt,top,B,W-.9); slope(xt,top,-L/2+.2,.6,'#58b4ff',W-.9);
  [-1,1].forEach(s=>{ const z=s*(W/2-.22); slabAB2(g,[-L/2+.3,1.0,z],[xt,top+.55,z],.3,.55,V(Y),.12); slabAB2(g,[-L/2+.3,.6,z],[xt,top,z],.32,.3,V(G),.12); slabAB2(g,[xt,top+.55,z],[xt+1.7,1.0,z],.3,.55,V(Y),.12); });
  [-1,1].forEach(s=>tubeAB(g,[xt+.1,top,s*(W/2-.25)],[xt+.1,top+1.0,s*(W/2-.25)],.17,V(R))); tubeAB(g,[xt+.1,top+1.0,-(W/2-.25)],[xt+.1,top+1.0,W/2-.25],.17,V(R));
  /* khung cổng đỏ, khối vàng, khung xà xanh lá */
  const frame=(x,col,hh,bars)=>{ [-1,1].forEach(s=>tubeAB(g,[x,.5,s*(W/2-.25)],[x,hh,s*(W/2-.25)],.2,V(col))); tubeAB(g,[x,hh,-(W/2-.25)],[x,hh,W/2-.25],.2,V(col)); (bars||[]).forEach(y=>tubeAB(g,[x,y,-(W/2-.3)],[x,y,W/2-.3],.14,V(col))); };
  frame(-2.3,R,2.4); frame(-1.3,Y,2.1); frame(-.5,Y,2.1); [-1,1].forEach(s=>slabAB2(g,[-1.3,1.25,s*(W/2-.25)],[-.5,1.25,s*(W/2-.25)],.3,1.4,V(Y),.12)); frame(.35,G,2.0,[1.1,1.6]); frame(.95,G,2.0);
  /* hầm chui bán trụ kín (vải) dài ~1,2 m, viền ống 2 đầu màu khác – như ảnh */
  const tun=(x,c1,c2)=>{ const sh=new THREE.Mesh(new THREE.CylinderGeometry(.82,.82,1.2,28,1,true,0,PI),V(c1)); sh.material.side=THREE.DoubleSide; sh.rotation.z=PI/2; sh.position.set(x,.5,0); g.add(sh);
    for(let i=0;i<4;i++){ const rb=new THREE.Mesh(new THREE.TorusGeometry(.84,.05,6,24,PI),V(c1)); rb.rotation.y=PI/2; rb.position.set(x-.45+i*.3,.5,0); g.add(rb); }
    [-1,1].forEach(e=>{ const rim=new THREE.Mesh(new THREE.TorusGeometry(.82,.14,10,28,PI),V(c2)); rim.rotation.y=PI/2; rim.position.set(x+e*.6,.5,0); g.add(rim); }); };
  tun(2.4,Y,G); tun(3.6,R,G);
  /* cổng vào rời bên ngoài: vòm xanh lá trên 2 ống chân vàng */
  const xg=L/2+.2; [-1,1].forEach(s=>{ tubeAB(g,[xg,.17,s*1.5-.5],[xg,.17,s*1.5+.5],.17,V(Y)); tubeAB(g,[xg,.3,s*1.5],[xg,1.9,s*1.5],.2,V(G)); }); tubeAB(g,[xg,1.95,-1.5],[xg,1.95,1.5],.2,V(G));
  [-3.5,0,3].forEach(x=>[-1,1].forEach(s=>tubeAB(g,[x,.3,s*(W/2)],[x,.3,s*(W/2+.4)],.1,V(Bd))));
  blower(g,-L/2+1,-W/2-1,0); udxCompact(g); });

/* --- Ảnh 9 (đỏ–vàng, vòm đỏ) và ảnh 10 (đỏ–vàng, vòm xanh): cùng kết cấu liên hoàn 2 cụm leo–trượt + vòm như kt_obstacle14 bản sửa --- */
function udxObstacle2(g,h,c){ const CC={}, V=x=>CC[x]||(CC[x]=VINYL(x)); const L=14, W=3.6;
  const rr=(sh,x,y,w,hh,r)=>{ sh.moveTo(x+r,y); sh.lineTo(x+w-r,y); sh.quadraticCurveTo(x+w,y,x+w,y+r); sh.lineTo(x+w,y+hh-r); sh.quadraticCurveTo(x+w,y+hh,x+w-r,y+hh); sh.lineTo(x+r,y+hh); sh.quadraticCurveTo(x,y+hh,x,y+hh-r); sh.lineTo(x,y+r); sh.quadraticCurveTo(x,y,x+r,y); };
  const ext=(sh,d,bev=.1)=>new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:8});
  const add=(geo,col,x,y,z,ry=0)=>{ const m=new THREE.Mesh(geo,V(col)); m.position.set(x,y,z); m.rotation.y=ry; g.add(m); return m; };
  slabAB2(g,[-L/2,.3,0],[L/2,.3,0],W,.6,V(c.base),.22); h.box(L-.5,.06,W-.5,V(c.floor),0,.62,0); slabAB2(g,[-L/2,.1,0],[L/2,.1,0],W+.06,.2,V(c.trim),.08);
  /* 2 đầu: vách có cửa sổ chữ nhật viền màu */
  [-1,1].forEach(e=>{ const x=e*(L/2-.6); [-1,1].forEach(s=>{ const sh=new THREE.Shape(); rr(sh,-.9,0,1.8,1.9,.25); const hl=new THREE.Path(); rr(hl,-.55,.55,1.1,1.0,.2); sh.holes.push(hl); add(ext(sh,.32),c.wall,x,.62,s*(W/2-.2)-.16);
      const fr=new THREE.Shape(); rr(fr,-.68,.42,1.36,1.26,.25); const fh=new THREE.Path(); rr(fh,-.55,.55,1.1,1.0,.2); fr.holes.push(fh); add(ext(fr,.06,.03),c.trim,x,.62,s*(W/2-.2)+s*.2-.03); });
    const end=new THREE.Shape(); rr(end,-W/2+.1,0,W-.2,1.9,.25); const dh=new THREE.Path(); rr(dh,-.7,.05,1.4,1.3,.25); end.holes.push(dh); add(ext(end,.32),c.wall,e*(L/2-.2)-(e>0?.32:0),.62,0,PI/2); });
  /* cụm cột */
  [[-5.4,-.9],[-5.4,.3],[-5.0,-.3],[-5.0,.9],[-4.6,-.9],[-4.6,.3],[4.6,-.9],[4.6,.3],[5.0,-.3],[5.0,.9],[5.4,-.9],[5.4,.3]].forEach(([x,z],i)=>{ const col=c.pillars[i%c.pillars.length]; h.cyl(.19,.19,1.4,V(col),x,1.32,z,null,16); h.sph(.19,V(col),x,2.02,z); });
  /* 2 cụm leo – trượt chữ A + vòm */
  const climb=(x)=>{ const hb=1.85, ht=3.0, tw=.38; const tri=(k)=>{ const s=new THREE.Shape(); s.moveTo(-hb*k,0); s.lineTo(hb*k,0); s.lineTo(tw,ht*(.35+.65*k)); s.lineTo(-tw,ht*(.35+.65*k)); s.closePath(); return s; };
    [-1,1].forEach(side=>{ const z0=side*(W/2-.1); c.aframe.forEach((col,i)=>add(ext(tri([1,.88,.8,.72][i]),.28,.08),col,x,.62,z0-.14+side*[0,.06,.1,.14][i])); });
    const L2=Math.hypot(1.7,2.35), ang=Math.atan2(2.35,1.7);
    [1,-1].forEach(dir=>{ const p=new THREE.Group(); p.position.set(x-dir*.85,.62+1.17,0); p.rotation.z=dir*ang; g.add(p); const m=new THREE.Mesh(pillowGeo(W-.7,.3,L2,.12),V(dir>0?c.climb:c.slide)); m.rotation.y=PI/2; p.add(m);
      if(dir>0) for(let i=0;i<5;i++) for(let j=0;j<4;j++){ const hb2=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),V(c.holds)); hb2.position.set(-L2/2+.35+i*(L2-.7)/4,.17,-1.05+j*.7+(i%2)*.35); p.add(hb2); } });
    const ay=.62+ht+.05, R=W/2-.15;
    if(c.archX) c.archX.forEach(dx=>{ [[R,.2,c.arch[0]],[R-.32,.14,c.arch[1]]].forEach(([rr,tt,col])=>{ const a=new THREE.Mesh(new THREE.TorusGeometry(rr,tt,12,40,PI),V(col)); a.rotation.y=PI/2; a.position.set(x+dx,ay-.6,0); g.add(a); }); });   /* vòm rời 2 màu (ngoài/trong) */
    else c.arch.forEach((col,k)=>{ const a=new THREE.Mesh(new THREE.TorusGeometry(R,.2,12,40,PI),V(col)); a.rotation.y=PI/2; a.position.set(x+(k?.17:-.17)*(c.arch.length>1?1:0),ay,0); g.add(a); }); };
  climb(-2.6); climb(2.6);
  /* giữa: khối leo xếp tầng gối hơi sọc ngang 2 màu (nhìn từ cạnh thấy các sọc ngang như ảnh) */
  if(c.mid==='roll'){ for(let i=0;i<8;i++){ const m=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,W-1,6,1,false,i*PI/4,PI/4),V(c.roller[i%2])); m.rotation.x=PI/2; m.position.set(0,.62+.6,0); g.add(m); }   /* con lăn sọc dọc 2 màu, viền 2 đầu */
    [-1,1].forEach(s=>{ const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.1,8,28),V(c.rollRim||c.trim)); r.position.set(0,.62+.6,s*(W/2-.5)); g.add(r); }); }
  else for(let i=0;i<4;i++){ const m=new THREE.Mesh(pillowGeo(1.4,.44,W-.8,.15),V(c.roller[(i+1)%2])); m.position.set(0,.62+.23+i*.45,0); g.add(m); }
  [-1,1].forEach(s=>tubeAB(g,[-.55,.65,s*(W/2-.2)],[.55,.65,s*(W/2-.2)],.22,V(c.wall)));
  [-4.5,-1.5,1.5,4.5].forEach(x=>blower(g,x,W/2+1.2,PI)); }
defNew('ud_obstacle_ry','Nhà hơi liên hoàn đỏ–vàng 2 vòm đỏ (~14 × 3,6 × 5,4 m – ước tính)',['lien hoan do vang','nha hoi lien hoan do','lien hoan 2 vom do','vuot chuong ngai do vang'],(g,h)=>{
  udxObstacle2(g,h,{base:'#e3262a',floor:'#e3262a',trim:'#f5d21b',wall:'#e3262a',pillars:['#f5d21b','#e3262a'],aframe:['#e3262a','#f5d21b','#e3262a','#e3262a'],climb:'#f5d21b',slide:'#f5d21b',holds:'#e3262a',arch:['#e3262a','#f5d21b'],roller:['#e3262a','#f5d21b']}); udxCompact(g); });
defNew('ud_obstacle_ryb','Nhà hơi liên hoàn đỏ–vàng 2 vòm xanh dương (~14 × 3,6 × 5,4 m – ước tính)',['lien hoan do vang vom xanh','nha hoi lien hoan vom xanh'],(g,h)=>{
  udxObstacle2(g,h,{base:'#e3262a',floor:'#e3262a',trim:'#f5d21b',wall:'#f5c518',pillars:['#f5d21b','#e3262a'],aframe:['#f5c518','#1f57c8','#f5c518','#e3262a'],climb:'#f5d21b',slide:'#f5d21b',holds:'#e3262a',arch:['#1f57c8','#f5c518'],roller:['#e3262a','#f5d21b']}); udxCompact(g); });

/* ===== ĐỢT ẢNH 25/11 18:57 (đợt 2 – 13 ảnh): mẫu mới CHỜ DUYỆT. Kích thước "ước tính" khi ảnh không ghi số đo. ===== */
/* --- Ảnh 1: liên hoàn trắng–xanh dương, 4 vòm vàng (2 vòm rời trên mỗi cụm leo), con lăn sọc xanh–trắng ở giữa --- */
defNew('ud_obstacle_bw','Nhà hơi liên hoàn trắng–xanh 4 vòm vàng, vách leo núm đỏ (~14 × 3,6 × 5 m – ước tính)',['lien hoan trang xanh','lien hoan 4 vom vang','nha hoi lien hoan bai bien','vuot chuong ngai trang xanh'],(g,h)=>{
  udxObstacle2(g,h,{base:'#1f6fd8',floor:'#2a7be0',trim:'#f3f3f0',wall:'#f3f3f0',pillars:['#f3f3f0','#1f6fd8'],aframe:['#1f6fd8','#f3f3f0','#1f6fd8','#f3f3f0'],climb:'#f3f3f0',slide:'#f3f3f0',holds:'#d8262b',arch:['#f3f3f0','#f6c514'],archX:[-.75,.75],roller:['#1f6fd8','#f3f3f0'],mid:'roll',rollRim:'#f6c514'}); udxCompact(g); });

/* --- Ảnh 5, 6, 11: cổng hơi cầu vồng XOẮN có bóng chân – THEO BẢN VẼ CÓ SỐ ĐO: rộng 10 m (mép ngoài 2 bóng), cao 5,5 m, băng rôn 6,2 × 1,45 m.
   Đọc từ bản vẽ: ống Ø~0,95 m, bóng chân Ø~1,16 m, đáy băng rôn cao ~3,1 m. Khác kt_rainbowarch (sọc đồng tâm) – giữ nguyên mẫu cũ. --- */
function udxTwistArch(g,banner){ const cols=['#e8262b','#f39a1e','#f5d21b','#2cb34a','#2f8fe0','#2836c8','#e046c8'];
  const tex=cvTex(1024,128,(c,W,H)=>{ const im=c.createImageData(W,H), rgb=cols.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const k=((Math.floor(7*(x/W*1.6+y/H))%7)+7)%7, o=(y*W+x)*4; im.data[o]=rgb[k][0]; im.data[o+1]=rgb[k][1]; im.data[o+2]=rgb[k][2]; im.data[o+3]=255; } c.putImageData(im,0,0); });
  const a=4.35, y0=.95, b=5.5-.475-y0, pts=[]; for(let i=0;i<=40;i++){ const t=-.08+i/40*(PI+.16); pts.push(new THREE.Vector3(a*Math.cos(t),y0+b*Math.sin(t)*(t<0||t>PI?1.6:1),0)); }
  const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.475,18,false),new THREE.MeshStandardMaterial({map:tex,roughness:.45})); g.add(tube);
  const btex=cvTex(256,256,(c,W,H)=>{ const q=['#e8262b','#2cb34a','#2f8fe0','#f5d21b']; for(let i=-1;i<4;i++){ c.fillStyle=q[(i+4)%4]; c.beginPath(); c.moveTo(i*W/4,0); c.lineTo((i+1)*W/4,0); c.lineTo((i+1)*W/4+W*.25,H); c.lineTo(i*W/4+W*.25,H); c.closePath(); c.fill(); }   /* 4 múi xoắn quanh trục bóng */ });
  [-1,1].forEach(s=>{ const ball=new THREE.Mesh(new THREE.SphereGeometry(.58,28,18),new THREE.MeshStandardMaterial({map:btex,roughness:.45})); ball.rotation.x=PI/2; ball.position.set(s*4.42,.58,0); g.add(ball); });
  if(banner){ const bt=cvTex(1024,240,(c,W,H)=>{ const gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#1f6fe0'); gr.addColorStop(1,'#0c2f8a'); c.fillStyle=gr; c.fillRect(0,0,W,H); c.fillStyle='#e8f4ff'; c.font='bold 110px Arial'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('WELCOME',W/2,H/2); });
    const p=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.45),FAB(bt)); p.position.set(0,3.1+.725,0); g.add(p); } }
defPending('dm_rainbowgate','Cổng hơi cầu vồng xoắn bóng chân + băng rôn (10 × 5,5 m, băng 6,2 × 1,45 m – theo bản vẽ)',['cong hoi cau vong xoan','cong cau vong bong chan','cong hoi xoan 7 mau','cong hoi welcome cau vong'],(g,h)=>{ udxTwistArch(g,true); });
defNew('ud_twistarch_tron','Cổng hơi cầu vồng xoắn bóng chân, không băng rôn (10 × 5,5 m – theo bản vẽ)',['cong cau vong xoan khong bang ron','cong hoi cau vong tron'],(g,h)=>{ udxTwistArch(g,false); });

/* --- Ảnh 2: gậy hơi / ống trụ hơi (sọc vàng–đen–đỏ, trơn vàng) và gậy đầu ngựa – kích thước ước tính --- */
function udxStick(g,x,z,L,r,bands,ry){ const VC=udxStick.vc||(udxStick.vc={}), VV=c=>VC[c]||(VC[c]=VINYL(c)); const p=new THREE.Group(); p.position.set(x,r,z); p.rotation.y=ry||0; g.add(p); const tot=bands.reduce((s,b)=>s+b[1],0); let u=-L/2+r*.6;
  const body=L-r*1.2; bands.forEach(([c,f])=>{ const l=body*f/tot, m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,16,1,true),VV(c)); m.rotation.z=PI/2; m.position.x=u+l/2; p.add(m); u+=l; });
  [[-1,bands[0][0]],[1,bands[bands.length-1][0]]].forEach(([e,c])=>{ const cap=new THREE.Mesh(new THREE.SphereGeometry(r,16,10),VV(c)); cap.scale.set(.6,1,1); cap.position.x=e*(L/2-r*.6); p.add(cap); }); return p; }
defNew('ud_airstick_band','Bộ gậy hơi sọc vàng–đen–đỏ (8 gậy ~2 m × Ø0,2 m – ước tính)',['gay hoi soc','ong tru hoi','gay bom hoi team building','gay phao soc vang den do'],(g,h)=>{
  const B=[['#f5d21b',2],['#151515',1.2],['#e3262a',2],['#151515',1.2],['#f5d21b',2]]; for(let i=0;i<8;i++) udxStick(g,0,(i-3.5)*.21,2,.1,B); udxCompact(g); });
defNew('ud_airstick_yellow','Bộ ống trụ hơi trơn vàng (3 ống ~1,6 m × Ø0,26 m – ước tính)',['ong tru hoi vang','gay hoi vang','ong phao vang'],(g,h)=>{ for(let i=0;i<3;i++) udxStick(g,0,(i-1)*.3,1.6,.13,[['#f5c518',1]]); udxCompact(g); });
defNew('ud_horsestick','Gậy hơi đầu ngựa (thân ~1,3 m – ước tính), bộ 4 màu',['gay ngua hoi','ngua go hoi','dua ngua gay hoi','gay dau ngua'],(g,h)=>{
  const k=udxKit(g); ['#e8b915','#c8262b','#1e3fa8','#9bc12a'].forEach((c,i)=>{ const z=(i-1.5)*.45; udxStick(g,.15,z,1.3,.15,[[c,1]]);
    const hx=-.55; k.S(.17,'#bcd0e6',hx-.05,.42,z,1.25,1,.9); k.S(.12,'#bcd0e6',hx-.3,.38,z,1.3,.85,.8); k.S(.03,'#1a1a1a',hx-.08,.5,z+.13); k.S(.03,'#1a1a1a',hx-.08,.5,z-.13);
    k.Co(.05,.14,'#e3262a',hx+.02,.62,z+.07); k.Co(.05,.14,'#e3262a',hx+.02,.62,z-.07); k.B(.22,.06,.04,'#e3262a',hx+.08,.55,z); });
  udxCompact(g); });
/* --- Ảnh 3–4: ống hơi màu cỡ ngắn (đã có kt_airtubes 4 m – thêm 2 cỡ dài 2,6 m và 1,5 m theo ảnh, Ø ước tính) --- */
defNew('ud_airtubes26','Ống hơi cưỡi 2,6 m (bộ 10 ống, 5 màu × 2, Ø0,45 m – ước tính)',['ong hoi cuoi','ong hoi mau','ong phao dai','ong hoi 5 mau'],(g,h)=>{
  ['#d8262b','#d8262b','#3cb43c','#3cb43c','#ef3d8f','#ef3d8f','#f5c518','#f5c518','#f27a24','#f27a24'].forEach((c,i)=>udxStick(g,0,(i-4.5)*.47,2.6,.225,[[c,1]],0)); udxCompact(g); });
defNew('ud_airtubes15','Ống hơi màu 1,5 m (bộ 5 ống vàng–đỏ–cam–xanh lá–xanh dương, Ø0,35 m – ước tính)',['ong hoi ngan','ong hoi mau ngan','ong phao 1m5'],(g,h)=>{
  ['#f5c518','#d8262b','#f27a24','#3cb43c','#2380d8'].forEach((c,i)=>udxStick(g,0,(i-2)*.37,1.5,.175,[[c,1]],0)); udxCompact(g); });

/* --- Ảnh 7: cây thông Noel hơi (7 tầng tán xếp nhọn, quả châu đỏ/vàng, sao vàng, nơ đỏ, hộp quà, kẹo gậy, bông tuyết gốc) – cao ước tính ~6 m --- */
defPending('ud_xmastree','Cây thông Noel bơm hơi trang trí (cao ~6 m – ước tính theo người)',['cay thong noel hoi','cay thong bom hoi','noel giang sinh','cay thong trang tri'],(g,h)=>{ const k=udxKit(g);
  for(let i=0;i<7;i++){ const r=1.75*(1-i/8.2)+.15, hh=1.15, y=.45+i*.7; const geo=new THREE.ConeGeometry(r,hh,16,1,true); const p=geo.attributes.position;
    for(let j=0;j<p.count;j++){ if(p.getY(j)<0){ const a=Math.atan2(p.getZ(j),p.getX(j)), kk=(Math.round(a/(PI/8))%2===0)?1:.78; p.setX(j,p.getX(j)*kk); p.setZ(j,p.getZ(j)*kk); p.setY(j,p.getY(j)-(kk===1?.12:0)); } } geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,k.V('#1e8f3a')); m.material.side=THREE.DoubleSide; m.position.y=y+hh/2; g.add(m);
    const n=Math.max(3,8-i); for(let j=0;j<n;j++){ const a=j/n*PI*2+i*.4; k.S(.2+.04*(i<2),(j+i)%2?'#d4202a':'#d9a63a',Math.cos(a)*r*.78,y+.25,Math.sin(a)*r*.78); } }
  k.star(0,5.75,0,.42,'#e6a63a'); const tr=new THREE.Mesh(new THREE.TorusGeometry(1.25,.06,6,40),k.V('#1e5a2c')); tr.rotation.x=PI/2; tr.position.y=1.35; g.add(tr);
  [[-.9,1.5,1.1],[.95,1.6,.9]].forEach(([x,y,z])=>{ k.S(.3,'#c8102e',x-.28,y,z,1.2,.8,.5); k.S(.3,'#c8102e',x+.28,y,z,1.2,.8,.5); k.S(.12,'#c8102e',x,y,z+.05); k.B(.12,.6,.04,'#c8102e',x-.12,y-.45,z); k.B(.12,.6,.04,'#c8102e',x+.12,y-.45,z); });
  [[-1.2,.3,1.3,.6],[.4,.32,1.6,.64],[1.4,.28,.9,.56],[-.3,.3,-1.7,.6]].forEach(([x,y,z,s])=>{ k.B(s,s,s,'#d8c49a',x,y,z); k.B(s+.02,.08,s+.02,'#b3262b',x,y+s*.15,z); });
  [[-1.75,.95],[1.8,.7],[-.6,1.9]].forEach(([x,z])=>{ k.T([x,.03,z],[x,.6,z],.03,'#f2f2f2'); const d=k.Cy(.25,.25,.06,'#ffffff',x,.85,z); d.rotation.x=PI/2; k.To(.18,.05,'#d4202a',x,.85,z+.04); });
  for(let i=0;i<18;i++){ const a=i/18*PI*2; k.S(.35,'#f7f7f7',Math.cos(a)*1.85,.15,Math.sin(a)*1.85,1.3,.4,1); } udxCompact(g); });

/* --- Ảnh 7: người tuyết hơi (thân trắng 2 khối, mũ đỏ viền trắng, khăn xanh, 2 cúc đỏ, mũi cà rốt, miệng cười) – cao ước tính ~4,6 m --- */
defPending('ud_snowman','Người tuyết bơm hơi (cao ~4,6 m – ước tính)',['nguoi tuyet hoi','nguoi tuyet bom hoi','snowman noel','giang sinh nguoi tuyet'],(g,h)=>{ const k=udxKit(g);
  k.S(1.45,'#f7f8fb',0,1.38,0,1,.95,1,32); k.S(1.0,'#f7f8fb',0,3.15,0,1,1,1,28);
  const sc=new THREE.Mesh(new THREE.TorusGeometry(.86,.13,10,32),k.V('#3a92dc')); sc.rotation.x=PI/2; sc.position.y=2.42; sc.scale.set(1,1,1.4); g.add(sc); k.B(.38,.75,.12,'#3a92dc',-.45,2.05,.98).rotation.z=.25;
  k.Cy(.72,.86,.5,'#e3262a',0,4.05,0,28); k.Co(.72,.32,'#e3262a',0,4.45,0,28); const br=new THREE.Mesh(new THREE.TorusGeometry(.86,.13,10,32),k.V('#ffffff')); br.rotation.x=PI/2; br.position.y=3.82; g.add(br); k.S(.14,'#ffffff',0,4.63,0);
  k.S(.09,'#111',-.3,3.35,.93); k.S(.09,'#111',.3,3.35,.93); const n=k.Co(.12,.45,'#f07a1e',0,3.12,1.12); n.rotation.x=PI/2;
  const sm=new THREE.Mesh(new THREE.TorusGeometry(.42,.04,6,24,PI*.8),k.V('#111')); sm.rotation.z=PI*1.1; sm.position.set(0,3.1,.86); g.add(sm);   /* miệng cười trên mặt, dưới mũi */
  [[1.75,1.39],[1.05,1.44]].forEach(([y,zz])=>{ const b=k.Cy(.24,.24,.05,'#e3262a',0,y,zz,24); b.rotation.x=PI/2-.25; }); udxCompact(g); });

/* --- Ảnh 8: cổng hơi thiếu nhi kẹo ngọt: vòm hồng–cam–xanh, sao vàng, cột trái dáng ki xanh tim hồng + phao sọc + bóng bãi biển, cột phải sọc + vòng bóng + khinh khí cầu, hoa hơi ở chân – ~8,5 × 5 m ước tính --- */
defPending('ud_candyarch','Cổng hơi thiếu nhi kẹo ngọt – sao, hoa, cột ki & khinh khí cầu (~8,5 × 5 m – ước tính)',['cong hoi thieu nhi','cong hoi keo ngot','cong hoi hoa sao','cong hoi trung thu thieu nhi'],(g,h)=>{ const k=udxKit(g);
  const tex=cvTex(1024,128,(c,W,H)=>{ const q=['#f45aa6','#f5a23a','#7fd3f0','#f7c64a']; for(let i=0;i<16;i++){ c.fillStyle=q[i%4]; c.beginPath(); c.moveTo(i*W/16-40,0); c.lineTo((i+1)*W/16-40,0); c.lineTo((i+1)*W/16+40,H); c.lineTo(i*W/16+40,H); c.fill(); } c.strokeStyle='#ffffff'; c.lineWidth=5; for(let i=0;i<16;i++){ c.beginPath(); c.moveTo(i*W/16-40,0); c.lineTo(i*W/16+40,H); c.stroke(); } c.fillStyle='#ffffff'; for(let i=0;i<20;i++){ c.beginPath(); c.arc(25+i*51,H*(i%2?.3:.7),7,0,PI*2); c.fill(); } });
  const pts=[]; for(let i=0;i<=30;i++){ const t=i/30*PI; pts.push(new THREE.Vector3(2.9*Math.cos(t),.2+3.9*Math.sin(t),0)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.55,16,false),new THREE.MeshStandardMaterial({map:tex,roughness:.5})));
  [[-2.2,2.9],[-1.2,3.75],[.3,4.15],[1.4,3.85],[2.4,2.7],[-2.65,1.9]].forEach(([x,y],i)=>k.star(x,y+.1,.62,.35+.06*(i%2),'#f7c23a',i*.3));
  const pin=new THREE.LatheGeometry([[0,0],[.75,0],[.9,.6],[.85,1.6],[.6,2.4],[.38,2.9],[.36,3.2],[0,3.2]].map(([r,y])=>new THREE.Vector2(r,y)),28);
  const ptex=cvTex(512,512,(c,W,H)=>{ c.fillStyle='#2e9ce6'; c.fillRect(0,0,W,H); c.fillStyle='#ffc4dd'; for(let i=0;i<24;i++){ const x=(i*97)%W, y=(i*61)%H; c.beginPath(); c.arc(x-9,y,11,0,PI*2); c.arc(x+9,y,11,0,PI*2); c.moveTo(x-20,y+4); c.lineTo(x,y+26); c.lineTo(x+20,y+4); c.fill(); } });
  const pm=new THREE.Mesh(pin,new THREE.MeshStandardMaterial({map:ptex,roughness:.5})); pm.position.set(-3.9,0,0); g.add(pm);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.5,.2,12,24),k.V('#e8262b')); ring.rotation.x=PI/2; ring.position.set(-3.9,3.3,0); g.add(ring);
  const bb=k.Cy(.85,.85,.25,'#f5d21b',-3.9,4.25,0,24); bb.rotation.x=PI/2; for(let i=0;i<6;i++){ const w=new THREE.Mesh(new THREE.CylinderGeometry(.86,.86,.26,6,1,false,i*PI/3,PI/6),k.V(['#e8262b','#2e9ce6','#8a3fc8'][i%3])); w.rotation.x=PI/2; w.position.set(-3.9,4.25,0); g.add(w); }
  const col=new THREE.Mesh(new THREE.CylinderGeometry(.7,.75,2.9,24),new THREE.MeshStandardMaterial({map:cvTex(256,64,(c,W,H)=>{ const q=['#f5a23a','#e8262b','#f7c64a','#e8262b']; for(let i=0;i<8;i++){ c.fillStyle=q[i%4]; c.fillRect(i*W/8,0,W/8,H); } }),roughness:.5})); col.position.set(3.9,1.45,0); g.add(col);
  for(let i=0;i<7;i++){ const a=i/7*PI*2; k.S(.26,'#f5b55a',3.9+Math.cos(a)*.62,3.05,Math.sin(a)*.62); }
  const bal=new THREE.Mesh(new THREE.SphereGeometry(.95,24,16),new THREE.MeshStandardMaterial({map:cvTex(256,64,(c,W,H)=>{ const q=['#f5a23a','#7fd3f0','#f7c64a','#e8262b','#f5a23a','#7fd3f0']; for(let i=0;i<6;i++){ c.fillStyle=q[i]; c.fillRect(i*W/6,0,W/6,H); } }),roughness:.5})); bal.position.set(3.9,4.1,0); g.add(bal);
  [[-4.9,1.4,.4,1.25,'#8a3fc8'],[-3.5,.9,.95,1.0,'#f45aa6'],[-1.95,1.0,.7,1.0,'#2e9ce6'],[4.9,1.2,.6,1.15,'#f45aa6']].forEach(([x,y,z,s,c])=>k.flower(x,y,z,s,c,'#f7d33a',5));
  udxCompact(g); });

/* --- Ảnh 9: cổng hơi chủ đề vũ trụ: vòm vàng viền trong tím, biển tên giữa, tên lửa, hành tinh, đĩa bay, sao; chân có khối vuông hành tinh xanh + đệm đỏ.
   Nhân vật hoạt hình trong ảnh KHÔNG chép – thay bằng hình vũ trụ chung. ~8 × 4,8 m ước tính theo trẻ em trong ảnh. --- */
defPending('ud_spacearch','Cổng hơi chủ đề vũ trụ vàng–tím (tên lửa, hành tinh, đĩa bay – ~8 × 4,8 m – ước tính)',['cong hoi vu tru','cong hoi ten lua','cong hoi thieu nhi vu tru','cong hoi hanh tinh'],(g,h)=>{ const k=udxKit(g);
  const sh=new THREE.Shape(); sh.absarc(0,0,3.9,0,PI,false); sh.lineTo(-2.6,0); sh.absarc(0,0,2.6,PI,0,true); sh.lineTo(3.9,0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:true,bevelThickness:.18,bevelSize:.15,bevelSegments:3,curveSegments:36}); const m=new THREE.Mesh(geo,k.V('#f6d31c')); m.position.set(0,.45,-.3); g.add(m);
  const sh2=new THREE.Shape(); sh2.absarc(0,0,3.05,0,PI,false); sh2.lineTo(-2.55,0); sh2.absarc(0,0,2.55,PI,0,true); sh2.lineTo(3.05,0);
  const m2=new THREE.Mesh(new THREE.ExtrudeGeometry(sh2,{depth:.14,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:2,curveSegments:36}),k.V('#6b2fa0')); m2.position.set(0,.45,.42); g.add(m2);
  k.sign('WELCOME',2.6,.55,0,3.55,.62,'#ffffff','#2a55c8');
  const rk=(x,y,s,rz)=>{ const p=new THREE.Group(); p.position.set(x,y,.7); p.rotation.z=rz; g.add(p); const kk=udxKit(p); kk.Cy(.28*s,.28*s,1.1*s,'#f2f2f2',0,0,0); kk.Co(.28*s,.45*s,'#e3262a',0,.78*s,0); kk.S(.12*s,'#5ab4f0',0,.15*s,.24*s,1,1,.5); [-1,1].forEach(e=>kk.B(.08*s,.4*s,.3*s,'#e3262a',e*.3*s,-.4*s,0)); kk.Co(.18*s,.35*s,'#f5a23a',0,-.72*s,0).rotation.x=PI; };
  rk(-2.9,3.2,1,.5); rk(2.75,3.75,1,-.9);
  [[-3.7,2.2,.42,'#f5a23a'],[3.2,1.0,.38,'#7fc64a'],[-2.0,4.1,.3,'#b9b9c8']].forEach(([x,y,r,c])=>{ k.S(r,c,x,y,.75); }); const sat=new THREE.Mesh(new THREE.TorusGeometry(.6,.05,6,28),k.V('#f2d21b')); sat.position.set(-3.7,2.2,.75); sat.rotation.x=1.2; g.add(sat);
  k.Cy(.55,.65,.18,'#c8ccd6',3.55,2.35,.75); k.S(.3,'#9fd8f5',3.55,2.5,.75,1,.7,1);
  [[-1.3,4.2],[.9,4.3],[3.3,2.2],[-3.3,1.2]].forEach(([x,y],i)=>k.star(x,y,.78,.22,'#f5d21b',i));
  [-1,1].forEach(s=>{ k.B(2.2,.45,1.2,'#e3262a',s*3.3,.23,0); [0,1].forEach(j=>k.B(.85,.85,.85,'#3f6fe0',s*(2.75+j*1.05),.9+(j?-.4:0),.65)); }); udxCompact(g); });

/* --- Ảnh 10: nhà nhún hơi hình con hổ (cam–đen–trắng): sàn nhún 4 cột vòm, vách lưới đen, xà trắng, cửa vào trước, mô-đun nghỉ có đuôi phía sau, đầu hổ ở góc trước – ~7 × 4 × 3,6 m ước tính --- */
defPending('ud_tigerbounce','Nhà nhún hơi con hổ cam–đen (sàn nhún 4 cột, đầu hổ, đuôi – ~7 × 4 × 3,6 m – ước tính)',['nha nhun con ho','nha hoi con ho','lau dai hoi ho','nha nhun thieu nhi cam'],(g,h)=>{ const k=udxKit(g); const O='#f2581c', K='#141414', Wt='#f7f4ee';
  k.B(7.4,.02,4.4,'#e85a22',0,.01,0); slabAB2(g,[-1.9,.35,0],[1.9,.35,0],3.6,.7,k.V(O),.18);
  [[-1.8,-1.7],[1.8,-1.7],[-1.8,1.7],[1.8,1.7]].forEach(([x,z])=>{ k.T([x,.6,z],[x,3.1,z],.34,O); k.S(.4,O,x,3.3,z,1,.8,1); k.To(.36,.08,O,x,3.08,z).rotation.x=PI/2; });
  [[0,2.55,-1.7,3.6,.36],[0,2.55,1.7,3.6,.36]].forEach(([x,y,z,w,t])=>slabAB2(g,[x-w/2,y,z],[x+w/2,y,z],.36,t,k.V(Wt),.15)); [-1.8,1.8].forEach(x=>slabAB2(g,[x,2.55,-1.7],[x,2.55,1.7],.36,.36,k.V(Wt),.15));
  const net=new THREE.MeshStandardMaterial({color:LIN('#111'),roughness:.9,side:THREE.DoubleSide}); [[0,-1.7,3.3,0],[0,1.7,3.3,0],[-1.8,0,3.1,PI/2],[1.8,0,3.1,PI/2]].forEach(([x,z,w,ry])=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(w,1.65),net); p.position.set(x,1.55,z); p.rotation.y=ry; g.add(p); });
  for(let i=0;i<5;i++){ const s=k.Co(.12,.45,K,-1.8+((i*.83)%3.6),.85,1.92); s.rotation.z=PI/2; }
  slabAB2(g,[-.5,.45,1.75],[-.5,.45,2.75],1.3,.9,k.V(O),.2); k.B(.62,1.05,.06,K,-.5,1.0,1.72); [-1,1].forEach(e=>slabAB2(g,[-.5+e*.62,1.05,1.8],[-.5+e*.62,1.05,2.7],.28,1.1,k.V(O),.12)); slabAB2(g,[-.5,1.75,1.8],[-.5,1.75,2.6],1.5,.3,k.V(O),.12);   /* cửa vào phía trước giữa, như ảnh */
  slabAB2(g,[-3.6,.35,1.0],[-2.0,.35,1.0],1.5,.7,k.V(O),.18); slabAB2(g,[-3.5,.75,.4],[-2.1,.75,.4],.3,.6,k.V(Wt),.12); slabAB2(g,[-3.5,.75,1.6],[-2.1,.75,1.6],.3,.6,k.V(Wt),.12);
  const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-3.4,.6,.4],[-3.7,1.3,.3],[-3.5,1.9,.3],[-3.15,1.95,.3]].map(p=>new THREE.Vector3(...p))),24,.16,10),k.V(O)); g.add(tail);
  const hx=1.75, hz=2.05; k.S(.95,O,hx,1.05,hz,1.05,.9,.95); k.S(.42,Wt,hx+.15,.85,hz+.8,1.1,.8,.7); k.S(.13,K,hx+.15,1.05,hz+1.08); k.eyes(hx-.05,1.35,hz+.78,1.6,.16);
  [-1,1].forEach(e=>{ k.S(.26,O,hx+e*.6,1.85,hz+.1,1,1,.5); k.S(.14,Wt,hx+e*.6,1.85,hz+.2,1,1,.4); k.S(.3,O,hx+e*.55,.3,hz+.9,1.1,.6,1.4); });
  for(let i=0;i<4;i++){ const s=k.B(.5,.06,.08,K,hx-.6+i*.08,1.4+i*.12,hz+.55-i*.05); s.rotation.z=.4; } udxCompact(g); });

/* --- Ảnh 12 (flycam) + ảnh chụp ngang đợt 8: mê cung ống hơi cam. Vách = khung ống cam căng vải trắng–hồng nhạt, cột ống cam đứng ~1,3 m/cột, ống cam (đoạn đỏ) trên đỉnh, dải đen ở chân.
   Bố cục vách chép từ ảnh flycam. Kích thước ước tính theo người: ~10 × 9,5 m, cao ~2,1 m – cần số đo nhà cung cấp. Khác kt_airmaze (vách phẳng 8×8) – giữ nguyên mẫu cũ. --- */
defNew('ud_airmaze_orange','Mê cung hơi ống cam vách vải trắng (bố cục theo ảnh flycam, ~10 × 9,5 × 2,1 m – ước tính)',['me cung hoi cam','me cung ong cam','me cung bom hoi lon','maze hoi cam'],(g,h)=>{
  const C={}, V=c=>C[c]||(C[c]=VINYL(c)); const sc=10/650, ox=365, oy=355, Hh=2.1, r=.26; const cloth=new THREE.MeshStandardMaterial({color:LIN('#f7e6ea'),roughness:.85,side:THREE.DoubleSide}), blk=new THREE.MeshStandardMaterial({color:LIN('#151515'),roughness:.8,side:THREE.DoubleSide});
  const P=(x,y)=>[(x-ox)*sc,(y-oy)*sc], posts=new Set();
  const post=(x,z)=>{ const k=x.toFixed(1)+','+z.toFixed(1); if(posts.has(k)) return; posts.add(k); udxRod(g,[x,0,z],[x,Hh-r,z],.2,V('#ff6a12'),12); };
  const wall=(x1,y1,x2,y2,red)=>{ const [a,b]=P(x1,y1), [c,d]=P(x2,y2), L=Math.hypot(c-a,d-b), ang=-Math.atan2(d-b,c-a); udxRod(g,[a,Hh-r,b],[c,Hh-r,d],r,V(red?'#e8274f':'#ff6a12'),12);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(L,Hh-r-.3),cloth); p.position.set((a+c)/2,.3+(Hh-r-.3)/2,(b+d)/2); p.rotation.y=ang; g.add(p);
    const bs=new THREE.Mesh(new THREE.PlaneGeometry(L,.3),blk); bs.position.set((a+c)/2,.15,(b+d)/2); bs.rotation.y=ang; g.add(bs);
    const n=Math.max(1,Math.round(L/1.3)); for(let i=0;i<=n;i++){ const t=i/n; post(a+(c-a)*t,b+(d-b)*t); } };
  const S=new Set(), cap=(x,y,red)=>{ const k=x+','+y; if(S.has(k)) return; S.add(k); const [a,b]=P(x,y); const s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),V(red?'#e8274f':'#ff6a12')); s.position.set(a,Hh-r,b); g.add(s); };
  const W=[[40,45,690,45],[40,45,40,665],[690,45,690,665],[40,665,690,665],[155,45,155,110,1],[155,110,155,215],[155,215,235,215],[240,125,240,290],[240,125,330,125],[330,125,405,125,1],[405,125,590,125],[590,60,590,125,1],[590,125,590,310],[590,310,665,310],[600,140,690,140,1],
    [310,205,495,205],[395,205,395,300],[490,205,490,490],[395,490,490,490],[40,292,140,292,1],[140,292,330,292],[325,292,325,575],[235,575,325,575],[235,455,235,665],[330,390,405,390],[240,385,300,385,1],[130,385,240,385],[130,385,130,560],[40,555,130,555],[400,400,400,665,1],[400,575,570,575],[570,470,570,665],[570,400,690,400]];
  W.forEach(([a,b,c,d,red])=>{ wall(a,b,c,d,red); cap(a,b,red); cap(c,d,red); }); udxCompact(g); });

/* --- Ảnh 13 + 2 ảnh đợt 8: khung vượt tường hơi – 2 LÀN song song, mỗi làn 3 tấm đệm hơi chần ô (trước đỏ viền vàng, giữa xanh viền vàng, sau vàng viền xanh dương),
   lỗ khoét HÌNH NGƯỜI dang tay chân (mỗi tấm một tư thế), mép tấm xanh dương; nối bằng ống đen trên và dưới. Ước tính: tấm ~2 × 2 m dày ~0,4 m, ô dài ~2,2 m → ~4,8 × 4,1 × 2,1 m. --- */
defPending('dm_wallcross','Khung vượt tường hơi 2 làn, tấm đệm khoét hình người (~4,8 × 4,1 × 2,1 m – ước tính)',['vuot tuong hoi','khung chui tuong','xuyen tuong hoi','tuong khoet hinh nguoi','chui hinh nguoi hoi'],(g,h)=>{
  const C={}, V=c=>C[c]||(C[c]=VINYL(c)); const L=4.8, Wl=2.05, H=2.1, K='#151515', T=.38;
  const poses=[[[0,.62],[.13,.5],[.55,.68],[.62,.55],[.2,.3],[.17,0],[.5,-.55],[.36,-.66],[.03,-.25],[-.25,-.66],[-.4,-.55],[-.15,0],[-.2,.3],[-.55,0],[-.62,.12],[-.13,.48]],
    [[0,.62],[.14,.48],[.6,.42],[.6,.28],[.18,.25],[.22,-.05],[.6,-.62],[.42,-.7],[.05,-.3],[-.3,-.7],[-.45,-.6],[-.18,-.05],[-.2,.3],[-.62,.52],[-.5,.62],[-.15,.5]],
    [[0,.62],[.15,.5],[.42,.66],[.55,.56],[.2,.28],[.2,-.02],[.4,-.66],[.22,-.7],[0,-.25],[-.22,-.7],[-.4,-.66],[-.2,-.02],[-.2,.28],[-.55,.56],[-.42,.66],[-.15,.5]]];
  const panel=(x,z,fill,rim,edge,pose,flip)=>{ const sh=new THREE.Shape(); const w=Wl-.3; sh.moveTo(-w/2,.06); sh.lineTo(w/2,.06); sh.lineTo(w/2,H-.06); sh.lineTo(-w/2,H-.06); sh.closePath();
    const hp=new THREE.Path(); pose.forEach(([u,v],i)=>{ const X=(flip?-u:u)*1.25, Y=H/2+v*1.35; i?hp.lineTo(X,Y):hp.moveTo(X,Y); }); hp.closePath(); sh.holes.push(hp);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:T-.16,bevelEnabled:true,bevelThickness:.08,bevelSize:.05,bevelSegments:3,curveSegments:4}); geo.translate(0,0,-(T-.16)/2);
    const m=new THREE.Mesh(geo,V(fill)); m.rotation.y=PI/2; m.position.set(x,0,z); g.add(m);
    for(let i=0;i<pose.length;i++){ const [u1,v1]=pose[i], [u2,v2]=pose[(i+1)%pose.length], A=[x+T/2+.01,H/2+v1*1.35,z-(flip?-u1:u1)*1.25], B=[x+T/2+.01,H/2+v2*1.35,z-(flip?-u2:u2)*1.25]; udxRod(g,A,B,.05,V(rim),6); const j=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),V(rim)); j.position.set(...A); g.add(j); }
    [-1,1].forEach(s=>udxRod(g,[x,.12,z+s*(Wl/2-.08)],[x,H-.12,z+s*(Wl/2-.08)],.16,V(edge),12)); };
  [-Wl/2,Wl/2].forEach((z,li)=>{ panel(L/2-.2,z,'#e2262b','#f5d21b','#2463c8',poses[0],li); panel(0,z,'#2a7be0','#f5d21b','#f5d21b',poses[1],!li); panel(-L/2+.2,z,'#f5d21b','#2463c8','#2463c8',poses[2],li); });
  [-Wl,0,Wl].forEach(z=>{ udxRod(g,[-L/2+.2,H-.2,z],[L/2-.2,H-.2,z],.17,V(K),14); udxRod(g,[-L/2+.2,.17,z],[L/2-.2,.17,z],.17,V(K),14); }); udxCompact(g); });

/* ===== ĐỢT 3 (20 ảnh 19:04): mẫu mới / bản sửa CHỜ DUYỆT. Số đo lấy từ ảnh có ghi kích thước; còn lại "ước tính". ===== */

/* --- Ảnh 1: búa hơi trắng–cam (đầu trống phình: 2 đầu trắng, đai cam rộng giữa; cán trắng, chuôi cam). Khác gg_hammer (đầu đen) và ud_hammerred – giữ nguyên. Kích thước ước tính. --- */
defPending('ud_batball','Búa hơi trắng–cam (đầu Ø~0,7 × 0,85 m, tổng dài ~2,4 m – ước tính)',['bua hoi trang cam','bua hoi','bua bom hoi cam','bua hoi khong lo'],(g,h)=>{
  const W=VINYL('#f6f6f2'), O=VINYL('#f2661c'); const prof=[[0,0],[.3,0],[.34,.05],[.36,.2],[.36,.65],[.34,.8],[.3,.85],[0,.85]].map(([r,y])=>new THREE.Vector2(r,y));
  const head=new THREE.Group(); head.position.set(0,.36,.36); head.rotation.z=PI/2; g.add(head);   /* trục đầu búa VUÔNG GÓC với cán */
  const hm=new THREE.Mesh(new THREE.LatheGeometry(prof,28),W); hm.position.y=-.425; head.add(hm);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.365,.365,.42,28,1,true),O); head.add(band);
  udxRod(g,[0,.34,.05],[0,.13,-1.45],.12,W,18); udxRod(g,[0,.13,-1.45],[0,.125,-1.62],.125,O,18); const c=new THREE.Mesh(new THREE.SphereGeometry(.125,16,10),O); c.position.set(0,.125,-1.62); g.add(c);
  udxCompact(g); });

/* --- Ảnh 2, 3, 5: cổng hơi thiếu nhi dạng tán cây (cụm tán xanh nhiều tầng, 2 thân cây nâu, đế xanh, hoa, thú). Thú dựng hình khối giản lược tự vẽ, KHÔNG chép nhân vật/chữ trong ảnh.
   Ước tính theo ô tô trong ảnh: rộng ~9 m, cao ~6 m. --- */
function udxTreeArch(g,variant){ const k=udxKit(g); const R=3.6, y0=.8;
  [-1,1].forEach(s=>{ k.Cy(.7,.85,.7,'#2f9e44',s*R,.35,0,20); k.Cy(.5,.6,2.6,'#8a5a32',s*R,1.9,0,16); });
  for(let i=0;i<=18;i++){ const t=i/18*PI, x=Math.cos(t)*R, y=y0+2.2+Math.sin(t)*2.7; const big=i%2===0;
    k.S(big?.95:.8,big?'#3aa845':'#7cc142',x,y,-.1,1,1,.6); k.S(.55,'#d7e55a',x*.97,y+.25,.25,1,.8,.5,12); }
  k.sign('',3.2,1.0,0,5.45,.45,'#2f8f3f','#ffffff');
  const fl=[[-2.9,3.6,'#f25a9b'],[-1.8,4.7,'#f05a3a'],[1.9,4.6,'#9b4fd6'],[3.0,3.5,'#f5a623'],[-3.0,2.0,'#f25a9b'],[3.1,2.1,'#f05a3a']];
  fl.forEach(([x,y,c])=>k.flower(x,y,.55,.7,c,'#ffd21f',7));
  if(variant==='family'){ udxAnimal(k,'monkey',0,6.0,.2,.9); udxAnimal(k,'fox',2.7,4.9,.5,.9); udxAnimal(k,'giraffe',4.1,.7,.7,1.9); udxAnimal(k,'tiger',-4.0,.7,.7,1.2); udxAnimal(k,'owl',-3.1,3.0,.6,.7); udxAnimal(k,'bird',-1.9,5.2,.5,.6); }
  else { udxRainbow(k,1.1,.12,['#e8262b','#f5a623','#f5d21b','#2cb34a','#2f8fe0'],2.2,4.6,.5); k.cloud(2.9,4.65,.6,.6); k.cloud(1.4,4.6,.6,.5);
    udxAnimal(k,'fox',-2.6,4.6,.5,.9); udxAnimal(k,'giraffe',3.5,.7,.8,1.9); udxAnimal(k,'bear',-3.9,.7,.8,1.1); udxAnimal(k,'hippo',2.7,.7,.9,1.0); udxAnimal(k,'owl',-3.1,2.6,.6,.7); k.star(-.2,6.1,.4,.35,'#ffd21f'); }
  udxCompact(g); }
defPending('ud_familyarch','Cổng hơi thiếu nhi tán cây + thú rừng (khỉ, cáo, hươu, hổ, cú – ~9 × 6,5 m – ước tính)',['cong hoi thieu nhi tan cay','cong hoi thu rung','cong hoi cay xanh','cong hoi mam non'],(g,h)=>{ udxTreeArch(g,'family'); });
defPending('ud_junglearch','Cổng hơi thiếu nhi tán cây + cầu vồng, mây, thú (~9 × 6,5 m – ước tính)',['cong hoi cau vong tan cay','cong hoi phieu luu','cong hoi thieu nhi cau vong'],(g,h)=>{ udxTreeArch(g,'rainbow'); });

/* --- Ảnh 4: cổng hơi ống chuyển màu vàng–xanh lá–xanh dương, đế cam, biển WELCOME dạng mây trên đỉnh, 2 khinh khí cầu, băng START dưới vòm. ~9 × 5,5 m ước tính. --- */
defNew('ud_gradarch_start','Cổng hơi chuyển màu + biển WELCOME, khinh khí cầu, băng START (~9 × 5,5 m – ước tính)',['cong hoi chuyen mau','cong hoi start','cong hoi khinh khi cau','cong hoi welcome start'],(g,h)=>{ const k=udxKit(g);
  const tex=cvTex(1024,64,(c,W,H)=>{ const gr=c.createLinearGradient(0,0,W,0); [['0','#f5b51f'],['.25','#a6d23a'],['.45','#3fb34f'],['.6','#2f86d6'],['.75','#7fc64a'],['1','#f5b51f']].forEach(([o,cl])=>gr.addColorStop(+o,cl)); c.fillStyle=gr; c.fillRect(0,0,W,H); });
  const pts=[]; for(let i=0;i<=30;i++){ const t=i/30*PI; pts.push(new THREE.Vector3(3.9*Math.cos(t),.35+4.3*Math.sin(t),0)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,.55,16,false),new THREE.MeshStandardMaterial({map:tex,roughness:.45})));
  [-1,1].forEach(s=>k.Cy(.75,.8,.4,'#f2661c',s*3.9,.2,0,24));
  k.sign('WELCOME',3.6,.95,0,4.75,.4,'#1f57c8','#ffffff');
  const st=new THREE.Mesh(new THREE.PlaneGeometry(5.2,.75),FAB(cvTex(512,72,(c,W,H)=>{ c.fillStyle='#4ec0e8'; c.fillRect(0,0,W,H); c.fillStyle='#1b2f6b'; c.font='bold 48px Arial'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('START',W/2,H/2); })));
  st.position.set(0,3.55,.05); g.add(st);
  [[-3.3,4.6,.75],[-2.45,5.05,.5]].forEach(([x,y,r])=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),new THREE.MeshStandardMaterial({map:cvTex(256,64,(c,W,H)=>{ for(let i=0;i<8;i++){ c.fillStyle=i%2?'#ffffff':'#f05a24'; c.fillRect(i*W/8,0,W/8,H); } }),roughness:.5})); b.scale.y=1.15; b.position.set(x,y,.3); g.add(b); k.B(r*.45,r*.35,r*.45,'#c0392b',x,y-r*1.35,.3); });
  udxCompact(g); });

/* --- Ảnh 6–8: MÁY BẮT GẬY – THEO BẢN VẼ: cao 2004 mm, thanh treo cong 1205 mm, vòng đế Ø1460 mm, 10 gậy. Sửa kt_stickcatch (vòng 1,5 m, cột 1,9 m, cung tròn 12 gậy) → bản chờ duyệt. --- */
function udxStickCatch(g,col,stick){ const P=PLASTIC(col), S=PLASTIC(stick), K=PLASTIC('#1d1d1d');
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.69,.04,10,48),P); ring.rotation.x=PI/2; ring.position.y=.04; g.add(ring);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.04,20),P); foot.position.set(0,.02,-.69); g.add(foot);
  udxRod(g,[0,.04,-.69],[0,.35,-.69],.045,P,14); udxRod(g,[0,.35,-.69],[0,1.82,-.6],.045,P,14);
  const pts=[]; for(let i=0;i<=16;i++){ const u=i/16-.5; pts.push(new THREE.Vector3(u*1.205,1.86+u*u*.55,-.6)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.035,8,false),P));
  for(let i=0;i<10;i++){ const u=(i+.5)/10-.5, y=1.86+u*u*.55; udxRod(g,[u*1.1,y-.04,-.6],[u*1.1,y-.4,-.6],.016,S,8); }
  [[1.45,'#2e7bd6'],[1.25,'#2e7bd6']].forEach(([y,c])=>{ const b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.02,14),PLASTIC(c)); b.rotation.x=PI/2; b.position.set(0,y,-.64+(1.82-y)*.0); g.add(b); });
  const scr=new THREE.Mesh(new THREE.BoxGeometry(.07,.12,.02),K); scr.position.set(0,1.65,-.625); g.add(scr); udxCompact(g); }
defPendingFrom('kt_stickcatch','Theo bản vẽ có số đo: cao 2004, thanh cong 1205, vòng Ø1460 mm, 10 gậy treo dưới thanh cong, cột đứng ở mép sau vòng',(g,h)=>{ udxStickCatch(g,'#f29ac0','#3fb34f'); });
defNew('ud_stickcatch_den','Máy bắt gậy bản đen (2004 mm, vòng Ø1460 mm – theo bản vẽ)',['may bat gay den','bat gay phan xa den'],(g,h)=>{ udxStickCatch(g,'#222222','#222222'); });
defNew('ud_stickcatch_vang','Máy bắt gậy bản vàng (2004 mm, vòng Ø1460 mm – theo bản vẽ)',['may bat gay vang','bat gay phan xa vang'],(g,h)=>{ udxStickCatch(g,'#f2c218','#2e7bd6'); });

/* --- Ảnh 9–11: MÁY ĐẤM BỐC – THEO THÔNG SỐ: 71 × 134 × 228 cm (R × S × C). Đế thép đen nhô ra phía trước, tủ đứng phía sau, mái nhô có bao đấm treo dưới.
   Hình in trên máy thay bằng hoa văn lửa chung, KHÔNG chép ảnh võ sĩ/chữ thương hiệu. --- */
defNew('ud_boxing','Máy đấm bốc đo lực (71 × 134 × 228 cm – theo thông số)',['may dam boc','dam boc do luc','boxing machine','may do luc dam'],(g,h)=>{
  const K=STD({color:LIN('#1b1b1b'),roughness:.5}), Mt=METALP('#3a3a3a');
  const art=cvTex(256,512,(c,W,H)=>{ const gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#1a0a04'); gr.addColorStop(.5,'#c2410c'); gr.addColorStop(1,'#140804'); c.fillStyle=gr; c.fillRect(0,0,W,H);
    for(let i=0;i<40;i++){ c.fillStyle=['#ffb020','#ff6a00','#ffd56a'][i%3]; c.globalAlpha=.5; c.beginPath(); const x=(i*53)%W, y=(i*97)%H; c.moveTo(x,y); c.quadraticCurveTo(x+18,y-50,x+4,y-90); c.quadraticCurveTo(x-8,y-40,x,y); c.fill(); } c.globalAlpha=1; });
  const AM=new THREE.MeshStandardMaterial({map:art,roughness:.5});
  const base=new THREE.Mesh(new THREE.BoxGeometry(.71,.05,1.34),Mt); base.position.set(0,.025,0); g.add(base);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(.71,1.95,.34),K); cab.position.set(0,1.0,-.5); g.add(cab);
  const front=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.7),AM); front.position.set(0,1.0,-.329); g.add(front);
  const scr=new THREE.Mesh(new THREE.CircleGeometry(.16,24),STD({color:LIN('#222'),emissive:LIN('#d32f2f'),emissiveIntensity:.35})); scr.position.set(0,1.62,-.327); g.add(scr);
  const hood=new THREE.Mesh(new THREE.BoxGeometry(.71,.3,.78),K); hood.position.set(0,2.13,-.28); g.add(hood); const hf=new THREE.Mesh(new THREE.PlaneGeometry(.71,.26),AM); hf.position.set(0,2.13,.111); g.add(hf);
  udxRod(g,[0,1.98,.0],[0,1.86,.0],.012,Mt,6); const bag=new THREE.Mesh(new THREE.SphereGeometry(.13,18,14),STD({color:LIN('#b71c1c'),roughness:.4})); bag.scale.y=1.25; bag.position.set(0,1.72,0); g.add(bag);
  const coin=new THREE.Mesh(new THREE.BoxGeometry(.3,.14,.04),STD({color:LIN('#2e5fa8')})); coin.position.set(0,1.18,-.31); g.add(coin); });

/* --- Ảnh 12–14, 18: MÁY GẮP THÚ – THEO THÔNG SỐ ảnh 14: 850 × 780 × 2050 mm. Tủ hồng: thân dưới, buồng kính, mái có tai gấu, bánh xe. Chữ/nhân vật trên máy KHÔNG chép. --- */
function udxClawMachine(g,col,acc){ const P=STD({color:LIN(col),roughness:.4}), A=STD({color:LIN(acc),roughness:.4}), Wt=STD({color:LIN('#fafafa'),roughness:.4}), Kw=STD({color:LIN('#333')});
  const Gl=new THREE.MeshStandardMaterial({color:LIN('#e8f3ff'),transparent:true,opacity:.22,roughness:.05,depthWrite:false});
  const lo=new THREE.Mesh(new THREE.BoxGeometry(.85,.9,.78),Wt); lo.position.y=.08+.45; g.add(lo); const lb=new THREE.Mesh(new THREE.BoxGeometry(.86,.06,.79),P); lb.position.y=.11; g.add(lb);
  const ctl=new THREE.Mesh(new THREE.BoxGeometry(.6,.1,.14),P); ctl.position.set(-.05,1.0,.42); g.add(ctl); const js=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),A); js.position.set(-.2,1.1,.44); g.add(js); udxRod(g,[-.2,1.05,.44],[-.2,1.09,.44],.008,Wt,6);
  const door=new THREE.Mesh(new THREE.PlaneGeometry(.28,.36),A); door.position.set(-.22,.5,.392); g.add(door);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(.05,.85,.05),P); p.position.set(a*.4,1.4,b*.365); g.add(p); });
  const gl=new THREE.Mesh(new THREE.BoxGeometry(.78,.82,.7),Gl); gl.position.y=1.4; g.add(gl);
  const PL=['#f8bbd0','#fff3e0','#d7ccc8','#f48fb1'].map(c=>PLASTIC(c)); for(let i=0;i<16;i++){ const s=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),PL[i%4]); s.position.set(((i*37)%7-3)*.09,1.06,((i*53)%6-2.5)*.1); g.add(s); }
  const chute=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),Gl); chute.position.set(-.26,1.1,.22); g.add(chute);
  const top=new THREE.Mesh(new THREE.BoxGeometry(.85,.2,.78),P); top.position.y=1.85; g.add(top);
  [-1,1].forEach(s=>{ const e=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.05,20),P); e.rotation.x=PI/2; e.position.set(s*.3,1.96,.3); g.add(e); const ei=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.052,16),A); ei.rotation.x=PI/2; ei.position.set(s*.3,1.96,.31); g.add(ei); });
  udxRod(g,[.1,1.8,0],[.1,1.55,0],.004,METALP('#ccc'),5); const cl=new THREE.Mesh(new THREE.ConeGeometry(.05,.08,8,1,true),METALP('#ccc')); cl.position.set(.1,1.5,0); g.add(cl);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.03,12),Kw); w.rotation.z=PI/2; w.position.set(a*.37,.035,b*.33); g.add(w); }); }
defNew('ud_clawmachine','Máy gắp thú tủ hồng tai gấu (850 × 780 × 2050 mm – theo thông số)',['may gap thu','may gap gau bong','claw machine hong','may gap qua'],(g,h)=>{ udxClawMachine(g,'#f06aa8','#fbd3e6'); udxCompact(g); });
defNew('ud_clawmachine_trang','Máy gắp thú tủ trắng viền hồng (850 × 780 × 2050 mm – kích thước theo mẫu tương tự)',['may gap thu trang','may gap gau trang'],(g,h)=>{ udxClawMachine(g,'#ee4fae','#ffffff'); udxCompact(g); });

/* --- Ảnh 15–17, 19, 20: MÁY GẮP NGƯỜI (human claw) – THEO BẢN VẼ: khung 3000 × 3000 × 3000 mm, cột 100 mm, giằng dưới 50 mm cao 500 mm, đế bản mã;
   dầm cầu trục chạy ngang có 1 tời giữa + 2 tời trên 2 dầm biên; hộp điều khiển 455 × 400 mm, cao trước 610 / sau 830 mm. --- */
function udxHumanClaw(g,full){ const R=STD({color:LIN('#e3262a'),roughness:.45}), Y=STD({color:LIN('#e6d21b'),roughness:.45}), M=METALP('#9aa0a6'), L=3, a=L/2-.05;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(.1,3,.1),R); p.position.set(x*a,1.5,z*a); g.add(p); const f=new THREE.Mesh(new THREE.BoxGeometry(.25,.012,.25),R); f.position.set(x*a,.006,z*a); g.add(f); });
  [[0,-a,L,.1],[0,a,L,.1]].forEach(([x,z,w])=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,.12,.1),R); b.position.set(x,2.95,z); g.add(b); }); [-a,a].forEach(x=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.1,.12,L),R); b.position.set(x,2.95,0); g.add(b); });
  [-a,a].forEach(z=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(L,.05,.05),R); b.position.set(0,.5,z); g.add(b); }); [-a,a].forEach(x=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,L),R); b.position.set(x,.5,0); g.add(b); });
  const br=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,L-.1),R); br.position.set(.2,2.78,0); g.add(br);
  const hoist=(x,y,z)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.3,.16,.2),Y); b.position.set(x,y,z); g.add(b); const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.32,14),R); m.rotation.z=PI/2; m.position.set(x,y-.02,z+.12); g.add(m); udxRod(g,[x,y-.08,z],[x,y-.6,z],.006,M,5); const hk=new THREE.Mesh(new THREE.TorusGeometry(.04,.01,6,12,PI*1.4),M); hk.position.set(x,y-.64,z); g.add(hk); };
  hoist(.2,2.6,0); hoist(-a+.22,2.8,.9); hoist(a-.22,2.8,-.9);
  const bx=full?1.9:.3, bz=full?a-.4:a-.75; const cb=new THREE.Shape(); cb.moveTo(-.2,0); cb.lineTo(.2,0); cb.lineTo(.2,.83); cb.lineTo(-.2,.61); cb.closePath();
  const box=new THREE.Mesh(new THREE.ExtrudeGeometry(cb,{depth:.455,bevelEnabled:false}),R); box.rotation.y=-PI/2; box.position.set(.2275+bx,0,bz); g.add(box);
  [[-.12,'#e3262a'],[.1,'#2e7bd6']].forEach(([dx,c])=>{ udxRod(g,[bx+dx,.73,bz],[bx+dx,.82,bz],.01,M,6); const k=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),PLASTIC(c)); k.position.set(bx+dx,.83,bz); g.add(k); });
  if(full){ const net=new THREE.MeshStandardMaterial({color:LIN('#d32f2f'),roughness:.7,transparent:true,opacity:.55,side:THREE.DoubleSide,alphaMap:cvTex(64,64,(c,W,H)=>{ c.fillStyle='#000'; c.fillRect(0,0,W,H); c.strokeStyle='#fff'; c.lineWidth=6; for(let i=0;i<=4;i++){ c.beginPath(); c.moveTo(i*W/4,0); c.lineTo(i*W/4,H); c.stroke(); c.beginPath(); c.moveTo(0,i*H/4); c.lineTo(W,i*H/4); c.stroke(); } },[12,4])});
    [[0,-a,0],[-a,0,PI/2],[a,0,PI/2]].forEach(([x,z,ry])=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(L-.1,1.0),net); p.position.set(x,.55,z); p.rotation.y=ry; g.add(p); const t=new THREE.Mesh(new THREE.BoxGeometry(ry?.04:L,.04,ry?L:.04),R); t.position.set(x,1.06,z); g.add(t); });
    [-1,1].forEach(s=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.0),net); p.position.set(s*1.0,.55,a); g.add(p); });
    const pf=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,1.2),R); pf.position.set(0,.25,a-.6); g.add(pf); [[.33,.35],[.17,.7]].forEach(([hh,d])=>{ const s=new THREE.Mesh(new THREE.BoxGeometry(1.2,hh,.35),R); s.position.set(0,hh/2,a+d-.17); g.add(s); });
    [0,PI/2].forEach(ry=>{ const sg=new THREE.Mesh(new THREE.BoxGeometry(L+.3,.45,.06),R); sg.position.set(0,3.25,0); sg.rotation.y=ry; sg.translateZ(a+.1); g.add(sg); }); }
  udxCompact(g); }
defNew('ud_humanclaw','Khung máy gắp người 3 × 3 × 3 m (cột 100 mm, 3 tời, hộp điều khiển – theo bản vẽ)',['may gap nguoi','human claw','khung gap nguoi','gap nguoi khong lo'],(g,h)=>{ udxHumanClaw(g,false); });
defNew('ud_humanclaw_full','Máy gắp người 3 × 3 m có rào lưới, bục bậc lên, biển mái (khung theo bản vẽ; rào/bục ước tính)',['may gap nguoi day du','human claw rao luoi','gap nguoi khu vui choi'],(g,h)=>{ udxHumanClaw(g,true); });

/* ===== ĐỢT 11 (thiết kế 3D tham chiếu 19:52): cổng hơi thể thao xanh–vàng THEO BẢN VẼ CÓ SỐ ĐO =====
   Rộng tổng 8037,7 · cao 4275,9 · sâu (đế) 1763,6 · lòng cổng rộng 4454,7 × cao 2974,3 mm. Bản sửa chờ duyệt của ud_sportarch (mẫu cũ 6 × 4,2 m giữ nguyên). */
function udxSportArch(g){ const W2=4.4547/2, LW=1.62, H=3.80, D=.85, R=.42, OX=W2+LW;
  const BL='#1d3fc4', LB='#2cb8f2', YE='#ffd21a', OR='#f2661c', PU='#7a3fd6';
  const tex=cvTex(1400,740,(c,Wp,Hp)=>{ const s=Wp/(2*OX), X=x=>(x+OX)*s, Y=y=>Hp-y*s; c.fillStyle=BL; c.fillRect(0,0,Wp,Hp);
    const band=(col,pts)=>{ c.fillStyle=col; c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))); c.closePath(); c.fill(); };
    [-1,1].forEach(e=>{ const a=e*W2, b=e*OX, m=(x)=>e>0?x:-x;   /* dải chéo trên 2 chân (đối xứng gương) */
      band(LB,[[a,3.3],[b,2.7],[b,2.25],[a,2.85]]); band(YE,[[a,2.6],[b,1.6],[b,1.15],[a,2.15]]); band(OR,[[a,1.9],[b,.95],[b,.6],[a,1.55]]);
      band(PU,[[b,2.05],[b-e*.32,2.0],[b-e*.32,.9],[b,.95]]); band(LB,[[a,1.35],[b,.55],[b,.3],[a,1.05]]);
      c.fillStyle='#ffffff'; for(let i=0;i<2;i++){ const cx=X(e*(W2+LW*.45)), cy=Y(3.05-i*.28); c.beginPath(); c.moveTo(cx-e*s*.32,cy+s*.16); c.lineTo(cx,cy-s*.12); c.lineTo(cx+e*s*.32,cy+s*.16); c.lineTo(cx+e*s*.32,cy+s*.03); c.lineTo(cx,cy-s*.25); c.lineTo(cx-e*s*.32,cy+s*.03); c.closePath(); c.fill(); }
      c.fillStyle=OR; c.fillRect(Math.min(X(a),X(a+e*.55)),Y(2.0),s*.55,s*.45); c.fillStyle='#ffffff'; for(let i=0;i<5;i++) for(let j=0;j<4;j++){ c.beginPath(); c.arc(Math.min(X(a),X(a+e*.55))+s*(.07+i*.1),Y(1.93)+s*(.07+j*.1),s*.025,0,PI*2); c.fill(); }
      c.fillStyle='#ffffff'; for(let i=0;i<2;i++){ const cx=X(e*(W2-1.0-i*.22)), cy=Y(3.33); c.beginPath(); c.moveTo(cx+e*s*.1,cy-s*.14); c.lineTo(cx-e*s*.04,cy); c.lineTo(cx+e*s*.1,cy+s*.14); c.lineTo(cx+e*s*.17,cy+s*.14); c.lineTo(cx+e*s*.03,cy); c.lineTo(cx+e*s*.17,cy-s*.14); c.closePath(); c.fill(); } }); });
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping; tex.repeat.set(1/(2*OX),1/H); tex.offset.set(.5,0);
  const sh=new THREE.Shape(); sh.moveTo(-OX,0); sh.lineTo(-W2,0); sh.lineTo(-W2,2.9743-R); sh.quadraticCurveTo(-W2,2.9743,-W2+R,2.9743); sh.lineTo(W2-R,2.9743); sh.quadraticCurveTo(W2,2.9743,W2,2.9743-R); sh.lineTo(W2,0); sh.lineTo(OX,0); sh.lineTo(OX,H); sh.lineTo(-OX,H); sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:D-.16,bevelEnabled:true,bevelThickness:.08,bevelSize:.06,bevelSegments:3,curveSegments:10}); geo.translate(0,.06,-(D-.16)/2);
  const Fm=new THREE.MeshStandardMaterial({map:tex,roughness:.5}), Bm=VINYL(BL);
  const fr=new THREE.Mesh(geo,[Fm,Bm]); g.add(fr);
  /* dải màu trên mặt dầm (như ảnh nhìn từ trên) */
  [[-3.35,1.0,YE],[-2.2,.75,BL],[-1.35,.75,LB],[-.38,.4,YE],[.38,.4,YE],[1.35,.75,LB],[2.2,.75,BL],[3.35,1.0,YE]].forEach(([x,w,col])=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,.03,D+.1),VINYL(col)); b.position.set(x,H+.065,0); g.add(b); });
  /* đế chân: khối bán trụ (mặt trước hình bán nguyệt) rộng 1,65 × sâu 1,76 × cao ~0,8 m, sọc màu */
  const ft=cvTex(256,64,(c,Wp,Hp)=>{ const q=[BL,LB,YE,BL,LB,BL,OR,YE]; for(let i=0;i<8;i++){ c.fillStyle=q[i]; c.fillRect(i*Wp/8,0,Wp/8+1,Hp); } });
  [-1,1].forEach(e=>{ const fg=new THREE.CylinderGeometry(.825,.825,1.7636,28,1,false,PI/2,PI); fg.rotateX(PI/2); fg.scale(1,.97,1); const FT=new THREE.MeshStandardMaterial({map:ft,roughness:.5}); const f=new THREE.Mesh(fg,[FT,FT,FT]); f.position.set(e*(4.0188-.825),0,0); g.add(f);
    /* lá trang trí ở chân (3 lá cong) */
    [[0,1.25,YE,.0],[-.35,1.0,OR,-.45],[.32,1.1,LB,.45]].forEach(([dx,hh,col,rz])=>{ const lf=new THREE.Shape(); lf.moveTo(-.12,0); lf.quadraticCurveTo(-.2,hh*.6,0,hh); lf.quadraticCurveTo(.08,hh*.5,.12,0); lf.closePath();
      const m=new THREE.Mesh(new THREE.ExtrudeGeometry(lf,{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.03,bevelSegments:2}),VINYL(col)); m.position.set(e*(4.0188-.825)+e*dx,.35,.45); m.rotation.z=-e*rz; g.add(m); }); });
  /* cánh trang trí 4 góc trên (vàng–cam xếp lớp, vươn ra ngoài tới tổng rộng 8,04 m) */
  const wing=(len,hh)=>{ const s=new THREE.Shape(); s.moveTo(0,0); s.quadraticCurveTo(len*.55,-.05,len,hh*.55); s.quadraticCurveTo(len*.85,hh,len*.35,hh*.9); s.quadraticCurveTo(len*.1,hh*.7,0,0); return s; };
  [-1,1].forEach(e=>{ [[YE,2.3,.5,0,.0],[OR,2.0,.36,-.1,.12]].forEach(([col,len,hh,dy,dz])=>{ const m=new THREE.Mesh(new THREE.ExtrudeGeometry(wing(len,hh),{depth:.5-dz,bevelEnabled:true,bevelThickness:.1,bevelSize:.08,bevelSegments:3,curveSegments:10}),VINYL(col)); m.scale.x=e; m.position.set(e*(4.0188-.1-len),H-.074+dy,-.25+dz); g.add(m); });
    const ear=new THREE.Mesh(new THREE.ExtrudeGeometry(wing(.9,.72),{depth:.5,bevelEnabled:true,bevelThickness:.1,bevelSize:.08,bevelSegments:3,curveSegments:8}),VINYL(YE)); ear.scale.x=e; ear.rotation.z=e*.55; ear.position.set(e*(4.0188-.8),H-1.0,-.25); g.add(ear); });
  /* chữ V giữa đỉnh */
  [[-1,YE],[1,YE]].forEach(([e,col])=>{ const v=new THREE.Mesh(new THREE.BoxGeometry(.9,.26,.5),VINYL(col)); v.rotation.z=e*.55; v.position.set(e*.32,H+.06,0); g.add(v); const vb=new THREE.Mesh(new THREE.BoxGeometry(.7,.16,.52),VINYL(BL)); vb.rotation.z=e*.55; vb.position.set(e*.25,H+.09,.01); g.add(vb); });
  udxCompact(g); }
defPending('ud_sportarch','Cổng hơi thể thao xanh–vàng (8037 × 1764 × 4276 mm, lòng cổng 4455 × 2974 mm – theo bản vẽ)',['cong hoi the thao','cong hoi xanh vang','cong hoi chevron','cong the thao co so do'],(g,h)=>{ udxSportArch(g); });

/* ===== ĐỢT 12 (ảnh thật 19:56 "đây là trò đua thuyền"): ĐUA THUYỀN CẠN – thuyền khung thép bọc bạt in + ray ván phủ phim =====
   Theo 3 ảnh thật: thuyền hộp hở mũi nhọn, khung ống thép vuông, vách bạt in cam–vàng bên ngoài, lót tôn bên trong, 4 bánh xe đẩy dưới đáy;
   chạy trên làn ván ép phủ phim nâu có viền thép góc. Người ngồi/quỳ trong thuyền, dùng mái chèo gỗ chống xuống làn.
   KHÔNG có bản vẽ số đo → kích thước ước tính theo tỉ lệ người trong ảnh (thuyền ~2,3 × 0,8 × 0,5 m; làn ~6 × 1,1 m).
   Không in chữ / logo của đơn vị trong ảnh – chỉ giữ nền đồ họa cam–vàng trơn. */
function udxLandBoat(g,o={}){ const L=o.L||6.0, TW=1.1, BL=2.3, BW=.8, BH=.5, FL=.16;
  const ST=METALP('#a7adb3'), TN=STD({color:LIN('#8f969c'),roughness:.45,metalness:.6}), BD=STD({color:LIN('#4a3428'),roughness:.55});
  /* làn ván phủ phim + viền thép góc */
  if(o.track!==false){ const bd=new THREE.Mesh(new THREE.BoxGeometry(TW,.025,L),BD); bd.position.y=.0125; g.add(bd);
    const wear=new THREE.Mesh(new THREE.BoxGeometry(TW*.7,.004,L*.45),STD({color:LIN('#7b5a40'),roughness:.6})); wear.position.set(0,.027,L*.18); g.add(wear);
    [-1,1].forEach(e=>{ const r=new THREE.Mesh(new THREE.BoxGeometry(.05,.06,L),ST); r.position.set(e*(TW/2-.025),.03,0); g.add(r); const t=new THREE.Mesh(new THREE.BoxGeometry(TW,.06,.05),ST); t.position.set(0,.03,e*(L/2-.025)); g.add(t); }); }
  /* thuyền: mặt bằng ngũ giác (đuôi vuông, mũi nhọn) */
  const zb=o.track===false?0:-(L/2)+BL/2+.35, y0=.025+FL;
  const P=[[-BW/2,-BL/2],[BW/2,-BL/2],[BW/2,BL/2-.48],[0,BL/2],[-BW/2,BL/2-.48]];
  const sh=new THREE.Shape(); P.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z)); sh.closePath();
  const fl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}),TN); fl.rotation.x=-PI/2; fl.position.set(0,y0,zb); g.add(fl);
  const pr=cvTex(512,128,(c,W,H)=>{ const gr=c.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#f6a21a'); gr.addColorStop(.55,'#ffd23a'); gr.addColorStop(1,'#f57c1f'); c.fillStyle=gr; c.fillRect(0,0,W,H);
    c.fillStyle='#ef6a1a'; c.fillRect(0,H*.78,W,H*.22); c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=5; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(W*(.08+i*.05),H*.72); c.quadraticCurveTo(W*(.3+i*.05),H*(.2+i*.06),W*(.55+i*.04),H*.12); c.stroke(); }
    c.fillStyle='rgba(255,140,30,.55)'; c.beginPath(); c.moveTo(W*.62,H*.78); c.lineTo(W*.86,H*.1); c.lineTo(W*.95,H*.1); c.lineTo(W*.74,H*.78); c.fill(); });
  const PR=new THREE.MeshStandardMaterial({map:pr,roughness:.6,side:THREE.DoubleSide}), OG=VINYL('#f2711c');
  for(let i=0;i<P.length;i++){ const [x1,z1]=P[i], [x2,z2]=P[(i+1)%P.length], dx=x2-x1, dz=z2-z1, len=Math.hypot(dx,dz), mx=(x1+x2)/2, mz=(z1+z2)/2, ry=Math.atan2(dx,dz);
    const lin=new THREE.Mesh(new THREE.BoxGeometry(.012,BH,len),TN); lin.position.set(mx,y0+BH/2,zb+mz); lin.rotation.y=ry; g.add(lin);   /* lót tôn trong */
    let nx=dz, nz=-dx; const nl=Math.hypot(nx,nz); nx/=nl; nz/=nl; if(nx*mx+nz*mz<0){ nx=-nx; nz=-nz; }                               /* pháp tuyến hướng ra ngoài */
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(len,BH),i===1||i===4?PR:(i===0?OG:PR)); pl.position.set(mx+nx*.012,y0+BH/2,zb+mz+nz*.012); pl.rotation.y=Math.atan2(nx,nz); g.add(pl);
    udxRod(g,[x1,y0+BH,zb+z1],[x2,y0+BH,zb+z2],.018,ST,6); udxRod(g,[x1,y0,zb+z1],[x2,y0,zb+z2],.018,ST,6); udxRod(g,[x1,y0,zb+z1],[x1,y0+BH,zb+z1],.018,ST,6); }
  /* 4 bánh xe đẩy */
  const WH=STD({color:LIN('#1b1b1b'),roughness:.8}); [[-.3,-BL/2+.2],[.3,-BL/2+.2],[-.3,BL/2-.65],[.3,BL/2-.65]].forEach(([x,z])=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.035,12),WH); w.rotation.z=PI/2; w.position.set(x,.025+.06,zb+z); g.add(w); const f=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.08),ST); f.position.set(x,y0-.025,zb+z); g.add(f); });
  /* người chơi (tuỳ chọn): 4 người quỳ trong thuyền, cầm mái chèo gỗ chống xuống làn */
  if(o.people){ const W=STD({color:LIN('#b07a45'),roughness:.7}); const cols=['#f26a1f','#e83a6e','#f26a1f','#f5c518'];
    [-.75,-.2,.35].forEach((z,i)=>{ const p=udxPerson(g,0,zb+z,{noLegs:true,shirt:cols[i],cap:'#16a39a',arms:'front',h:1.6}); p.position.y=y0-.42;
      const s=i%2?1:-1; udxRod(g,[s*.36,y0+.8,zb+z+.3],[s*.52,.06,zb+z+.42],.022,W,6); const bl=new THREE.Mesh(new THREE.BoxGeometry(.03,.26,.12),W); bl.rotation.z=s*.21; bl.position.set(s*.51,.17,zb+z+.41); g.add(bl); }); }
  udxCompact(g); }
defPending('kt_woodboat','Đua thuyền cạn: thuyền khung thép bọc bạt in cam–vàng (mũi nhọn, 4 bánh xe) + làn ván phủ phim viền thép (~2,3 × 0,8 × 0,5 m; làn ~6 × 1,1 m – ước tính theo ảnh)',['dua thuyen can','thuyen can','thuyen banh xe','lan dua thuyen'],(g,h)=>{ udxLandBoat(g); });
defNew('ud_landboat_play','Đua thuyền cạn – có người chơi cầm mái chèo (minh họa, 1 làn)',['dua thuyen can co nguoi','cheo thuyen can'],(g,h)=>{ udxLandBoat(g,{people:true}); });
defNew('ud_landboat5','Đua thuyền cạn – bộ 5 làn song song (5 thuyền + 5 làn ván, cách nhau ~1,6 m)',['dua thuyen can 5 lan','bo dua thuyen can'],(g,h)=>{
  for(let i=0;i<5;i++){ const s=new THREE.Group(); s.position.x=(i-2)*1.6; udxLandBoat(s); g.add(s); } udxCompact(g); });

/* ===== ĐỢT 13 (9 ảnh thiết kế 3D 19:54 + ảnh thật cổng WELCOME 19:56): lấy đạo cụ từ phối cảnh =====
   Chỉ dựng những gì nhìn rõ trong ảnh; KHÔNG in chữ / logo / tên chương trình của ảnh tham chiếu. Không có bản vẽ số đo → kích thước ước tính theo người & vật quanh. */
function udxStripeTex(cols,n,vertical){ return cvTex(64,256,(c,W,H)=>{ for(let i=0;i<n;i++){ c.fillStyle=cols[i%cols.length]; c.fillRect(0,i*H/n,W,H/n+1); } }); }
/* 1) Ống hơi chắn sọc (ranh giới sân) – dạng nằm, 2 đầu tròn */
function udxBarrierTube(g,L,R,cols,n){ const T=udxStripeTex(cols,n), M=new THREE.MeshStandardMaterial({map:T,roughness:.35,metalness:0}), E=VINYL(cols[0]);
  const c=new THREE.Mesh(new THREE.CylinderGeometry(R,R,L-2*R,20,1,true),M); c.rotation.z=PI/2; c.position.y=R; g.add(c);
  [-1,1].forEach(e=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(R,20,10,0,PI*2,0,PI/2),E); s.rotation.z=-e*PI/2; s.position.set(e*(L/2-R),R,0); g.add(s); }); }
defNew('ud_barriertube','Ống hơi chắn sọc đỏ–đen (dài ~2,4 m, Ø ~0,22 m – ước tính theo phối cảnh)',['ong hoi chan','ong hoi soc do den','rao ong hoi','ong ranh gioi san'],(g,h)=>{ udxBarrierTube(g,2.4,.11,['#e0262b','#151515'],9); });
defNew('ud_barriertube_yb','Ống hơi ranh giới sọc vàng–xanh (dài ~4 m, Ø ~0,3 m – ước tính theo ảnh thật bãi biển)',['ong hoi soc vang xanh','ong hoi ranh gioi vang xanh'],(g,h)=>{ udxBarrierTube(g,4,.15,['#ffd21a','#22a7e6'],8); });
/* 2) Cổng hơi mini vàng – chân caro trắng đen – đế chữ T đen (hàng cổng "Hành trình thép") */
function udxCheckMiniArch(g,o={}){ const HW=o.hw||1.0, H=o.h||2.3, R=.17, CR=.32, HL=1.05;
  const Y=VINYL(o.top||'#f4e21c'), K=VINYL('#141414');
  const ck=cvTex(128,256,(c,W,Hh)=>{ c.fillStyle='#f4f4f4'; c.fillRect(0,0,W,Hh); c.fillStyle='#111'; const s=32; for(let j=-1;j<Hh/s+1;j++) for(let i=-1;i<W/s+1;i++) if((i+j)%2===0){ const cx=i*s+(j%2?s/2:0), cy=j*s; c.beginPath(); c.moveTo(cx,cy-s/2); c.lineTo(cx+s/2,cy); c.lineTo(cx,cy+s/2); c.lineTo(cx-s/2,cy); c.fill(); } }, [1,1]);
  const CK=new THREE.MeshStandardMaterial({map:ck,roughness:.45});
  [-1,1].forEach(e=>{ const x=e*HW;
    const lo=new THREE.Mesh(new THREE.CylinderGeometry(R,R,HL,20,1,true),CK); lo.position.set(x,.3+HL/2,0); g.add(lo);   /* thân dưới caro */
    tubeAB(g,[x,.3+HL,0],[x,H-CR,0],R,Y);                                                                       /* thân trên vàng */
    const bd=new THREE.Mesh(new THREE.CylinderGeometry(R*1.02,R*1.02,.18,20,1,true),K); bd.position.set(x,H-CR-.25,0); g.add(bd);   /* đai đen */
    tubeAB(g,[x,.2,0],[x,.3,0],R*.8,K); const ft=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.75,16,1,true),K); ft.rotation.x=PI/2; ft.position.set(x,.15,0); g.add(ft); [-1,1].forEach(q=>{ const cp=new THREE.Mesh(new THREE.SphereGeometry(.15,14,8),K); cp.position.set(x,.15,q*.375); g.add(cp); });   /* đế chữ T đen */
    const cor=new THREE.Mesh(new THREE.TorusGeometry(CR,R,12,12,PI/2),Y); cor.position.set(x-e*CR,H-CR,0); cor.rotation.z=e>0?0:PI/2; g.add(cor); });
  tubeAB(g,[-HW+CR,H,0],[HW-CR,H,0],R,Y);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(R*1.02,R*1.02,.9,20,1,true),K); st.rotation.z=PI/2; st.position.set(0,H,0); g.add(st);   /* dải đen giữa thanh ngang (chỗ in chữ – để trơn, không in chữ) */
  udxCompact(g); }
defNew('ud_checkminiarch','Cổng hơi mini vàng, chân caro trắng–đen, đế chữ T đen (~2,3 × 2,3 m – ước tính theo phối cảnh)',['cong hoi mini','cong mini caro','cong hoi vang den','cong ranh gioi mini'],(g,h)=>{ udxCheckMiniArch(g); });
/* 3) Bạt rằn ri căng chéo (mái che dốc 1 phía: cạnh trước trên 2 cột, cạnh sau neo đất) */
function udxCamoTex(){ return cvTex(512,512,(c,W,H)=>{ c.fillStyle='#4f6b2e'; c.fillRect(0,0,W,H); let sd=7; const rnd=()=>((sd=sd*16807%2147483647)/2147483647);
  ['#2f4420','#7a6a3c','#1f2a3a','#6f8a3c'].forEach(col=>{ c.fillStyle=col; for(let i=0;i<34;i++){ const x=rnd()*W, y=rnd()*H, r=14+rnd()*26; c.beginPath(); for(let k=0;k<9;k++){ const a=k/9*PI*2, rr=r*(.6+rnd()*.7); k?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } c.fill(); } }); },[2,2]); }
defNew('ud_camotarp','Bạt rằn ri căng chéo (~4 × 3,6 m, cạnh cao ~1,8 m trên 2 cột + dây neo – ước tính theo phối cảnh)',['bat ran ri','bat cang cheo','mai che ran ri','bat nguy trang'],(g,h)=>{
  const W=4, D=3.6, Hh=1.8, M=new THREE.MeshStandardMaterial({map:udxCamoTex(),roughness:.85,side:THREE.DoubleSide}), P=METALP('#3a3a3a'), RP=STD({color:LIN('#d9d2c0'),roughness:.9});
  const sl=Math.hypot(D,Hh), t=new THREE.Mesh(new THREE.PlaneGeometry(W,sl),M); t.rotation.x=-PI/2+Math.atan2(Hh,D); t.position.set(0,Hh/2,0); g.add(t);
  [-1,1].forEach(e=>{ udxRod(g,[e*W/2,0,-D/2],[e*W/2,Hh+.12,-D/2],.025,P,8); udxRod(g,[e*W/2,Hh+.1,-D/2],[e*(W/2+.6),0,-D/2-1.0],.006,RP,4); });
  udxCompact(g); });
/* 4) Giàn lưới chữ A bò trườn (khung thép + lưới ô vuông) */
defNew('ud_wirecrawl','Giàn lưới thép chữ A bò trườn (~8 × 3,4 × 1,6 m – ước tính; có thể trùng công năng dm_crawlnet – bạn chọn)',['gian luoi bo truon','luoi chu a','bo truon duoi luoi','luoi thep bo'],(g,h)=>{
  const L=8, HW=1.7, Hh=1.6, F=METALP('#9ea3a8');
  const gt=cvTex(256,256,(c,W,H)=>{ c.clearRect(0,0,W,H); c.strokeStyle='#c9ced2'; c.lineWidth=5; for(let i=0;i<=8;i++){ c.beginPath(); c.moveTo(i*W/8,0); c.lineTo(i*W/8,H); c.stroke(); c.beginPath(); c.moveTo(0,i*H/8); c.lineTo(W,i*H/8); c.stroke(); } });
  const sl=Math.hypot(HW,Hh); gt.wrapS=gt.wrapT=THREE.RepeatWrapping; gt.repeat.set(L/1.6,sl/1.6);
  const GM=new THREE.MeshStandardMaterial({map:gt,transparent:true,alphaTest:.4,side:THREE.DoubleSide,metalness:.5,roughness:.5});
  [-1,1].forEach(e=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(L,sl),GM); p.position.set(0,Hh/2,e*HW/2); p.rotation.x=-e*Math.atan2(HW,Hh); g.add(p); });
  [-L/2,-L/4,0,L/4,L/2].forEach(x=>{ udxRod(g,[x,0,-HW],[x,Hh,0],.03,F,8); udxRod(g,[x,0,HW],[x,Hh,0],.03,F,8); });
  udxRod(g,[-L/2,Hh,0],[L/2,Hh,0],.035,F,8); [-1,1].forEach(e=>udxRod(g,[-L/2,.03,e*HW],[L/2,.03,e*HW],.03,F,8));
  udxCompact(g); });
/* 5) Cổng tam giác kiểu đua xe – chân gấp khúc (ảnh thật cổng WELCOME + phối cảnh LEVEL UP): bản sửa chờ duyệt của racearch */
function udxRaceArch(g){ const W=6.6, HB=3.7, S=.75, Dp=.75;
  const RD=VINYL('#e3262b'), YE=VINYL('#ffc21a');
  const pt=cvTex(512,128,(c,Wp,Hp)=>{ c.fillStyle='#e3262b'; c.fillRect(0,0,Wp,Hp); c.fillStyle='#ffc21a'; c.fillRect(0,Hp*.78,Wp,Hp*.1); c.fillStyle='#ffffff'; c.fillRect(Wp*.62,Hp*.18,Wp*.3,Hp*.07); c.fillStyle='#ffc21a';
    for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(Wp*(.06+i*.05),Hp*.7); c.lineTo(Wp*(.1+i*.05),Hp*.7); c.lineTo(Wp*(.16+i*.05),Hp*.25); c.lineTo(Wp*(.12+i*.05),Hp*.25); c.fill(); }
    c.fillStyle='#8f1218'; for(let i=0;i<10;i++) c.fillRect(Wp*(.7+i*.025),Hp*.45,Wp*.012,Hp*.2); });
  const PM=new THREE.MeshStandardMaterial({map:pt,roughness:.45});
  /* thanh ngang */
  slabAB2(g,[-W/2-.1,HB,0],[W/2+.1,HB,0],Dp,S,PM,.12);
  /* chóp tam giác giữa: viền vàng + lõi đỏ, ô cờ caro trên đỉnh */
  const tri=(b,hh)=>{ const s=new THREE.Shape(); s.moveTo(-b/2,0); s.lineTo(b/2,0); s.lineTo(0,hh); s.closePath(); return s; };
  const ty=new THREE.Mesh(new THREE.ExtrudeGeometry(tri(2.7,1.55),{depth:Dp-.1,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2}),YE); ty.position.set(0,HB+S/2-.05,-(Dp-.1)/2); g.add(ty);
  const tr=new THREE.Mesh(new THREE.ExtrudeGeometry(tri(2.2,1.25),{depth:Dp+.06,bevelEnabled:false}),RD); tr.position.set(0,HB+S/2+.02,-(Dp+.06)/2); g.add(tr);
  const ck=cvTex(64,64,(c,W2,H2)=>{ for(let i=0;i<8;i++) for(let j=0;j<8;j++){ c.fillStyle=(i+j)%2?'#111':'#fff'; c.fillRect(i*8,j*8,8,8); } });
  const cf=new THREE.Mesh(new THREE.PlaneGeometry(.5,.32),new THREE.MeshStandardMaterial({map:ck,roughness:.6})); [-1,1].forEach(e=>{ const f=cf.clone(); f.position.set(e*.3,HB+S/2+.6,(Dp+.06)/2+.012); f.rotation.z=e*.25; g.add(f); });
  /* chân gấp khúc (tia chớp): đầu thanh → chéo ra ngoài → chéo vào trong → đế hộp */
  [-1,1].forEach(e=>{ const A=[e*(W/2-S/2+.05),HB,0], B=[e*(W/2+.55),1.75,0], C=[e*(W/2-.05),.35,0];
    slabAB2(g,A,B,Dp,S,PM,.12); slabAB2(g,B,C,Dp,S,PM,.12);
    const j=new THREE.Mesh(new THREE.SphereGeometry(S*.5,14,10),RD); j.scale.z=Dp/S; j.position.set(...B); g.add(j);
    tubeAB(g,[e*(W/2+.35),2.3,Dp/2+.02],[e*(W/2+.6),1.75,Dp/2+.02],.05,YE);
    const bs=new THREE.Mesh(new THREE.BoxGeometry(1.5,.32,1.25),RD); bs.position.set(e*(W/2-.05),.16,0); g.add(bs);
    const bt=new THREE.Mesh(new THREE.BoxGeometry(1.52,.07,1.27),YE); bt.position.set(e*(W/2-.05),.3,0); g.add(bt); });
  udxCompact(g); }
defPending('racearch','Cổng hơi tam giác kiểu đua xe – chóp tam giác giữa, chân gấp khúc, đế hộp (đỏ–vàng, khung bao ~8,45 × 1,27 × 5,65 m – ước tính theo ảnh thật & phối cảnh)',['cong tam giac dua xe','cong hoi chop tam giac','cong chan gap khuc'],(g,h)=>{ udxRaceArch(g); });

