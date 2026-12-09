
/* ===== ĐỢT 26 (26/11 18:25): CỔNG HƠI DỰNG LẠI ĐÚNG ẢNH SẢN PHẨM THẬT =====
   Lệnh 18:25: có ảnh thật thì ảnh thật là chuẩn cao nhất, không tự thiết kế lại, không thay nhân vật bằng khối cầu/trụ.
   Cách dựng (udxRelief): lấy bóng (silhouette) của cổng từ ảnh chính diện nền trắng → PHỒNG theo khoảng cách tới mép
   (ống tròn có tiết diện tròn, mảng rộng bị chặn ở độ dày thật như gối hơi) + phồng riêng từng mảng màu (nhân vật, cánh hoa,
   sao phồng như hàng may thật) → CHIẾU đúng ảnh gốc lên mặt trước (mặt sau dùng ảnh góc sau khi có, nếu không dùng ảnh trước).
   Hình dáng, màu, số lượng – vị trí nhân vật, hoạ tiết, chữ của mẫu giữ nguyên như ảnh. Cả cổng là 1 thân hơi liền, 1 quạt.
   Dữ liệu: lưới độ phồng (RLE) + ảnh nhỏ nhúng sẵn; ảnh nét cao nạp từ assets/relief/ (thiếu tệp vẫn hiện ảnh nhỏ). ===== */
var UDX_RELIEF=window.UDX_RELIEF||{}, UDX_RELIEF_TEX={};
function udxReliefDecode(b64,n){ const s=atob(b64), q=new Uint8Array(n); let k=0; for(let i=0;i<s.length&&k<n;i++){ const c=s.charCodeAt(i); if(c===0){ k+=s.charCodeAt(++i); } else q[k++]=c; } return q; }
function udxReliefGeo(sp){ if(sp._geo) return sp._geo;
  const nw=sp.nw, nh=sp.nh, q=udxReliefDecode(sp.d,nw*nh), cell=sp.cell, sy=sp.sy||1, zs=sp.zmax/254, N=nw*nh, set=new Uint8Array(N);
  let jmax=0; for(let j=0;j<nh;j++) for(let i=0;i<nw;i++){ const k=j*nw+i; if(q[k]){ set[k]=2; if(j>jmax) jmax=j; } }
  for(let j=1;j<nh-1;j++) for(let i=1;i<nw-1;i++){ const k=j*nw+i; if(set[k]) continue; for(let dj=-1;dj<=1&&!set[k];dj++) for(let di=-1;di<=1;di++) if(set[k+dj*nw+di]===2){ set[k]=1; break; } }
  const pos=[], uv=[], idF=new Int32Array(N).fill(-1), idB=new Int32Array(N).fill(-1), x0=-(nw-1)/2*cell;
  for(let side=0;side<2;side++){ const id=side?idB:idF; for(let k=0;k<N;k++){ if(!set[k]) continue; const i=k%nw, j=(k/nw)|0, z=(q[k]?q[k]-1:0)*zs+(q[k]?.004:0);
      id[k]=pos.length/3; pos.push(x0+i*cell, Math.max(0,(jmax-j)*cell*sy), side?-z:z); uv.push((i-1)/(nw-3),1-(j-1)/(nh-3)); } }
  const iF=[], iB=[];
  for(let j=0;j<nh-1;j++) for(let i=0;i<nw-1;i++){ const a=j*nw+i, b=a+1, c=a+nw, d=c+1;
    if(!set[a]||!set[b]||!set[c]||!set[d]) continue; if(set[a]+set[b]+set[c]+set[d]<5) continue;
    iF.push(idF[a],idF[c],idF[b], idF[b],idF[c],idF[d]); iB.push(idB[a],idB[b],idB[c], idB[b],idB[d],idB[c]); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(iF.concat(iB)); g.addGroup(0,iF.length,0); g.addGroup(iF.length,iB.length,1); g.computeVertexNormals(); g.computeBoundingBox();
  { const mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9]; for(let i=0;i<pos.length;i+=3) for(let c=0;c<3;c++){ const v=pos[i+c]; if(v<mn[c]) mn[c]=v; if(v>mx[c]) mx[c]=v; } sp._bb={min:{x:mn[0],y:mn[1],z:mn[2]},max:{x:mx[0],y:mx[1],z:mx[2]}}; }   /* tự tính, không phụ thuộc three */
  sp._jmax=jmax; sp._q=q; sp._set=set; return sp._geo=g; }
function udxReliefTex(key,lo,hi){ const id=key+'|'+(hi||lo); if(UDX_RELIEF_TEX[id]) return UDX_RELIEF_TEX[id];
  const L=new THREE.TextureLoader(), t=L.load(lo); if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding; t.anisotropy=4;
  const H=(window.UDX_RELIEF_HI&&window.UDX_RELIEF_HI[hi])||hi;
  if(H){ try{ L.load(H,ht=>{ t.image=ht.image; t.needsUpdate=true; }); }catch(e){} }
  return UDX_RELIEF_TEX[id]=t; }
function udxRelief(g,key,o){ o=o||{}; const sp=UDX_RELIEF[key]; if(!sp) return g;
  const geo=udxReliefGeo(sp), mk=(m,mb)=>new THREE.MeshStandardMaterial({map:m,roughness:.42,metalness:0,envMapIntensity:.45,color:mb?0xe8e8e8:0xffffff});
  const tf=udxReliefTex(key,sp.lo,sp.hi), tb=sp.loB?udxReliefTex(key+'_b',sp.loB,sp.hiB):tf;
  const mesh=new THREE.Mesh(geo,[mk(tf),mk(tb,!sp.loB)]); mesh.castShadow=true; mesh.receiveShadow=true; mesh.userData.relief=key; g.add(mesh);
  /* ống quạt: ở chân trái phía sau (đúng vị trí quạt của cổng hơi thật), 1 quạt cho cả thân liền */
  const A=udxAirRec(), bb=sp._bb, W=bb.max.x-bb.min.x, H=bb.max.y, D=bb.max.z-bb.min.z;
  let lx=null, ld=.3; { const nw=sp.nw, j=sp._jmax; for(let i=0;i<nw;i++){ const k=j*nw+i; if(sp._q[k]){ let i2=i; while(i2+1<nw&&sp._q[j*nw+i2+1]) i2++; const im=(i+i2)>>1; lx=bb.min.x+(im-1+.5)*sp.cell; ld=(sp._q[j*nw+im]-1)*sp.zmax/254; break; } } }
  A.box('thân cổng hơi liền (vòm + chân + nhân vật/trang trí may liền)',[bb.min.x,0,bb.min.z],[bb.max.x,H,bb.max.z]);
  if(sp.air==='valve'){ A.own('thân cổng hơi liền (vòm + chân + nhân vật/trang trí may liền)','1 túi khí kín, bơm qua van ở đáy',[(bb.min.x+bb.max.x)/2,.06,bb.min.z+.05]); }
  else if(lx!==null&&typeof udxDuct==='function') udxDuct(g,A,c=>udxPVC(c,.4),lx,-Math.max(.1,ld-.06),-1,o.duct||'#d8d8d8','thân cổng hơi liền (vòm + chân + nhân vật/trang trí may liền)');
  else { A.feed('thân cổng hơi liền (vòm + chân + nhân vật/trang trí may liền)',[bb.min.x+.5,.2,bb.min.z],'quạt thổi liên tục'); }
  g.userData.air=A; g.userData.relief={key,W:+W.toFixed(2),H:+H.toFixed(2),D:+D.toFixed(2)}; return g; }
