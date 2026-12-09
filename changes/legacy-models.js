/* Mã dựng cũ (phiên bản 1) của các mẫu đã sửa trong đợt kiểm định 25/11/2026.
   Quay về: thay khối defM tương ứng trong index.html bằng khối dưới đây. */

defM('ud_teamsack','Bao tải tập thể 4 người (bạt xanh lá in đen)',['bao tai tap the','nhay bao tap the','bao 4 nguoi','dua bao tai'],(g,h)=>{
  const G=FAB(udTex(128,128,(x,w,hh)=>{ x.fillStyle='#3ec23a'; x.fillRect(0,0,w,hh); x.fillStyle='#111'; for(let i=0;i<4;i++){ x.save(); x.translate(20+i*32,80); x.rotate(-1.2); x.fillRect(0,0,50,6); x.restore(); } }),{roughness:.55});
  for(let i=0;i<4;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(.26,.3,1.05,18,1,true),G); b.position.set(-.85+i*.57,.52,0); g.add(b); }
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.33,28,20),new THREE.MeshStandardMaterial({color:LIN('#1f6fd6'),roughness:.55})); ball.position.set(.6,.33,1); g.add(ball); });
defM('ud_strapnet','Giàn lưới dây đai chữ A (khung truss, ~4×3 m)',['luoi day dai','gian leo chu a','leo luoi dai','cargo net','luoi chu a'],(g,h)=>{
  const A=METALP('#c9ccd0'), O=FAB(udTex(8,8,(x)=>{ x.fillStyle='#e0a030'; x.fillRect(0,0,8,8); }),{roughness:.8});
  [-1,1].forEach(s=>{ tubeAB(g,[-2,0,s*1.6],[-2,2.6,0],.09,A); tubeAB(g,[2,0,s*1.6],[2,2.6,0],.09,A); tubeAB(g,[-2,0,s*1.6],[2,0,s*1.6],.09,A); }); tubeAB(g,[-2,2.6,0],[2,2.6,0],.09,A);
  [-1,1].forEach(s=>{ for(let i=1;i<10;i++){ const t=i/10; g.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(4,.012,.06),O),{})).position.set(0,2.6*t,s*1.6*(1-t)); g.children[g.children.length-1].rotation.x=s*-1.02; }
    for(let k=0;k<9;k++){ const x=-1.8+k*.45; const st=new THREE.Mesh(new THREE.BoxGeometry(.06,3.06,.012),O); st.position.set(x,1.3,s*.8); st.rotation.x=s*.55; g.add(st); } }); });
defM('ud_obstacleorange','Nhà hơi vượt chướng ngại cam–đen (2 vòm, ~12×4 m)',['vuot chuong ngai cam','nha hoi cam den','obstacle cam','duong dua hoi cam'],(g,h)=>{
  const O=VINYL('#f2711c'), K=VINYL('#1c1c1c'); g.add(h.box(12,.45,4,K,0,.225,0)); [-1.85,1.85].forEach(z=>g.add(h.box(12,1.6,.3,K,0,1.25,z)));
  [-3,2].forEach(x=>{ const a=new THREE.Mesh(new THREE.TorusGeometry(1.7,.28,14,30,PI),O); a.position.set(x,2.2,0); a.rotation.y=PI/2; g.add(a); [-1,1].forEach(s=>slabAB(g,[x,.45,s*1.7],[x,2.4,s*1.7],1.2,.7,O,.25)); });
  for(let i=0;i<9;i++){ const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,1.4,16),O); p.position.set(-1+((i*3)%9)*.25+(i%3)*.4,1.15,-1.2+(i%3)*1.2); g.add(p); }
  g.add(h.box(.6,2,4,O,5.7,1.45,0)); const hole=h.box(.62,.9,1.8,K,5.7,1.45,0); g.add(h.box(.6,2,4,O,-5.7,1.45,0)); });

/* slabAB phiên bản cũ (trước 25/11/2026) */
function slabAB(g,a,b,w,t,mat,r){ const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b), d=B.clone().sub(A), L=A.distanceTo(B); const m=new THREE.Mesh(pillowGeo(w,t,L,r??Math.min(w,t)*.45),mat); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d.normalize()); g.add(m); return m; }

/* đợt sửa 2 (25/11) – mã cũ */
defM('bananaboat','Phao chuối / phao dài nhiều chỗ ngồi',['phao chuoi','banana','phao dai nhieu cho'],(g,h)=>{
  const s=h.sub(), k=MH(s); k.cyl(.35,.35,3.6,0x4e342e,0,0,0).rotation.z=PI/2; k.sph(.35,0x4e342e,1.8,0,0); k.sph(.35,0x4e342e,-1.8,0,0);
  for(let i=0;i<5;i++) k.cyl(.17,.17,.72,0xfdd835,-1.4+i*.7,0,0); s.scale.set(1,.55,1); s.position.y=.2; });
defM('dm_cornhole','Bộ ném cát (cornhole + túi cát)',['bo nem cat','nem tui cat','cornhole','nem bao cat'],(g,h)=>{ const tex=cvTex(256,512,(x,w,hh)=>{ const gr=x.createLinearGradient(0,0,0,hh); gr.addColorStop(0,'#81d4fa'); gr.addColorStop(1,'#ffe082'); x.fillStyle=gr; x.fillRect(0,0,w,hh); x.fillStyle='#0d47a1'; x.font='900 34px Arial'; x.textAlign='center'; x.fillText('TEAM BUILDING',w/2,hh*.85); });
  [-.5,.5].forEach(xx=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.6,.03,1.2),[WOOD(),WOOD(),new THREE.MeshStandardMaterial({map:tex,roughness:.8}),WOOD(),WOOD(),WOOD()]); b.position.set(xx,.2,0); b.rotation.x=-.28; g.add(b); h.cyl(.075,.075,.035,0x111111,xx,.33,-.35).rotation.x=-.28; tubeAB(g,[xx-.25,0,-.55],[xx-.25,.33,-.55],.02,WOOD()); tubeAB(g,[xx+.25,0,-.55],[xx+.25,.33,-.55],.02,WOOD()); });
  for(let i=0;i<6;i++){ const s=new THREE.Mesh(new THREE.BoxGeometry(.14,.04,.14),FAB(cvTex(8,8,(c)=>{ c.fillStyle=i%2?'#1e88e5':'#e53935'; c.fillRect(0,0,8,8); }))); s.position.set(-.4+i*.16,.02,.9); g.add(s); } });
defM('gg_bouncepad','Đệm tâng bóng bơm hơi (cong, có tay cầm)',['dem tang bong','dem hoi tang bong','tang bong hoi'],(g,h)=>{ const R=VINYL('#e53935'), W=VINYL('#fff3c4'); const geo=new THREE.CylinderGeometry(1.4,1.4,1,24,1,true,-PI*.3,PI*.6); const m=new THREE.Mesh(geo,W); m.material.side=THREE.DoubleSide; m.rotation.z=PI/2; m.position.y=1.9; g.add(m);
  [-1,1].forEach(s=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(1.4,.15,10,20,PI*.6),R); t.rotation.y=PI/2; t.rotation.x=0; t.position.set(s*.5,1.9,0); t.rotation.z=-PI*.3-PI/2; g.add(t); }); h.sph(.2,0xff6fb0,0,1.2,0); });
defM('kt_slingshot','Ná bắn khung sắt đỏ',['na ban','na sat','na ban khung sat'],(g,h)=>{ const M=METALP('#b71c1c'); [[-.4,.4],[.4,.4],[0,-.5]].forEach(([x,z])=>tubeAB(g,[x,0,z],[0,.9,0],.035,M)); tubeAB(g,[0,.9,0],[-.4,1.5,0],.035,M); tubeAB(g,[0,.9,0],[.4,1.5,0],.035,M); [-1,1].forEach(s=>tubeAB(g,[s*.4,1.45,0],[0,1.25,.8],.012,RUBBER('#111'))); });
defM('ud_crawlover','Chướng ngại trèo qua hơi (cọc đỏ–vàng + ống xanh lá mũi tên, ~2.5×1.6 m)',['treo qua ong hoi','vuot ong xanh','coc do vang','treo qua chuong ngai','ong mui ten hoi'],(g,h)=>{
  const R=VINYL('#e8202a'), Y=VINYL('#ffc61a'), G=VINYL('#38c43a');
  [-.75,.75].forEach(z=>{ tubeAB(g,[-1.25,.16,z],[1.25,.16,z],.16,Y); [-1,-.6,.6,1].forEach(x=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1,18),R); p.position.set(x,.6,z); g.add(p); }); });
  [.3,.6,.9].forEach((y,i)=>{ tubeAB(g,[-.95,y,0],[.95,y,0],.15,G); const tip=new THREE.Mesh(new THREE.ConeGeometry(.24,.35,4),G); tip.rotation.z=-PI/2; tip.position.set(1.15,y,0); g.add(tip); }); });
/* ud_obstaclecamo cũ: slabAB(g,[-5.8,.4,0],[-4.5,2.8,0],1.6,3.6,C,.4) ; giantjenga cũ: BoxGeometry(.3,.05,.1) */

/* đợt sửa 3 (25/11, theo ảnh thật anh gửi 18:42–18:44) – mã cũ */
defM('kt_obstacle14','Nhà hơi liên hoàn (14×3,5×4,5 m)',['nha hoi lien hoan 14m','lien hoan 14m','lien hoan kingtool'],(g,h)=>{ const B=VINYL('#1e5bd8'), Y=VINYL('#ffd21f'), G=VINYL('#43a047'), R=VINYL('#e53935');
  slabAB(g,[-7,.25,0],[7,.25,0],3.5,.5,B,.2); [-1,1].forEach(s=>slabAB(g,[-7,1,s*1.55],[7,1,s*1.55],.4,1.1,Y,.18));
  slabAB(g,[1,.5,0],[3,4.3,0],2.8,.35,G,.14); slabAB(g,[3,4.3,0],[5.5,.5,0],2.8,.35,R,.14); [3].forEach(x=>[-1,1].forEach(s=>{ tubeAB(g,[x,.5,s*1.5],[x,4.5,s*1.5],.3,Y); onion(g,x,4.9,s*1.5,.35,'#e53935'); }));
  for(let i=0;i<4;i++) for(let j=0;j<3;j++) tubeAB(g,[-6+i*.6,.5,-1+j],[-6+i*.6,1.8,-1+j],.2,(i+j)%2?R:G); const a=new THREE.Mesh(new THREE.TorusGeometry(1.3,.3,12,26,PI),Y); a.rotation.y=PI/2; a.position.set(-2,.5,0); g.add(a); });
defM('dm_tetris','Bộ xếp hình hơi (2×2 m)',['bo xep hinh hoi','xep hinh hoi','tetris hoi','khung xep hinh'],(g,h)=>{ const F=VINYL('#f6c90e'); [-1,1].forEach(s=>slabAB(g,[s*1,0,0],[s*1,2,0],.3,.4,F,.13)); slabAB(g,[-1.15,2,0],[1.15,2,0],.3,.4,F,.13); slabAB(g,[-1.15,.12,0],[1.15,.12,0],.3,.4,F,.12);
  const P=[['#e53935',[[0,0],[1,0],[2,0],[1,1]]],['#43a047',[[0,2],[0,3],[1,3],[1,2]]],['#1e88e5',[[2,1],[2,2],[2,3],[3,3]]],['#8e24aa',[[3,0],[3,1],[3,2]]]];
  P.forEach(([c,cells])=>cells.forEach(([i,j])=>slabAB(g,[-.66+i*.44,.32+j*.44,-.08],[-.66+i*.44,.32+j*.44,.08],.42,.42,VINYL(c),.12))); });
