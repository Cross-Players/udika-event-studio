(()=>{ if(window.AUD) return 'already';
  try{ window.requestAnimationFrame=()=>0; if(window.R&&R.renderer){ R.renderer.forceContextLoss(); } }catch(e){}
  const TW=420, TH=315;
  const rd=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); rd.setPixelRatio(1); rd.setSize(TW,TH); rd.outputEncoding=THREE.sRGBEncoding; rd.toneMapping=THREE.ACESFilmicToneMapping; rd.toneMappingExposure=1.0; rd.shadowMap.enabled=true; rd.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene(); sc.background=new THREE.Color(0xe6e9ec);
  const pm=new THREE.PMREMGenerator(rd); const es=new THREE.Scene(); es.background=new THREE.Color(0xbfc8d2); const hl=new THREE.HemisphereLight(0xffffff,0x8a8f80,1.2); es.add(hl); sc.environment=pm.fromScene(es,.04).texture;
  sc.add(new THREE.HemisphereLight(0xffffff,0x9a9a90,.65)); const dl=new THREE.DirectionalLight(0xffffff,2.1); dl.position.set(6,10,7); dl.castShadow=true; dl.shadow.mapSize.set(2048,2048); dl.shadow.bias=-.0004; sc.add(dl); sc.add(dl.target);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0xd6d9d2,roughness:1})); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; sc.add(gr);
  const cam=new THREE.PerspectiveCamera(30,TW/TH,.05,500);
  const stats=(g)=>{ let mesh=0,tri=0,nan=0; const mats=new Set(), tex=new Set(); g.updateMatrixWorld(true);
    g.traverse(o=>{ if(!o.isMesh) return; mesh++; const ge=o.geometry, p=ge.attributes.position; const n=ge.index?ge.index.count/3:p.count/3; tri+=n*(o.isInstancedMesh?o.count:1);
      for(let i=0;i<p.array.length;i+=Math.max(3,(p.array.length/300|0)*3)) if(!isFinite(p.array[i])) nan++;
      (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ mats.add(m.uuid); ['map','normalMap','roughnessMap','alphaMap','emissiveMap'].forEach(k=>m[k]&&tex.add(m[k].uuid)); }); });
    const b=new THREE.Box3().setFromObject(g), s=new THREE.Vector3(); b.getSize(s);
    return {mesh,tri:Math.round(tri),mat:mats.size,tex:tex.size,nan,W:+s.x.toFixed(2),D:+s.z.toFixed(2),H:+s.y.toFixed(2),minY:+b.min.y.toFixed(3),cx:+((b.min.x+b.max.x)/2).toFixed(2),cz:+((b.min.z+b.max.z)/2).toFixed(2)}; };
  const VIEWS=[['Trước',[0,.18,1]],['Sau',[0,.18,-1]],['Trái',[-1,.18,0]],['Phải',[1,.18,0]],['Chéo 3/4',[.8,.55,1]],['Trên xuống',[0,1,0.0001]]];
  const build=(key)=>{ const g=new THREE.Group(); M3[key].b(g,MH(g)); g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return g; };
  const shoot=(g,dir,ctx,x,y,label)=>{ const b=new THREE.Box3().setFromObject(g), c=new THREE.Vector3(), s=new THREE.Vector3(); b.getCenter(c); b.getSize(s); const r=Math.max(.3,s.length()/2);
    const d=new THREE.Vector3(...dir).normalize(), dist=r/Math.sin(cam.fov*Math.PI/360)*1.02; cam.position.copy(c).addScaledVector(d,dist); cam.up.set(0,1,0); if(dir[1]===1) cam.up.set(0,0,-1); cam.lookAt(c); cam.near=dist/100; cam.far=dist*4; cam.updateProjectionMatrix();
    dl.position.copy(c).add(new THREE.Vector3(r*1.2,r*2.5,r*1.6)); dl.target.position.copy(c); const sh=dl.shadow.camera; sh.left=sh.bottom=-r*1.6; sh.right=sh.top=r*1.6; sh.near=.1; sh.far=r*8; sh.updateProjectionMatrix();
    rd.render(sc,cam); ctx.drawImage(rd.domElement,x,y); ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(x,y,TW,20); ctx.fillStyle='#fff'; ctx.font='bold 13px Arial'; ctx.fillText(label,x+6,y+15); };
  window.AUD={ stats, build,
    sheet(keys,views){ views=views||VIEWS; const cols=views.length, cv=document.createElement('canvas'); cv.width=TW*cols; cv.height=(TH+22)*keys.length; const ctx=cv.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,cv.width,cv.height); const out=[];
      keys.forEach((k,ri)=>{ let g; try{ g=build(k); }catch(e){ out.push({k,err:String(e)}); return; } sc.add(g); const st=stats(g); out.push({k,...st});
        views.forEach(([n,d],ci)=>shoot(g,d,ctx,ci*TW,ri*(TH+22),n));
        ctx.fillStyle='#111'; ctx.font='bold 14px Arial'; ctx.fillText(`${k} – ${M3[k].n}  |  ${st.W}×${st.D}×${st.H} m (D×R×C)  ·  ${st.tri} tam giác · ${st.mesh} mesh · đáy y=${st.minY}`,6,ri*(TH+22)+TH+16);
        sc.remove(g); g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); });
      AUD.last=cv; return out; },
    show(scale){ let o=document.getElementById('audov'); if(!o){ o=document.createElement('div'); o.id='audov'; o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;overflow:auto'; document.body.appendChild(o); } o.innerHTML=''; const c=AUD.last; c.style.width=(c.width*(scale||1))+'px'; o.appendChild(c); return [c.width,c.height]; },
    jpg(q){ return AUD.last.toDataURL('image/jpeg',q||.72); } };
  return 'ok';
})()

/* ---- Bổ sung dùng trong đợt kiểm định 25/11 ----
   Cách dùng: mở index.html (bản mới) trong trình duyệt có WebGL, mở Console, dán file này.
   AUD.sheet(['ud_teamsack'])  → dựng 6 góc vào canvas AUD.last, trả về số đo (khung bao, đáy y, tam giác, mesh, vật liệu, texture, NaN)
   AUD.show()                  → phủ canvas lên màn hình để chụp
   AUD.jpg(.8)                 → dataURL JPEG để lưu ảnh
   Kiểm kê toàn kho: Object.keys(M3).map(k=>{ const g=AUD.build(k); return {k,...AUD.stats(g)}; })            */
AUD.low=(k)=>{ const g=AUD.build(k); g.updateMatrixWorld(true); const out=[]; g.traverse(o=>{ if(!o.isMesh) return; const b=new THREE.Box3().setFromObject(o); if(b.min.y<-0.02) out.push([o.geometry.type,b.min.toArray().map(v=>+v.toFixed(2)),+b.max.y.toFixed(2)]); }); return out; };
AUD.inventory=()=>Object.keys(M3).map(k=>{ const t0=performance.now(); try{ const g=AUD.build(k); const s=AUD.stats(g); return {k,n:M3[k].n,...s,ms:Math.round(performance.now()-t0)}; }catch(e){ return {k,err:String(e)}; } });
