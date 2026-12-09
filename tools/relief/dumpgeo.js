const fs=require('fs');
global.window=global; global.atob=s=>Buffer.from(s,'base64').toString('binary');
class Attr{constructor(a,n){this.array=Float32Array.from(a);this.itemSize=n;}}
class BG{constructor(){this.attributes={};this.groups=[];} setAttribute(n,a){this.attributes[n]=a;} setIndex(i){this.index=i;} addGroup(s,c,m){this.groups.push([s,c,m]);} computeVertexNormals(){} computeBoundingBox(){ const p=this.attributes.position.array; const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9]; for(let i=0;i<p.length;i+=3) for(let k=0;k<3;k++){ mn[k]=Math.min(mn[k],p[i+k]); mx[k]=Math.max(mx[k],p[i+k]); } this.boundingBox={min:{x:mn[0],y:mn[1],z:mn[2]},max:{x:mx[0],y:mx[1],z:mx[2]}}; } }
global.THREE={BufferGeometry:BG,Float32BufferAttribute:Attr};
global.M3={}; global.defNew=(k,n,kw,b)=>{M3[k]={n,b};}; global.UDX_BASE={}; global.UDX_PENDING={}; global.UDX_QA={};
eval(fs.readFileSync('fix23r.js','utf8').replace(/^var /mg,'global.').replace(/^function (\w+)/mg,'global.$1=function $1'));
const out={};
for(const k of Object.keys(UDX_RELIEF)){ const g=udxReliefGeo(UDX_RELIEF[k]); out[k]={pos:Array.from(g.attributes.position.array,v=>+v.toFixed(4)),uv:Array.from(g.attributes.uv.array,v=>+v.toFixed(5)),idx:g.index,groups:g.groups,bb:g.boundingBox}; }
fs.writeFileSync('out/geo.json',JSON.stringify(out));
for(const k in out){ const b=out[k].bb; console.log(k,'verts',out[k].pos.length/3,'tris',out[k].idx.length/3,'W',(b.max.x-b.min.x).toFixed(2),'H',(b.max.y-b.min.y).toFixed(2),'D',(b.max.z-b.min.z).toFixed(2),'minY',b.min.y.toFixed(3)); }
